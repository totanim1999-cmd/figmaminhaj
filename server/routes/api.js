"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const multer = require("multer");
const { getDb } = require("../db");
const {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  getSessionUser,
  deleteSession,
  countUsers,
  requireAuth,
  requireSameOrigin,
  createRateLimiter,
} = require("../auth");
const { getSiteData, getDashboardStats, reorderTable } = require("../content");
const { FEATURE_ICONS, SOCIAL_ICONS } = require("../icons");
const { isValidEmail, safeUrl, safeImageUrl, csvCell } = require("../sanitize");

const ROOT_DIR = path.resolve(__dirname, "..", "..");
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(ROOT_DIR, "uploads");

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIMES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["application/pdf", ".pdf"],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIMES.get(file.mimetype);
    if (!ext) return cb(new Error("Unsupported file type."));
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG, WebP, GIF images and PDF files are allowed."));
    }
    cb(null, true);
  },
});

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30 });
const signupLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });

const router = express.Router();
router.use(requireSameOrigin);

function toBoolInt(val, fallback = 1) {
  if (val === undefined || val === null) return fallback;
  return val === true || val === 1 || val === "1" || val === "true" ? 1 : 0;
}

function asString(val, maxLen = 10000) {
  return String(val ?? "").trim().slice(0, maxLen);
}

/* ==================== Public Endpoints ==================== */

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});

router.get("/praises", (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, quote_text, author_name, author_title, photo_url, photo_alt FROM praises WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    )
    .all();
  res.json({ praises: rows });
});

router.post("/signup", signupLimiter, (req, res) => {
  const email = asString(req.body?.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM subscribers WHERE email = ?")
    .get(email);
  let alreadySubscribed = false;
  if (existing) {
    alreadySubscribed = true;
  } else {
    db.prepare("INSERT INTO subscribers (email, source) VALUES (?, 'website')").run(email);
  }

  const signup = db.prepare("SELECT success_message, chapter_pdf_url FROM signup_section WHERE id = 1").get();
  const template =
    signup?.success_message ||
    "Thank you! The first chapter of Trapped! is on its way to {email}.";
  const message = template.replace(/\{email\}/g, email);
  const pdfUrl = safeUrl(signup?.chapter_pdf_url || "");

  res.status(alreadySubscribed ? 200 : 201).json({
    ok: true,
    alreadySubscribed,
    message,
    pdfUrl: pdfUrl || null,
  });
});

/* ==================== Auth Endpoints ==================== */

router.get("/auth/status", (req, res) => {
  const needsSetup = countUsers() === 0;
  const user = getSessionUser(req);
  res.json({
    needsSetup,
    authenticated: Boolean(user),
    user: user || null,
  });
});

router.post("/auth/setup", authLimiter, (req, res) => {
  if (countUsers() > 0) {
    return res.status(403).json({ error: "Admin setup is already complete. Please sign in." });
  }
  const email = asString(req.body?.email, 254).toLowerCase();
  const name = asString(req.body?.name || "Admin", 100) || "Admin";
  const password = String(req.body?.password || "");

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters long." });
  }

  const db = getDb();
  const result = db
    .prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run(email, name, hashPassword(password));
  const userId = Number(result.lastInsertRowid);
  const token = createSession(userId);
  setSessionCookie(req, res, token);

  res.status(201).json({
    ok: true,
    user: { id: userId, email, name, role: "admin" },
  });
});

