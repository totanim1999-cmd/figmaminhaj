"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_DB_PATH = path.join(ROOT_DIR, "data", "cms.db");

let dbInstance = null;

function getDbPath() {
  return process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : DEFAULT_DB_PATH;
}

function getDb() {
  if (dbInstance) return dbInstance;
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);

  dbInstance = db;
  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL DEFAULT 'Admin',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      footer_copyright TEXT NOT NULL,
      watermark_text TEXT NOT NULL,
      terms_title TEXT NOT NULL,
      terms_body TEXT NOT NULL,
      privacy_title TEXT NOT NULL,
      privacy_body TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hero (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      cover_image TEXT NOT NULL,
      cover_alt TEXT NOT NULL,
      cover_position TEXT NOT NULL DEFAULT '50% 63%',
      scroll_label TEXT NOT NULL DEFAULT 'Scroll Down',
      headline TEXT NOT NULL,
      subheading TEXT NOT NULL,
      primary_cta_label TEXT NOT NULL,
      primary_cta_url TEXT NOT NULL,
      secondary_cta_label TEXT NOT NULL,
      secondary_cta_url TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS mini_quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quote_html TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_cred_html TEXT NOT NULL,
      cred_font TEXT NOT NULL DEFAULT 'inter',
      avatar_url TEXT NOT NULL,
      avatar_alt TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS features_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      heading TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS features (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      icon_key TEXT NOT NULL DEFAULT 'heart-pulse',
      text TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS praise_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      label TEXT NOT NULL,
      heading TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS praises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quote_text TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_title TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      photo_alt TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS toc_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      preview_image TEXT NOT NULL,
      preview_alt TEXT NOT NULL,
      label TEXT NOT NULL,
      heading TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number_label TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      default_open INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS buy_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      label TEXT NOT NULL,
      heading TEXT NOT NULL,
      support_text TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS buy_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_alt TEXT NOT NULL DEFAULT '',
      price TEXT NOT NULL DEFAULT '',
      button_label TEXT NOT NULL DEFAULT 'Buy Now',
      button_url TEXT NOT NULL DEFAULT '',
      show_overlay INTEGER NOT NULL DEFAULT 1,
      border_style TEXT NOT NULL DEFAULT 'red',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS about (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      label TEXT NOT NULL,
      name TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      photo_alt TEXT NOT NULL,
      photo_position TEXT NOT NULL DEFAULT '50% 38%',
      lead_text TEXT NOT NULL,
      body_text TEXT NOT NULL,
      connect_heading TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      label TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS signup_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      image_url TEXT NOT NULL,
      image_alt TEXT NOT NULL,
      badge_text TEXT NOT NULL,
      heading_html TEXT NOT NULL,
      email_placeholder TEXT NOT NULL,
      button_label TEXT NOT NULL,
      success_message TEXT NOT NULL,
      terms_prefix TEXT NOT NULL,
      terms_link_label TEXT NOT NULL,
      chapter_pdf_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      source TEXT NOT NULL DEFAULT 'website',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      url TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'upload',
      uploaded_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_mini_quotes_order ON mini_quotes(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_features_order ON features(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_praises_order ON praises(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_chapters_order ON chapters(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_buy_options_order ON buy_options(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_social_links_order ON social_links(sort_order, id);
  `);
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = { getDb, closeDb, getDbPath };
