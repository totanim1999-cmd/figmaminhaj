"use strict";

const {
  escapeHtml,
  escapeAttr,
  sanitizeInlineHtml,
  renderParagraphs,
  safeUrl,
  safeImageUrl,
} = require("./sanitize");
const { getFeatureIconSvg, getSocialIconSvg } = require("./icons");

const ARROW_SVG =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 8h13"/><path d="m9.5 3.5 4.5 4.5-4.5 4.5"/></svg>';

const QUOTE_SVG =
  '<svg viewBox="0 0 20 18" fill="#00998c"><path d="M8 18c-4.4 0-8-3.6-8-8 0-5 3-8.6 7-10l1 3C5.6 3.9 4.5 5.6 4.3 7H8v11Zm12 0c-4.4 0-8-3.6-8-8 0-5 3-8.6 7-10l1 3c-2.4.9-3.5 2.6-3.7 4H20v11Z"/></svg>';

const BG_QUOTE_SVG =
  '<svg viewBox="0 0 20 18" fill="#ebfffd"><path d="M8 18c-4.4 0-8-3.6-8-8 0-5 3-8.6 7-10l1 3C5.6 3.9 4.5 5.6 4.3 7H8v11Zm12 0c-4.4 0-8-3.6-8-8 0-5 3-8.6 7-10l1 3c-2.4.9-3.5 2.6-3.7 4H20v11Z"/></svg>';