router.post("/auth/login", authLimiter, (req, res) => {
  const email = asString(req.body?.email, 254).toLowerCase();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = getDb();
  const user = db
    .prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?")
    .get(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = createSession(user.id);
  setSessionCookie(req, res, token);

  res.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

router.post("/auth/logout", (req, res) => {
  deleteSession(req);
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

/* ==================== Protected Admin API ==================== */

const admin = express.Router();
admin.use(requireAuth);

admin.get("/meta", (_req, res) => {
  res.json({
    featureIcons: Object.entries(FEATURE_ICONS).map(([key, val]) => ({
      key,
      label: val.label,
      svg: val.svg,
    })),
    socialPlatforms: Object.entries(SOCIAL_ICONS).map(([key, val]) => ({
      key,
      label: val.label,
      svg: val.svg,
    })),
  });
});

admin.get("/dashboard", (_req, res) => {
  res.json(getDashboardStats());
});

admin.get("/all", (_req, res) => {
  res.json(getSiteData({ publishedOnly: false }));
});

/* --- Site Settings & Legal --- */
admin.get("/settings", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM site_settings WHERE id = 1").get());
});

admin.put("/settings", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE site_settings SET
      seo_title = ?, seo_description = ?, footer_copyright = ?, watermark_text = ?,
      terms_title = ?, terms_body = ?, privacy_title = ?, privacy_body = ?,
      updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    asString(b.seo_title, 200),
    asString(b.seo_description, 500),
    asString(b.footer_copyright, 300),
    asString(b.watermark_text, 60) || "Trapped!",
    asString(b.terms_title, 120) || "Terms of Service",
    asString(b.terms_body, 50000),
    asString(b.privacy_title, 120) || "Privacy Policy",
    asString(b.privacy_body, 50000)
  );
  res.json(db.prepare("SELECT * FROM site_settings WHERE id = 1").get());
});

/* --- Hero --- */
admin.get("/hero", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM hero WHERE id = 1").get());
});

admin.put("/hero", (req, res) => {
  const b = req.body || {};
  const pos = asString(b.cover_position, 20);
  const db = getDb();
  db.prepare(
    `UPDATE hero SET
      cover_image = ?, cover_alt = ?, cover_position = ?, scroll_label = ?,
      headline = ?, subheading = ?, primary_cta_label = ?, primary_cta_url = ?,
      secondary_cta_label = ?, secondary_cta_url = ?, updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    safeImageUrl(b.cover_image, "/assets/images/book-mockup.jpg"),
    asString(b.cover_alt, 300),
    /^\d{1,3}%\s+\d{1,3}%$/.test(pos) ? pos : "50% 63%",
    asString(b.scroll_label, 40) || "Scroll Down",
    asString(b.headline, 300),
    asString(b.subheading, 1500),
    asString(b.primary_cta_label, 60) || "Buy Now",
    safeUrl(b.primary_cta_url, "#buy"),
    asString(b.secondary_cta_label, 60) || "Learn More",
    safeUrl(b.secondary_cta_url, "#inside")
  );
  res.json(db.prepare("SELECT * FROM hero WHERE id = 1").get());
});

/* --- Mini Quotes --- */
admin.get("/mini-quotes", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM mini_quotes ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/mini-quotes", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM mini_quotes").get().n;
  const result = db
    .prepare(
      `INSERT INTO mini_quotes (quote_html, author_name, author_cred_html, cred_font, avatar_url, avatar_alt, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      asString(b.quote_html, 2000),
      asString(b.author_name, 160),
      asString(b.author_cred_html, 300),
      b.cred_font === "montserrat" ? "montserrat" : "inter",
      safeImageUrl(b.avatar_url),
      asString(b.avatar_alt, 200),
      nextOrder,
      toBoolInt(b.is_published, 1)
    );
  res.status(201).json(db.prepare("SELECT * FROM mini_quotes WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/mini-quotes/reorder", (req, res) => {
  try {
    reorderTable("mini_quotes", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/mini-quotes/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE mini_quotes SET
      quote_html = ?, author_name = ?, author_cred_html = ?, cred_font = ?,
      avatar_url = ?, avatar_alt = ?, is_published = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    asString(b.quote_html, 2000),
    asString(b.author_name, 160),
    asString(b.author_cred_html, 300),
    b.cred_font === "montserrat" ? "montserrat" : "inter",
    safeImageUrl(b.avatar_url),
    asString(b.avatar_alt, 200),
    toBoolInt(b.is_published, 1),
    id
  );
  const row = db.prepare("SELECT * FROM mini_quotes WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Quote not found." });
  res.json(row);
});

admin.delete("/mini-quotes/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM mini_quotes WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Features --- */
admin.get("/features-section", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM features_section WHERE id = 1").get());
});

admin.put("/features-section", (req, res) => {
  const db = getDb();
  db.prepare(
    "UPDATE features_section SET heading = ?, updated_at = datetime('now') WHERE id = 1"
  ).run(asString(req.body?.heading, 600));
  res.json(db.prepare("SELECT * FROM features_section WHERE id = 1").get());
});

admin.get("/features", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM features ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/features", (req, res) => {
  const b = req.body || {};
  const icon = FEATURE_ICONS[b.icon_key] ? b.icon_key : "heart-pulse";
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM features").get().n;
  const result = db
    .prepare("INSERT INTO features (icon_key, text, sort_order, is_published) VALUES (?, ?, ?, ?)")
    .run(icon, asString(b.text, 500), nextOrder, toBoolInt(b.is_published, 1));
  res.status(201).json(db.prepare("SELECT * FROM features WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/features/reorder", (req, res) => {
  try {
    reorderTable("features", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/features/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const icon = FEATURE_ICONS[b.icon_key] ? b.icon_key : "heart-pulse";
  const db = getDb();
  db.prepare(
    "UPDATE features SET icon_key = ?, text = ?, is_published = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(icon, asString(b.text, 500), toBoolInt(b.is_published, 1), id);
  const row = db.prepare("SELECT * FROM features WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Feature not found." });
  res.json(row);
});

admin.delete("/features/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM features WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Praises Carousel --- */
admin.get("/praise-section", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM praise_section WHERE id = 1").get());
});

admin.put("/praise-section", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    "UPDATE praise_section SET label = ?, heading = ?, updated_at = datetime('now') WHERE id = 1"
  ).run(asString(b.label, 80), asString(b.heading, 300));
  res.json(db.prepare("SELECT * FROM praise_section WHERE id = 1").get());
});

admin.get("/praises", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM praises ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/praises", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM praises").get().n;
  const result = db
    .prepare(
      `INSERT INTO praises (quote_text, author_name, author_title, photo_url, photo_alt, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      asString(b.quote_text, 4000),
      asString(b.author_name, 160),
      asString(b.author_title, 250),
      safeImageUrl(b.photo_url),
      asString(b.photo_alt, 200),
      nextOrder,
      toBoolInt(b.is_published, 1)
    );
  res.status(201).json(db.prepare("SELECT * FROM praises WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/praises/reorder", (req, res) => {
  try {
    reorderTable("praises", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/praises/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE praises SET
      quote_text = ?, author_name = ?, author_title = ?, photo_url = ?, photo_alt = ?,
      is_published = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    asString(b.quote_text, 4000),
    asString(b.author_name, 160),
    asString(b.author_title, 250),
    safeImageUrl(b.photo_url),
    asString(b.photo_alt, 200),
    toBoolInt(b.is_published, 1),
    id
  );
  const row = db.prepare("SELECT * FROM praises WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Praise not found." });
  res.json(row);
});

admin.delete("/praises/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM praises WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Table of Contents / Chapters --- */
admin.get("/toc-section", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM toc_section WHERE id = 1").get());
});

admin.put("/toc-section", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE toc_section SET
      preview_image = ?, preview_alt = ?, label = ?, heading = ?, updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    safeImageUrl(b.preview_image, "/assets/images/toc-preview.jpg"),
    asString(b.preview_alt, 300),
    asString(b.label, 80),
    asString(b.heading, 200)
  );
  res.json(db.prepare("SELECT * FROM toc_section WHERE id = 1").get());
});

admin.get("/chapters", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM chapters ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/chapters", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM chapters").get().n;
  const result = db
    .prepare(
      `INSERT INTO chapters (number_label, title, description, default_open, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      asString(b.number_label, 40),
      asString(b.title, 200),
      asString(b.description, 4000),
      toBoolInt(b.default_open, 0),
      nextOrder,
      toBoolInt(b.is_published, 1)
    );
  res.status(201).json(db.prepare("SELECT * FROM chapters WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/chapters/reorder", (req, res) => {
  try {
    reorderTable("chapters", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/chapters/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE chapters SET
      number_label = ?, title = ?, description = ?, default_open = ?, is_published = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    asString(b.number_label, 40),
    asString(b.title, 200),
    asString(b.description, 4000),
    toBoolInt(b.default_open, 0),
    toBoolInt(b.is_published, 1),
    id
  );
  const row = db.prepare("SELECT * FROM chapters WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Chapter not found." });
  res.json(row);
});

admin.delete("/chapters/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM chapters WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Buying Options --- */
admin.get("/buy-section", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM buy_section WHERE id = 1").get());
});

admin.put("/buy-section", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    "UPDATE buy_section SET label = ?, heading = ?, support_text = ?, updated_at = datetime('now') WHERE id = 1"
  ).run(asString(b.label, 80), asString(b.heading, 200), asString(b.support_text, 600));
  res.json(db.prepare("SELECT * FROM buy_section WHERE id = 1").get());
});

admin.get("/buy-options", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM buy_options ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/buy-options", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM buy_options").get().n;
  const result = db
    .prepare(
      `INSERT INTO buy_options (
        title, image_url, image_alt, price, button_label, button_url, show_overlay, border_style, sort_order, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      asString(b.title, 100),
      safeImageUrl(b.image_url),
      asString(b.image_alt, 250),
      asString(b.price, 40),
      asString(b.button_label, 50) || "Buy Now",
      safeUrl(b.button_url, "#signup"),
      toBoolInt(b.show_overlay, 1),
      b.border_style === "white" ? "white" : "red",
      nextOrder,
      toBoolInt(b.is_published, 1)
    );
  res.status(201).json(db.prepare("SELECT * FROM buy_options WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/buy-options/reorder", (req, res) => {
  try {
    reorderTable("buy_options", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/buy-options/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE buy_options SET
      title = ?, image_url = ?, image_alt = ?, price = ?, button_label = ?,
      button_url = ?, show_overlay = ?, border_style = ?, is_published = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    asString(b.title, 100),
    safeImageUrl(b.image_url),
    asString(b.image_alt, 250),
    asString(b.price, 40),
    asString(b.button_label, 50) || "Buy Now",
    safeUrl(b.button_url, "#signup"),
    toBoolInt(b.show_overlay, 1),
    b.border_style === "white" ? "white" : "red",
    toBoolInt(b.is_published, 1),
    id
  );
  const row = db.prepare("SELECT * FROM buy_options WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Buy option not found." });
  res.json(row);
});

admin.delete("/buy-options/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM buy_options WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- About & Social Links --- */
admin.get("/about", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM about WHERE id = 1").get());
});

admin.put("/about", (req, res) => {
  const b = req.body || {};
  const pos = asString(b.photo_position, 20);
  const db = getDb();
  db.prepare(
    `UPDATE about SET
      label = ?, name = ?, photo_url = ?, photo_alt = ?, photo_position = ?,
      lead_text = ?, body_text = ?, connect_heading = ?, updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    asString(b.label, 80),
    asString(b.name, 140),
    safeImageUrl(b.photo_url, "/assets/images/author-nathan.jpg"),
    asString(b.photo_alt, 250),
    /^\d{1,3}%\s+\d{1,3}%$/.test(pos) ? pos : "50% 38%",
    asString(b.lead_text, 400),
    asString(b.body_text, 5000),
    asString(b.connect_heading, 120)
  );
  res.json(db.prepare("SELECT * FROM about WHERE id = 1").get());
});

admin.get("/social-links", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM social_links ORDER BY sort_order ASC, id ASC").all());
});

admin.post("/social-links", (req, res) => {
  const b = req.body || {};
  const platform = SOCIAL_ICONS[b.platform] ? b.platform : "website";
  const db = getDb();
  const nextOrder = db.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM social_links").get().n;
  const result = db
    .prepare(
      "INSERT INTO social_links (platform, label, url, sort_order, is_published) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      platform,
      asString(b.label, 120) || SOCIAL_ICONS[platform].label,
      safeUrl(b.url, ""),
      nextOrder,
      toBoolInt(b.is_published, 1)
    );
  res.status(201).json(db.prepare("SELECT * FROM social_links WHERE id = ?").get(Number(result.lastInsertRowid)));
});

admin.put("/social-links/reorder", (req, res) => {
  try {
    reorderTable("social_links", req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

admin.put("/social-links/:id", (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const platform = SOCIAL_ICONS[b.platform] ? b.platform : "website";
  const db = getDb();
  db.prepare(
    "UPDATE social_links SET platform = ?, label = ?, url = ?, is_published = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(
    platform,
    asString(b.label, 120) || SOCIAL_ICONS[platform].label,
    safeUrl(b.url, ""),
    toBoolInt(b.is_published, 1),
    id
  );
  const row = db.prepare("SELECT * FROM social_links WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Social link not found." });
  res.json(row);
});

admin.delete("/social-links/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM social_links WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Signup Section --- */
admin.get("/signup-section", (_req, res) => {
  const db = getDb();
  res.json(db.prepare("SELECT * FROM signup_section WHERE id = 1").get());
});

admin.put("/signup-section", (req, res) => {
  const b = req.body || {};
  const db = getDb();
  db.prepare(
    `UPDATE signup_section SET
      image_url = ?, image_alt = ?, badge_text = ?, heading_html = ?,
      email_placeholder = ?, button_label = ?, success_message = ?,
      terms_prefix = ?, terms_link_label = ?, chapter_pdf_url = ?,
      updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    safeImageUrl(b.image_url, "/assets/images/first-chapter.jpg"),
    asString(b.image_alt, 250),
    asString(b.badge_text, 40) || "Free",
    asString(b.heading_html, 500),
    asString(b.email_placeholder, 80) || "Your email",
    asString(b.button_label, 50) || "Sign Up",
    asString(b.success_message, 500),
    asString(b.terms_prefix, 140),
    asString(b.terms_link_label, 80),
    safeUrl(b.chapter_pdf_url, "")
  );
  res.json(db.prepare("SELECT * FROM signup_section WHERE id = 1").get());
});

/* --- Subscribers --- */
admin.get("/subscribers", (req, res) => {
  const q = asString(req.query.q || "", 200);
  const db = getDb();
  const rows = q
    ? db
        .prepare("SELECT id, email, source, created_at FROM subscribers WHERE email LIKE ? ORDER BY id DESC")
        .all(`%${q}%`)
    : db
        .prepare("SELECT id, email, source, created_at FROM subscribers ORDER BY id DESC")
        .all();
  res.json({ subscribers: rows, total: rows.length });
});

admin.get("/subscribers/export.csv", (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, email, source, created_at FROM subscribers ORDER BY id DESC")
    .all();
  const lines = [
    ["ID", "Email", "Source", "Subscribed At (UTC)"].map(csvCell).join(","),
    ...rows.map((r) => [r.id, r.email, r.source, r.created_at].map(csvCell).join(",")),
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="subscribers.csv"');
  res.send(lines.join("\r\n") + "\r\n");
});

admin.delete("/subscribers/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM subscribers WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

/* --- Media Library & File Upload --- */
admin.get("/media", (_req, res) => {
  const db = getDb();
  res.json(
    db
      .prepare("SELECT id, filename, original_name, mime_type, size_bytes, url, alt_text, source, created_at FROM media ORDER BY CASE WHEN source = 'upload' THEN 0 ELSE 1 END, id DESC")
      .all()
  );
});

admin.post("/upload", (req, res) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "File upload failed." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file selected." });
    }
    const db = getDb();
    const url = `/uploads/${req.file.filename}`;
    const altText = asString(req.body?.alt_text || "", 250);
    try {
      const result = db
        .prepare(
          `INSERT INTO media (filename, original_name, mime_type, size_bytes, url, alt_text, source, uploaded_by)
           VALUES (?, ?, ?, ?, ?, ?, 'upload', ?)`
        )
        .run(
          req.file.filename,
          asString(req.file.originalname, 255),
          req.file.mimetype,
          req.file.size,
          url,
          altText,
          req.user.id
        );
      const item = db
        .prepare("SELECT id, filename, original_name, mime_type, size_bytes, url, alt_text, source, created_at FROM media WHERE id = ?")
        .get(Number(result.lastInsertRowid));
      res.status(201).json(item);
    } catch (dbErr) {
      fs.unlink(req.file.path, () => {});
      res.status(500).json({ error: "Failed to save media record." });
    }
  });
});

admin.patch("/media/:id", (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare("UPDATE media SET alt_text = ? WHERE id = ?").run(
    asString(req.body?.alt_text || "", 250),
    id
  );
  const item = db
    .prepare("SELECT id, filename, original_name, mime_type, size_bytes, url, alt_text, source, created_at FROM media WHERE id = ?")
    .get(id);
  if (!item) return res.status(404).json({ error: "Media item not found." });
  res.json(item);
});

admin.delete("/media/:id", (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const item = db.prepare("SELECT * FROM media WHERE id = ?").get(id);
  if (!item) return res.status(404).json({ error: "Media item not found." });
  if (item.source !== "upload") {
    return res.status(400).json({ error: "Built-in design assets cannot be deleted." });
  }
  const safeName = path.basename(item.filename);
  const fullPath = path.join(UPLOADS_DIR, safeName);
  db.prepare("DELETE FROM media WHERE id = ?").run(id);
  fs.unlink(fullPath, () => {});
  res.json({ ok: true });
});

/* --- Users & Account --- */
admin.get("/users", (_req, res) => {
  const db = getDb();
  res.json(
    db.prepare("SELECT id, email, name, role, created_at FROM users ORDER BY id ASC").all()
  );
});

admin.post("/users", (req, res) => {
  const email = asString(req.body?.email, 254).toLowerCase();
  const name = asString(req.body?.name || "Editor", 100) || "Editor";
  const password = String(req.body?.password || "");
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }
  const db = getDb();
  try {
    const result = db
      .prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, 'admin')")
      .run(email, name, hashPassword(password));
    const user = db
      .prepare("SELECT id, email, name, role, created_at FROM users WHERE id = ?")
      .get(Number(result.lastInsertRowid));
    res.status(201).json(user);
  } catch {
    res.status(409).json({ error: "A user with that email already exists." });
  }
});

admin.delete("/users/:id", (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: "You cannot delete your own active account." });
  }
  const db = getDb();
  if (countUsers() <= 1) {
    return res.status(400).json({ error: "At least one admin account must remain." });
  }
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
  res.json({ ok: true });
});

admin.post("/account/password", (req, res) => {
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");
  if (newPassword.length < 8) {
    return res.status(400).json({ error: "New password must be at least 8 characters." });
  }
  const db = getDb();
  const user = db.prepare("SELECT id, password_hash FROM users WHERE id = ?").get(req.user.id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: "Current password is incorrect." });
  }
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
    hashPassword(newPassword),
    req.user.id
  );
  // Invalidate other sessions for security
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(req.user.id);
  const freshToken = createSession(req.user.id);
  setSessionCookie(req, res, freshToken);
  res.json({ ok: true });
});

router.use("/admin", admin);

module.exports = { apiRouter: router, UPLOADS_DIR };
