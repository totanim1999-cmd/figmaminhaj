"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { getDb } = require("./db");

const ROOT_DIR = path.resolve(__dirname, "..");

const EXISTING_ASSETS = [
  { filename: "book-mockup.jpg", alt: "Trapped! book by Nathan Joblin standing on dark steps" },
  { filename: "quote-dent.jpg", alt: "Dent Gitchel" },
  { filename: "quote-alana.jpg", alt: "Alana Fournet speaking at a podium" },
  { filename: "praiser-natasha.jpg", alt: "Natasha Senra-Pereira" },
  { filename: "toc-preview.jpg", alt: "Open copy of Trapped! showing the table of contents" },
  { filename: "paperback.jpg", alt: "Trapped! paperback book on a laptop" },
  { filename: "ebook.jpg", alt: "Trapped! eBook on a tablet" },
  { filename: "author-nathan.jpg", alt: "Portrait of Nathan Joblin" },
  { filename: "first-chapter.jpg", alt: "First chapter of Trapped! on an eReader" },
];

function seedDatabase() {
  const db = getDb();

  // Site settings & legal pages
  const hasSettings = db.prepare("SELECT id FROM site_settings WHERE id = 1").get();
  if (!hasSettings) {
    db.prepare(
      `INSERT INTO site_settings (
        id, seo_title, seo_description, footer_copyright, watermark_text,
        terms_title, terms_body, privacy_title, privacy_body
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "Trapped! — The Responsible Man's Guide to Personal Freedom and Happiness",
      "Do you feel lost in the life of your own making? Trapped! by Nathan Joblin — a simple, easy-to-follow framework to reclaim happiness and personal freedom.",
      "Copyright © 2026 Nathan Joblin  |  All rights reserved.",
      "Trapped!",
      "Terms of Service",
      "## Acceptance of Terms\n\nBy accessing this website or signing up to receive the free sample chapter of Trapped!, you agree to these Terms of Service.\n\n## Content & Intellectual Property\n\nAll book excerpts, photographs, designs, and written materials on this site are protected by copyright and owned by Nathan Joblin or licensed contributors. You may download the free first chapter for personal, non-commercial reading only.\n\n## Email Updates\n\nWhen you provide your email address to receive the first chapter, you agree to receive occasional updates related to the book. You can unsubscribe at any time.\n\n## External Links\n\nPurchase buttons and social links may direct you to third-party platforms whose own terms and policies apply.\n\nEdit this page anytime from Admin → Site Settings & SEO.",
      "Privacy Policy",
      "## Information We Collect\n\nWhen you sign up for the free first chapter, we collect the email address you submit so we can deliver your sample and share relevant book updates.\n\n## How We Use Your Information\n\nYour email address is stored securely and used solely to deliver the requested chapter and occasional news from Nathan Joblin. We do not sell or rent your personal information to third parties.\n\n## Data Retention & Deletion\n\nYou may request removal of your email address at any time by contacting the site owner.\n\n## Cookies\n\nPublic visitors do not require tracking cookies. An essential session cookie is used only for authenticated administrators accessing the CMS dashboard.\n\nEdit this page anytime from Admin → Site Settings & SEO."
    );
  }

  // Hero section
  const hasHero = db.prepare("SELECT id FROM hero WHERE id = 1").get();
  if (!hasHero) {
    db.prepare(
      `INSERT INTO hero (
        id, cover_image, cover_alt, cover_position, scroll_label,
        headline, subheading, primary_cta_label, primary_cta_url,
        secondary_cta_label, secondary_cta_url
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "/assets/images/book-mockup.jpg",
      "Trapped! book by Nathan Joblin standing on dark steps",
      "50% 63%",
      "Scroll Down",
      "Do You Feel Lost in the Life of Your Own Making?",
      'The weight of being a provider and constantly measuring our success by what we “do” in the world can lead us to dark places. It’s time to break free and gain a deeper connection to your life by discovering what makes you tick.',
      "Buy Now",
      "#buy",
      "Learn More",
      "#inside"
    );
  }

  // Mini quotes
  const miniQuoteCount = db.prepare("SELECT COUNT(*) AS c FROM mini_quotes").get().c;
  if (miniQuoteCount === 0) {
    const insertQuote = db.prepare(
      `INSERT INTO mini_quotes (
        quote_html, author_name, author_cred_html, cred_font, avatar_url, avatar_alt, sort_order, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
    );
    insertQuote.run(
      "<em>Trapped! is a must-read for the man who has achieved success yet feels empty and unfulfilled. It gives a simple-to-understand yet profound blueprint for finding meaning beyond career and family.</em>",
      "Dent Gitchel, PhD, LPC",
      "author of <em>Pursuing Purpose</em>",
      "inter",
      "/assets/images/quote-dent.jpg",
      "Dent Gitchel",
      0
    );
    insertQuote.run(
      "In an age where marriages and communities crumble, partially because we have not welcomed men in their wholeness, <em>Trapped! is an essential exploration of healthy masculinity.</em>",
      "Alana Fournet",
      "best-selling author of <em>Radiant<br>Powerful You</em>",
      "montserrat",
      "/assets/images/quote-alana.jpg",
      "Alana Fournet speaking at a podium",
      1
    );
  }

  // Features section & items
  const hasFeaturesSection = db.prepare("SELECT id FROM features_section WHERE id = 1").get();
  if (!hasFeaturesSection) {
    db.prepare("INSERT INTO features_section (id, heading) VALUES (1, ?)").run(
      "My journey to reclaiming happiness and personal freedom through a simple, easy-to-follow framework will guide you to…"
    );
  }
  const featuresCount = db.prepare("SELECT COUNT(*) AS c FROM features").get().c;
  if (featuresCount === 0) {
    const insertFeature = db.prepare(
      "INSERT INTO features (icon_key, text, sort_order, is_published) VALUES (?, ?, ?, 1)"
    );
    const items = [
      ["heart-pulse", "Assess, understand, and heal unhealthy patterns keeping you stuck"],
      ["flame", "Work with anger, frustration, and other challenging emotions"],
      ["users", "Overcome feelings of isolation and create more connection in your relationships"],
      ["target", "Build upon your successes to live a life of meaning and purpose"],
      ["heart-check", "Prioritize and value yourself for who you are and not just for what you do"],
    ];
    items.forEach(([icon, text], idx) => insertFeature.run(icon, text, idx));
  }

  // Praise section & carousel items
  const hasPraiseSection = db.prepare("SELECT id FROM praise_section WHERE id = 1").get();
  if (!hasPraiseSection) {
    db.prepare("INSERT INTO praise_section (id, label, heading) VALUES (1, ?, ?)").run(
      "Praises",
      "What People are Saying About This Book"
    );
  }
  const praiseCount = db.prepare("SELECT COUNT(*) AS c FROM praises").get().c;
  if (praiseCount === 0) {
    const insertPraise = db.prepare(
      `INSERT INTO praises (quote_text, author_name, author_title, photo_url, photo_alt, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    );
    insertPraise.run(
      "As a psychotherapist, I’m grateful to Nathan Joblin for writing Trapped!. This material is timely, given that some of our culture’s voices can mischaracterize the masculine as solely toxic, leaving many feeling misunderstood and maligned. This book speaks to the need for compassion, courage, and strength in addressing the healing and health of the masculine. Nathan Joblin’s work is a pathway forward for men looking to shift/free themselves toward a new paradigm of grounding their lives in purpose, meaning, and love. Trapped! is a must-read to awaken and support the heroic masculine, a crucial and valuable part of the human collective.",
      "Natasha Senra-Pereira, MSW, RSW, RP",
      "Social Worker, Psychotherapist, Author/Speaker",
      "/assets/images/praiser-natasha.jpg",
      "Natasha Senra-Pereira",
      0
    );
    insertPraise.run(
      "Trapped! is a must-read for the man who has achieved success yet feels empty and unfulfilled. It gives a simple-to-understand yet profound blueprint for finding meaning beyond career and family.",
      "Dent Gitchel, PhD, LPC",
      "Author of Pursuing Purpose",
      "/assets/images/quote-dent.jpg",
      "Dent Gitchel",
      1
    );
    insertPraise.run(
      "In an age where marriages and communities crumble, partially because we have not welcomed men in their wholeness, Trapped! is an essential exploration of healthy masculinity.",
      "Alana Fournet",
      "Best-selling Author of Radiant Powerful You",
      "/assets/images/quote-alana.jpg",
      "Alana Fournet speaking at a podium",
      2
    );
  }

  // Table of Contents section & chapters
  const hasTocSection = db.prepare("SELECT id FROM toc_section WHERE id = 1").get();
  if (!hasTocSection) {
    db.prepare(
      "INSERT INTO toc_section (id, preview_image, preview_alt, label, heading) VALUES (1, ?, ?, ?, ?)"
    ).run(
      "/assets/images/toc-preview.jpg",
      "Open copy of Trapped! showing the table of contents",
      "What’s Inside?",
      "Table of Contents"
    );
  }
  const chapterCount = db.prepare("SELECT COUNT(*) AS c FROM chapters").get().c;
  if (chapterCount === 0) {
    const insertChapter = db.prepare(
      `INSERT INTO chapters (number_label, title, description, default_open, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, 1)`
    );
    const chapters = [
      [
        "Chapter 1",
        "The Responsible Man’s Dilemma",
        "We were taught to be team players and play by the rules, and since we tend to do what we are told, we make sure that we are good at it. And because we play the game so well, we believe we should be rewarded with happiness, success, and prosperity. In reality, though, nothing is promised to any of us, and we do ourselves a disservice by defining success in material terms. This dynamic will continue indefinitely until we take responsibility for defining our own needs and desires in this world.",
        1,
      ],
      ["Chapter 2", "Digging Up the Roots of Dysfunction", "", 0],
      ["Chapter 3", "Healthier, Happier, and More Present", "", 0],
      ["Chapter 4", "Respect the Life That You Have Built", "", 0],
      ["Chapter 5", "Question Your Assumptions", "", 0],
      ["Chapter 6", "Observe What’s Present", "", 0],
      ["Chapter 7", "Own Your Power", "", 0],
      ["Chapter 8", "Face Your Fears", "", 0],
      ["Chapter 9", "Open Up to Connection", "", 0],
      ["Chapter 10", "Create Momentum", "", 0],
      ["Chapter 11", "Explore Your Purpose", "", 0],
      ["Chapter 12", "Ever-Expanding You", "", 0],
    ];
    chapters.forEach(([num, title, desc, open], idx) =>
      insertChapter.run(num, title, desc, open, idx)
    );
  }

  // Buy section & options
  const hasBuySection = db.prepare("SELECT id FROM buy_section WHERE id = 1").get();
  if (!hasBuySection) {
    db.prepare(
      "INSERT INTO buy_section (id, label, heading, support_text) VALUES (1, ?, ?, ?)"
    ).run(
      "Buying Options",
      "Grab Your Copy Now",
      "Available in two different formats—paperback and eBook. Buy the format you prefer to read."
    );
  }
  const buyCount = db.prepare("SELECT COUNT(*) AS c FROM buy_options").get().c;
  if (buyCount === 0) {
    const insertBuy = db.prepare(
      `INSERT INTO buy_options (
        title, image_url, image_alt, price, button_label, button_url, show_overlay, border_style, sort_order, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );
    insertBuy.run(
      "Paperback",
      "/assets/images/paperback.jpg",
      "Trapped! paperback book on a laptop",
      "",
      "Buy Now",
      "#signup",
      1,
      "red",
      0
    );
    insertBuy.run(
      "eBook",
      "/assets/images/ebook.jpg",
      "Trapped! eBook on a tablet",
      "",
      "Buy Now",
      "#signup",
      0,
      "white",
      1
    );
  }

  // About section & social links
  const hasAbout = db.prepare("SELECT id FROM about WHERE id = 1").get();
  if (!hasAbout) {
    db.prepare(
      `INSERT INTO about (
        id, label, name, photo_url, photo_alt, photo_position, lead_text, body_text, connect_heading
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "About the Author",
      "Nathan Joblin",
      "/assets/images/author-nathan.jpg",
      "Portrait of Nathan Joblin",
      "50% 38%",
      "Nathan Joblin is COO + Co-Founder of Modern Wisdom Press.",
      "His passion for simplicity and all things operational has included decades of experience in the publishing, nonprofit, and educational sectors, where he has directed production, finance, and administration for a number of organizations.\nNathan’s journey to becoming a published book author inspires him to support clients in overcoming the inherent obstacles to getting a book into the world. His expert skills and passion for streamlining the publishing process empower first-time authors to transform their manuscripts into bestselling books.",
      "Connect with Nathan"
    );
  }
  const socialCount = db.prepare("SELECT COUNT(*) AS c FROM social_links").get().c;
  if (socialCount === 0) {
    const insertSocial = db.prepare(
      "INSERT INTO social_links (platform, label, url, sort_order, is_published) VALUES (?, ?, ?, ?, 1)"
    );
    insertSocial.run("instagram", "Nathan Joblin on Instagram", "", 0);
    insertSocial.run("linkedin", "Nathan Joblin on LinkedIn", "", 1);
    insertSocial.run("facebook", "Nathan Joblin on Facebook", "", 2);
  }

  // Signup section
  const hasSignup = db.prepare("SELECT id FROM signup_section WHERE id = 1").get();
  if (!hasSignup) {
    db.prepare(
      `INSERT INTO signup_section (
        id, image_url, image_alt, badge_text, heading_html, email_placeholder,
        button_label, success_message, terms_prefix, terms_link_label, chapter_pdf_url
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "/assets/images/first-chapter.jpg",
      "First chapter of Trapped! on an eReader",
      "Free",
      'Sign up now and get the <span class="teal">first chapter</span> for free',
      "Your email",
      "Sign Up",
      "Thank you! The first chapter of Trapped! is on its way to {email}.",
      "By signing up, you agree to our",
      "Terms of Service.",
      ""
    );
  }

  // Register existing assets/images/*.jpg in the media library so editors can pick them
  const upsertAsset = db.prepare(
    `INSERT OR IGNORE INTO media (filename, original_name, mime_type, size_bytes, url, alt_text, source)
     VALUES (?, ?, ?, ?, ?, ?, 'asset')`
  );
  for (const asset of EXISTING_ASSETS) {
    const fullPath = path.join(ROOT_DIR, "assets", "images", asset.filename);
    if (!fs.existsSync(fullPath)) continue;
    const stat = fs.statSync(fullPath);
    upsertAsset.run(
      `asset:${asset.filename}`,
      asset.filename,
      "image/jpeg",
      stat.size,
      `/assets/images/${asset.filename}`,
      asset.alt
    );
  }
}

if (require.main === module) {
  seedDatabase();
  console.log("[CMS] Seed complete.");
}

module.exports = { seedDatabase };