function renderHead({ title, description }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeAttr(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,500;1,600&family=Montserrat:ital,wght@0,500;1,500&family=Patrick+Hand&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script>
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("fx");
  }
</script>
</head>`;
}

function renderObjectPosition(val, fallback) {
  const cleaned = String(val ?? "").trim();
  if (/^\d{1,3}%\s+\d{1,3}%$/.test(cleaned)) return cleaned;
  return fallback;
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url ?? ""));
}

function renderLandingPage(data) {
  const {
    settings,
    hero,
    miniQuotes,
    featuresSection,
    features,
    praiseSection,
    praises,
    tocSection,
    chapters,
    buySection,
    buyOptions,
    about,
    socialLinks,
    signupSection,
  } = data;

  const primaryUrl = safeUrl(hero.primary_cta_url, "#buy");
  const secondaryUrl = safeUrl(hero.secondary_cta_url, "#inside");
  const primaryExt = isExternalUrl(primaryUrl) ? ' target="_blank" rel="noopener noreferrer"' : "";
  const secondaryExt = isExternalUrl(secondaryUrl) ? ' target="_blank" rel="noopener noreferrer"' : "";

  const miniQuotesHtml = miniQuotes.length
    ? `<section class="mini-quotes" aria-label="Advance praise">
        ${miniQuotes
          .map((q) => {
            const credClass = q.cred_font === "montserrat" ? "author-cred cred-montserrat" : "author-cred";
            const avatar = safeImageUrl(q.avatar_url);
            return `<article class="quote-block" data-reveal>
          <span class="quote-icon" aria-hidden="true">${QUOTE_SVG}</span>
          <p class="quote-text">${sanitizeInlineHtml(q.quote_html)}</p>
          <div class="quote-author">
            ${
              avatar
                ? `<span class="fig-img author-photo"><img src="${escapeAttr(avatar)}" loading="lazy" decoding="async" alt="${escapeAttr(q.avatar_alt || q.author_name)}"></span>`
                : ""
            }
            <span class="author-meta">
              <span class="author-name">${escapeHtml(q.author_name)}</span>
              <span class="${credClass}">${sanitizeInlineHtml(q.author_cred_html)}</span>
            </span>
          </div>
        </article>`;
          })
          .join("\n        ")}
      </section>`
    : "";

  // Group feature cards into rows of 3 to preserve the original balanced layout
  const featureRows = [];
  for (let i = 0; i < features.length; i += 3) {
    featureRows.push(features.slice(i, i + 3));
  }
  const featuresHtml = features.length
    ? `<section class="features" id="features">
        <div class="features-inner">
          <h2 class="features-heading" data-reveal="words">${escapeHtml(featuresSection.heading)}</h2>
          ${featureRows
            .map(
              (row, rowIdx) => `
          <div class="feature-row${rowIdx > 0 ? " feature-row-2" : ""}">
            ${row
              .map(
                (f) => `<article class="feature-card" data-reveal>
              <span class="feature-icon" aria-hidden="true">${getFeatureIconSvg(f.icon_key)}</span>
              <p>${escapeHtml(f.text)}</p>
            </article>`
              )
              .join("\n            ")}
          </div>`
            )
            .join("")}
        </div>
      </section>`
    : "";

  const firstPraise = praises[0];
  const serializedPraises = JSON.stringify(
    praises.map((p) => ({
      quote: p.quote_text,
      name: p.author_name,
      title: p.author_title,
      photo: safeImageUrl(p.photo_url),
      alt: p.photo_alt || p.author_name,
    }))
  ).replace(/</g, "\\u003c");

  const praiseHtml = firstPraise
    ? `<section class="praise" id="praise" data-scroll="view" aria-label="Advanced praise">
      <span class="praise-quote-bg praise-quote-bg-1" aria-hidden="true">${BG_QUOTE_SVG}</span>
      <span class="praise-quote-bg praise-quote-bg-2" aria-hidden="true">${BG_QUOTE_SVG}</span>

      <div class="container">
        <div class="section-heading light">
          <p class="section-label" data-reveal>${escapeHtml(praiseSection.label)}</p>
          <h2 data-reveal="words">${escapeHtml(praiseSection.heading)}</h2>
        </div>

        <article class="praise-card" id="praiseCard" data-reveal aria-live="polite">
          <p class="praise-text" id="praiseText">${escapeHtml(firstPraise.quote_text)}</p>
          <div class="praise-author" data-reveal>
            <span class="fig-img praise-photo" id="praisePhotoWrap"${safeImageUrl(firstPraise.photo_url) ? "" : ' style="display:none"'}>
              <img id="praisePhoto" src="${escapeAttr(safeImageUrl(firstPraise.photo_url))}" loading="lazy" decoding="async" alt="${escapeAttr(firstPraise.photo_alt || firstPraise.author_name)}">
            </span>
            <span class="praise-meta">
              <span class="praise-name" id="praiseName">${escapeHtml(firstPraise.author_name)}</span>
              <span class="praise-title" id="praiseTitle">${escapeHtml(firstPraise.author_title)}</span>
            </span>
          </div>
        </article>

        ${
          praises.length > 1
            ? `<div class="praise-dots" id="praiseDots" role="tablist" aria-label="Choose praise slide" data-reveal="fade">
          ${praises
            .map(
              (p, idx) =>
                `<button type="button" role="tab" aria-selected="${idx === 0}" aria-label="Show praise from ${escapeAttr(p.author_name)}" class="dot${idx === 0 ? " active" : ""}" data-slide="${idx}"></button>`
            )
            .join("")}
        </div>`
            : ""
        }
      </div>

      ${
        praises.length > 1
          ? `<button type="button" class="praise-arrow praise-arrow-prev" id="praisePrev" aria-label="Previous praise" data-reveal="fade">
        <svg viewBox="0 0 24 24" fill="none" stroke="#b5f2ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg>
      </button>
      <button type="button" class="praise-arrow" id="praiseArrow" aria-label="Next praise" data-reveal="fade">
        <svg viewBox="0 0 24 24" fill="none" stroke="#b5f2ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>
      </button>`
          : ""
      }
      <script id="praiseData" type="application/json">${serializedPraises}</script>
    </section>`
    : "";

  const chaptersHtml = chapters
    .map((ch) => {
      const hasDesc = Boolean(String(ch.description || "").trim());
      if (!hasDesc) {
        return `<div class="chapter chapter-static" data-reveal>
            <div class="chapter-head chapter-head-static">
              <span class="ch-num">${escapeHtml(ch.number_label)}</span>
              <span class="ch-titlewrap"><span class="ch-title">${escapeHtml(ch.title)}</span></span>
            </div>
          </div>`;
      }
      const isOpen = ch.default_open === 1;
      return `<div class="chapter${isOpen ? " open" : ""}" data-reveal>
            <button type="button" class="chapter-head" aria-expanded="${isOpen}">
              <span class="ch-num">${escapeHtml(ch.number_label)}</span>
              <span class="ch-titlewrap">
                <span class="ch-title">${escapeHtml(ch.title)}</span>
                <span class="ch-desc">${escapeHtml(ch.description).replace(/\n/g, "<br>")}</span>
              </span>
              <span class="ch-icon" aria-hidden="true"></span>
            </button>
          </div>`;
    })
    .join("\n          ");

  const buyCardsHtml = buyOptions
    .map((opt) => {
      const borderClass = opt.border_style === "white" ? "buy-ebook" : "buy-paperback";
      const img = safeImageUrl(opt.image_url);
      const url = safeUrl(opt.button_url, "#signup");
      const ext = isExternalUrl(url) ? ' target="_blank" rel="noopener noreferrer"' : "";
      const showOverlay = opt.show_overlay === 1;
      return `<article class="buy-card ${borderClass}" data-reveal>
          <div class="fig-img buy-img" data-scroll="view">
            <img src="${escapeAttr(img)}" loading="lazy" decoding="async" alt="${escapeAttr(opt.image_alt || opt.title)}">
          </div>
          ${
            showOverlay
              ? `<span class="buy-tint" aria-hidden="true"></span>
          <h3 class="buy-card-title" data-reveal>${escapeHtml(opt.title)}</h3>
          ${opt.price ? `<span class="buy-card-price" data-reveal>${escapeHtml(opt.price)}</span>` : ""}
          <a class="btn btn-secondary" href="${escapeAttr(url)}"${ext} data-reveal>${escapeHtml(opt.button_label || "Buy Now")}
            ${ARROW_SVG}
          </a>`
              : ""
          }
        </article>`;
    })
    .join("\n\n        ");

  const activeSocials = socialLinks.filter((s) => safeUrl(s.url));
  const socialHtml = activeSocials.length
    ? `<h3 class="about-connect" data-reveal>${escapeHtml(about.connect_heading)}</h3>
          <div class="social-row">
            ${activeSocials
              .map((s) => {
                const href = safeUrl(s.url);
                const ext = isExternalUrl(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
                return `<a class="social-icon" href="${escapeAttr(href)}"${ext} data-reveal="pop" aria-label="${escapeAttr(s.label || s.platform)}">${getSocialIconSvg(s.platform)}</a>`;
              })
              .join("\n            ")}
          </div>`
    : "";

  const heroPos = renderObjectPosition(hero.cover_position, "50% 63%");
  const aboutPos = renderObjectPosition(about.photo_position, "50% 38%");

  return `${renderHead({ title: settings.seo_title, description: settings.seo_description })}
<body>
<div class="page" id="top">

    <!-- ===== Hero cover image (full viewport) ===== -->
    <section class="hero-cover" data-scroll="hero" aria-label="${escapeAttr(settings.watermark_text)} book cover">
      <div class="fig-img">
        <img src="${escapeAttr(safeImageUrl(hero.cover_image))}" style="object-position: ${escapeAttr(heroPos)};" alt="${escapeAttr(hero.cover_alt)}" fetchpriority="high">
      </div>
      <a class="scroll-down" href="#hero-content" aria-label="${escapeAttr(hero.scroll_label)}">
        <span>${escapeHtml(hero.scroll_label)}</span>
        <span class="scroll-circle" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16"/><path d="m5 13 7 7 7-7"/></svg>
        </span>
      </a>
    </section>

    <!-- ===== Hero content + quotes + features (gradient band) ===== -->
    <div class="hero-gradient">

      <section class="hero-content" id="hero-content">
        <div class="hero-text">
          <h1 data-reveal="words">${escapeHtml(hero.headline)}</h1>
          <p data-reveal>${escapeHtml(hero.subheading)}</p>
        </div>
        <div class="cta-row">
          <a class="btn btn-main" href="${escapeAttr(primaryUrl)}"${primaryExt} data-reveal>${escapeHtml(hero.primary_cta_label)}
            ${ARROW_SVG}
          </a>
          <a class="btn btn-alt" href="${escapeAttr(secondaryUrl)}"${secondaryExt} data-reveal>${escapeHtml(hero.secondary_cta_label)}
            ${ARROW_SVG}
          </a>
        </div>
      </section>

      ${miniQuotesHtml}

      ${featuresHtml}
    </div>

    <!-- ===== Advanced praise (dark teal) ===== -->
    ${praiseHtml}

    <!-- ===== Table of contents ===== -->
    <section class="toc" id="inside" data-scroll="pin" aria-label="Inside the book">
      <div class="fig-img toc-preview">
        <img src="${escapeAttr(safeImageUrl(tocSection.preview_image))}" loading="lazy" decoding="async" alt="${escapeAttr(tocSection.preview_alt)}">
      </div>

      <div class="toc-card">
        <div class="section-heading">
          <p class="section-label" data-reveal>${escapeHtml(tocSection.label)}</p>
          <h2 data-reveal="words">${escapeHtml(tocSection.heading)}</h2>
        </div>

        <div class="chapter-list" id="chapterList">
          ${chaptersHtml}
        </div>
      </div>
    </section>

    <!-- ===== Buying options ===== -->
    <section class="buy" id="buy">
      <div class="container">
        <div class="section-heading">
          <p class="section-label" data-reveal>${escapeHtml(buySection.label)}</p>
          <h2 data-reveal="words">${escapeHtml(buySection.heading)}</h2>
        </div>
        <p class="buy-support" data-reveal>${escapeHtml(buySection.support_text)}</p>

        <div class="buy-cards">
          ${buyCardsHtml}
        </div>
      </div>
    </section>

  <div class="container">
    <!-- ===== About the author ===== -->
    <section class="about" id="about">
      <div class="section-heading">
        <p class="section-label" data-reveal>${escapeHtml(about.label)}</p>
        <h2 data-reveal="words">${escapeHtml(about.name)}</h2>
      </div>

      <div class="about-content">
        <div class="fig-img about-photo" data-scroll="view" data-reveal>
          <img src="${escapeAttr(safeImageUrl(about.photo_url))}" style="object-position: ${escapeAttr(aboutPos)};" loading="lazy" decoding="async" alt="${escapeAttr(about.photo_alt)}">
        </div>
        <span class="about-divider" aria-hidden="true"></span>
        <div class="about-text">
          <p class="about-lead" data-reveal>${escapeHtml(about.lead_text)}</p>
          <p class="about-body" data-reveal>${escapeHtml(about.body_text).replace(/\r?\n/g, "<br>")}</p>
          ${socialHtml}
        </div>
      </div>
    </section>
  </div>

    <!-- ===== Sign up ===== -->
    <section class="signup" id="signup" data-scroll="view">
      <div class="signup-content">
        <div class="ereader-wrap">
          <div class="fig-img ereader" data-reveal>
            <img src="${escapeAttr(safeImageUrl(signupSection.image_url))}" loading="lazy" decoding="async" alt="${escapeAttr(signupSection.image_alt)}">
          </div>
          <span class="free-tag" data-reveal="pop">${escapeHtml(signupSection.badge_text)}</span>
          <svg class="arrow-deco arrow-deco-1" data-reveal="pop" viewBox="0 0 82 86" fill="none" aria-hidden="true">
            <path d="M18 78c22-6 40-22 46-46" stroke="#ee4c33" stroke-width="5" stroke-linecap="round"/>
            <path d="M52 22l14 6-3 15-11-9Z" fill="#ee4c33"/>
          </svg>
          <svg class="arrow-deco arrow-deco-2" data-reveal="pop" viewBox="0 0 34 48" fill="none" aria-hidden="true">
            <path d="M28 6C20 18 14 26 6 34" stroke="#ee4c33" stroke-width="5" stroke-linecap="round"/>
            <path d="M2 24l10 12 10-7-8-6Z" fill="#ee4c33" transform="translate(2 4)"/>
          </svg>
        </div>

        <div class="signup-block">
          <h2 data-reveal="words">${sanitizeInlineHtml(signupSection.heading_html)}</h2>
          <form class="signup-form" id="signupForm" data-endpoint="/api/signup" novalidate>
            <div class="form-row" data-reveal>
              <label class="sr-only" for="email">${escapeHtml(signupSection.email_placeholder)}</label>
              <input type="email" id="email" name="email" placeholder="${escapeAttr(signupSection.email_placeholder)}" autocomplete="email" required>
              <button type="submit" class="btn btn-main btn-signup"><span class="btn-label">${escapeHtml(signupSection.button_label)}</span>
                ${ARROW_SVG}
              </button>
            </div>
            <p class="form-msg" id="formMsg" role="status" aria-live="polite"></p>
            <p class="terms" data-reveal>${escapeHtml(signupSection.terms_prefix)} <a href="/terms">${escapeHtml(signupSection.terms_link_label)}</a></p>
          </form>
        </div>
      </div>
      <p class="watermark" aria-hidden="true">${escapeHtml(settings.watermark_text)}</p>
    </section>

    <!-- ===== Footer ===== -->
    <footer class="footer">
      <span>${escapeHtml(settings.footer_copyright)}</span>
      <a href="/terms">Terms of Service</a>
      <a href="/privacy">Privacy Policy</a>
    </footer>

</div>
<script src="/script.js"></script>
<script src="/effects.js" onerror="document.documentElement.classList.remove('fx')"></script>
</body>
</html>`;
}

function renderLegalPage({ settings, title, body }) {
  return `${renderHead({
    title: `${title} — ${settings.watermark_text}`,
    description: settings.seo_description,
  })}
<body>
<div class="page legal-page">
  <header class="legal-header">
    <div class="container legal-header-inner">
      <a class="legal-brand" href="/">${escapeHtml(settings.watermark_text)}</a>
      <a class="btn btn-alt legal-back" href="/">&larr; Back to Home</a>
    </div>
  </header>
  <main class="container legal-main">
    <article class="legal-card">
      <p class="section-label">Legal</p>
      <h1>${escapeHtml(title)}</h1>
      <div class="legal-body">
        ${renderParagraphs(body)}
      </div>
    </article>
  </main>
  <footer class="footer">
    <span>${escapeHtml(settings.footer_copyright)}</span>
    <a href="/terms">Terms of Service</a>
    <a href="/privacy">Privacy Policy</a>
  </footer>
</div>
</body>
</html>`;
}

module.exports = { renderLandingPage, renderLegalPage };
