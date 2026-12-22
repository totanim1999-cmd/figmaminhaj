"use strict";

const { getDb } = require("./db");

function getSiteData({ publishedOnly = true } = {}) {
  const db = getDb();
  const pubWhere = publishedOnly ? "WHERE is_published = 1" : "";

  return {
    settings: db.prepare("SELECT * FROM site_settings WHERE id = 1").get(),
    hero: db.prepare("SELECT * FROM hero WHERE id = 1").get(),
    miniQuotes: db
      .prepare(`SELECT * FROM mini_quotes ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    featuresSection: db.prepare("SELECT * FROM features_section WHERE id = 1").get(),
    features: db
      .prepare(`SELECT * FROM features ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    praiseSection: db.prepare("SELECT * FROM praise_section WHERE id = 1").get(),
    praises: db
      .prepare(`SELECT * FROM praises ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    tocSection: db.prepare("SELECT * FROM toc_section WHERE id = 1").get(),
    chapters: db
      .prepare(`SELECT * FROM chapters ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    buySection: db.prepare("SELECT * FROM buy_section WHERE id = 1").get(),
    buyOptions: db
      .prepare(`SELECT * FROM buy_options ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    about: db.prepare("SELECT * FROM about WHERE id = 1").get(),
    socialLinks: db
      .prepare(`SELECT * FROM social_links ${pubWhere} ORDER BY sort_order ASC, id ASC`)
      .all(),
    signupSection: db.prepare("SELECT * FROM signup_section WHERE id = 1").get(),
  };
}

function getDashboardStats() {
  const db = getDb();
  return {
    subscribers: db.prepare("SELECT COUNT(*) AS c FROM subscribers").get().c,
    miniQuotes: db.prepare("SELECT COUNT(*) AS c FROM mini_quotes WHERE is_published = 1").get().c,
    features: db.prepare("SELECT COUNT(*) AS c FROM features WHERE is_published = 1").get().c,
    praises: db.prepare("SELECT COUNT(*) AS c FROM praises WHERE is_published = 1").get().c,
    chapters: db.prepare("SELECT COUNT(*) AS c FROM chapters WHERE is_published = 1").get().c,
    buyOptions: db.prepare("SELECT COUNT(*) AS c FROM buy_options WHERE is_published = 1").get().c,
    media: db.prepare("SELECT COUNT(*) AS c FROM media").get().c,
    recentSubscribers: db
      .prepare("SELECT id, email, source, created_at FROM subscribers ORDER BY id DESC LIMIT 6")
      .all(),
  };
}

function reorderTable(tableName, orderedIds) {
  const ALLOWED_TABLES = new Set([
    "mini_quotes",
    "features",
    "praises",
    "chapters",
    "buy_options",
    "social_links",
  ]);
  if (!ALLOWED_TABLES.has(tableName)) {
    throw new Error("Invalid table");
  }
  if (!Array.isArray(orderedIds)) {
    throw new Error("orderedIds must be an array");
  }
  const db = getDb();
  const stmt = db.prepare(`UPDATE ${tableName} SET sort_order = ?, updated_at = datetime('now') WHERE id = ?`);
  db.exec("BEGIN");
  try {
    orderedIds.forEach((rawId, idx) => {
      const id = Number(rawId);
      if (Number.isInteger(id) && id > 0) {
        stmt.run(idx, id);
      }
    });
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

module.exports = {
  getSiteData,
  getDashboardStats,
  reorderTable,
};
