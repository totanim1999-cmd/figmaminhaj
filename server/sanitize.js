"use strict";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

/**
 * Allows only safe limited inline formatting in CMS fields such as quotes
 * and section headlines: <em>, <i>, <strong>, <b>, <br>, and <span class="teal">.
 * Everything else is escaped as plain text.
 */
function sanitizeInlineHtml(input) {
  const raw = String(input ?? "");
  const tokenRegex = /(<\/?(?:em|i|strong|b)\s*>|<br\s*\/?>|<span\s+class=(?:"teal"|'teal')\s*>|<\/span\s*>)/gi;
  const parts = raw.split(tokenRegex);
  const stack = [];
  let out = "";

  for (const part of parts) {
    if (!part) continue;
    const lower = part.toLowerCase().trim();
    if (/^<br\s*\/?>$/.test(lower)) {
      out += "<br>";
    } else if (/^<(em|i|strong|b)>$/.test(lower)) {
      const tag = lower.slice(1, -1);
      stack.push(tag);
      out += `<${tag}>`;
    } else if (/^<\/(em|i|strong|b)>$/.test(lower)) {
      const tag = lower.slice(2, -1);
      const idx = stack.lastIndexOf(tag);
      if (idx !== -1) {
        while (stack.length > idx) {
          out += `</${stack.pop()}>`;
        }
      }
    } else if (/^<span\s+class=(?:"teal"|'teal')>$/.test(lower)) {
      stack.push("span");
      out += '<span class="teal">';
    } else if (/^<\/span>$/.test(lower)) {
      const idx = stack.lastIndexOf("span");
      if (idx !== -1) {
        while (stack.length > idx) {
          out += `</${stack.pop()}>`;
        }
      }
    } else {
      out += escapeHtml(part);
    }
  }

  while (stack.length) {
    out += `</${stack.pop()}>`;
  }
  return out;
}

/**
 * Converts plain multi-line text (paragraphs separated by blank lines,
 * single newlines -> <br>) into safe HTML paragraphs for legal pages and bios.
 */
function renderParagraphs(text) {
  const blocks = String(text ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean);

  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (trimmed.startsWith("## ")) {
        return `<h2>${escapeHtml(trimmed.slice(3).trim())}</h2>`;
      }
      if (trimmed.startsWith("### ")) {
        return `<h3>${escapeHtml(trimmed.slice(4).trim())}</h3>`;
      }
      const lines = trimmed.split("\n").map((l) => sanitizeInlineHtml(l)).join("<br>");
      return `<p>${lines}</p>`;
    })
    .join("\n");
}

/**
 * Validates URLs so javascript:/data:/vbscript: can never be rendered in href or src.
 */
function safeUrl(url, fallback = "") {
  const value = String(url ?? "").trim();
  if (!value) return fallback;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (value.startsWith("#")) return value;
  try {
    const parsed = new URL(value);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
      return value;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function safeImageUrl(url, fallback = "") {
  const value = String(url ?? "").trim();
  if (!value) return fallback;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return value;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email ?? "").trim());
}

/**
 * Neutralizes spreadsheet formula injection in CSV exports.
 */
function csvCell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

module.exports = {
  escapeHtml,
  escapeAttr,
  sanitizeInlineHtml,
  renderParagraphs,
  safeUrl,
  safeImageUrl,
  isValidEmail,
  csvCell,
};
