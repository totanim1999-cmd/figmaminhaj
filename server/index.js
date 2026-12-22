"use strict";

require("dotenv").config();

const path = require("node:path");
const express = require("express");
const { getDb, closeDb } = require("./db");
const { seedDatabase } = require("./seed");
const { bootstrapAdminFromEnv } = require("./auth");
const { getSiteData } = require("./content");
const { renderLandingPage, renderLegalPage } = require("./render");
const { apiRouter, UPLOADS_DIR } = require("./routes/api");

const ROOT_DIR = path.resolve(__dirname, "..");
const ADMIN_DIR = path.join(ROOT_DIR, "admin");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

// Initialize database, seed initial content if empty, and bootstrap optional env admin
getDb();
seedDatabase();
bootstrapAdminFromEnv();

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Basic safe headers without blocking iframe preview or Google Fonts
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: false, limit: "2mb" }));

// Public & Admin API
app.use("/api", apiRouter);

// Serve ONLY explicit public assets (never expose canvas.fig, images/, data/, server/, scripts/)
app.use("/assets", express.static(path.join(ROOT_DIR, "assets"), { maxAge: "7d" }));
app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d", index: false }));
app.use("/admin-assets", express.static(ADMIN_DIR, { index: false }));

app.get("/styles.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "styles.css")));
app.get("/script.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "script.js")));
app.get("/effects.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "effects.js")));

// Admin SPA
app.get(["/admin", "/admin/*"], (_req, res) => {
  res.sendFile(path.join(ADMIN_DIR, "index.html"));
});

// Server-side rendered public pages (always reflect latest CMS edits)
app.get("/", (_req, res) => {
  const data = getSiteData({ publishedOnly: true });
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(renderLandingPage(data));
});

app.get("/terms", (_req, res) => {
  const data = getSiteData({ publishedOnly: true });
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(
    renderLegalPage({
      settings: data.settings,
      title: data.settings.terms_title,
      body: data.settings.terms_body,
    })
  );
});

app.get("/privacy", (_req, res) => {
  const data = getSiteData({ publishedOnly: true });
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(
    renderLegalPage({
      settings: data.settings,
      title: data.settings.privacy_title,
      body: data.settings.privacy_body,
    })
  );
});

app.use((_req, res) => {
  res.status(404).type("text").send("Not found");
});

app.use((err, _req, res, _next) => {
  console.error("[CMS] Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`[CMS] Trapped! website & Admin CMS running at http://${HOST}:${PORT}`);
  console.log(`[CMS] Admin dashboard available at http://localhost:${PORT}/admin`);
});

function shutdown() {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
