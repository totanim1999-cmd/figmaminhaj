(function () {
  "use strict";

  const app = document.getElementById("app");
  const toastRoot = document.getElementById("toastRoot");

  const state = {
    user: null,
    needsSetup: false,
    route: "overview",
    meta: { featureIcons: [], socialPlatforms: [] },
    navOpen: false,
  };

  /* ==================== Icons ==================== */
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 3-1.5 4-4 4zM14 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 3-1.5 4-4 4z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    hero: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  };

  const NAV_GROUPS = [
    {
      label: "Dashboard",
      items: [{ id: "overview", title: "Overview", icon: "home" }],
    },
    {
      label: "Website Content",
      items: [
        { id: "hero", title: "Hero Section", icon: "hero" },
        { id: "mini-quotes", title: "Mini Quotes", icon: "quote" },
        { id: "features", title: "Features & Benefits", icon: "spark" },
        { id: "praises", title: "Praises Carousel", icon: "quote" },
        { id: "chapters", title: "Table of Contents", icon: "book" },
        { id: "buy", title: "Buying Options", icon: "tag" },
        { id: "about", title: "About Author", icon: "user" },
        { id: "signup", title: "Free Chapter Signup", icon: "mail" },
      ],
    },
    {
      label: "Audience & Assets",
      items: [
        { id: "subscribers", title: "Subscribers", icon: "users" },
        { id: "media", title: "Media Library", icon: "image" },
      ],
    },
    {
      label: "Configuration",
      items: [
        { id: "settings", title: "Site Settings & SEO", icon: "settings" },
        { id: "account", title: "Account & Security", icon: "shield" },
      ],
    },
  ];

  /* ==================== Utilities ==================== */
  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripTags(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = String(html || "");
    return tmp.textContent || "";
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function toast(message, type = "success") {
    const node = document.createElement("div");
    node.className = `toast${type === "error" ? " error" : ""}`;
    node.textContent = message;
    toastRoot.appendChild(node);
    setTimeout(() => {
      node.style.opacity = "0";
      node.style.transition = "opacity 0.2s ease";
      setTimeout(() => node.remove(), 220);
    }, 3200);
  }

  async function api(path, options = {}) {
    const opts = {
      credentials: "same-origin",
      headers: { ...(options.headers || {}) },
      method: options.method || "GET",
    };
    if (options.body instanceof FormData) {
      opts.body = options.body;
    } else if (options.body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(options.body);
    }
    const res = await fetch(path, opts);
    let data = null;
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text();
    }
    if (res.status === 401 && path.startsWith("/api/admin/")) {
      state.user = null;
      renderAuth();
      throw new Error("Session expired. Please sign in again.");
    }
    if (!res.ok) {
      throw new Error((data && data.error) || `Request failed (${res.status})`);
    }
    return data;
  }

  function findNavTitle(id) {
    for (const g of NAV_GROUPS) {
      for (const item of g.items) {
        if (item.id === id) return item.title;
      }
    }
    return "Overview";
  }

  /* ==================== Modals ==================== */
  function openModal({ title, bodyHtml, size = "", onMount, footerHtml = "" }) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="btn btn-secondary btn-sm" data-close>Close</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-foot">${footerHtml}</div>` : ""}
      </div>
    `;
    const close = () => backdrop.remove();
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest("[data-close]")) close();
    });
    document.body.appendChild(backdrop);
    if (onMount) onMount(backdrop, close);
    return close;
  }

  function confirmDialog({ title, message, confirmText = "Delete" }) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };
      openModal({
        title,
        size: "modal-sm",
        bodyHtml: `<p style="margin:0;color:var(--text)">${esc(message)}</p>`,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-cancel>Cancel</button>
          <button type="button" class="btn btn-danger" data-ok>${esc(confirmText)}</button>
        `,
        onMount: (el, close) => {
          el.querySelector("[data-cancel]").addEventListener("click", () => {
            done(false);
            close();
          });
          el.querySelector("[data-ok]").addEventListener("click", () => {
            done(true);
            close();
          });
          el.addEventListener("click", (e) => {
            if (e.target === el || e.target.closest("[data-close]")) done(false);
          });
        },
      });
    });
  }

  async function openMediaPicker({ filter = "image", onPick }) {
    let mediaList = [];
    try {
      mediaList = await api("/api/admin/media");
    } catch (err) {
      toast(err.message, "error");
      return;
    }
    const filtered = mediaList.filter((m) =>
      filter === "pdf"
        ? m.mime_type === "application/pdf"
        : m.mime_type.startsWith("image/")
    );

    const renderGrid = (items) => {
      if (!items.length) {
        return `<div class="empty-state">No ${filter === "pdf" ? "PDF files" : "images"} yet. Upload one above.</div>`;
      }
      return `<div class="media-grid">
        ${items
          .map(
            (m) => `
          <div class="media-card selectable" data-url="${esc(m.url)}" data-alt="${esc(m.alt_text || "")}">
            <div class="media-preview">
              ${
                m.mime_type === "application/pdf"
                  ? `<span class="media-pdf-icon">PDF</span>`
                  : `<img src="${esc(m.url)}" alt="${esc(m.alt_text || m.original_name)}" loading="lazy">`
              }
            </div>
            <div class="media-meta">
              <div class="media-name" title="${esc(m.original_name)}">${esc(m.original_name)}</div>
              <div class="media-info">
                <span>${esc(formatBytes(m.size_bytes))}</span>
                <span>${m.source === "asset" ? "Built-in" : "Upload"}</span>
              </div>
            </div>
          </div>`
          )
          .join("")}
      </div>`;
    };

    openModal({
      title: filter === "pdf" ? "Select or Upload PDF" : "Select or Upload Image",
      size: "modal-lg",
      bodyHtml: `
        <div class="dropzone" id="pickerDrop">
          <strong>Click or drop a ${filter === "pdf" ? "PDF file" : "JPEG, PNG, WebP, or GIF"} here</strong>
          <span>Uploads directly to your server media library</span>
          <input type="file" id="pickerFile" accept="${filter === "pdf" ? "application/pdf" : "image/jpeg,image/png,image/webp,image/gif"}" hidden>
        </div>
        <div id="pickerGrid">${renderGrid(filtered)}</div>
      `,
      onMount: (el, close) => {
        const grid = el.querySelector("#pickerGrid");
        const drop = el.querySelector("#pickerDrop");
        const input = el.querySelector("#pickerFile");

        const bindCards = () => {
          grid.querySelectorAll(".media-card.selectable").forEach((card) => {
            card.addEventListener("click", () => {
              onPick({ url: card.dataset.url, alt: card.dataset.alt });
              close();
            });
          });
        };
        bindCards();

        const handleFile = async (file) => {
          if (!file) return;
          const fd = new FormData();
          fd.append("file", file);
          drop.querySelector("strong").textContent = "Uploading...";
          try {
            const uploaded = await api("/api/admin/upload", { method: "POST", body: fd });
            toast("File uploaded!");
            onPick({ url: uploaded.url, alt: uploaded.alt_text || "" });
            close();
          } catch (err) {
            toast(err.message, "error");
            drop.querySelector("strong").textContent =
              `Click or drop a ${filter === "pdf" ? "PDF file" : "JPEG, PNG, WebP, or GIF"} here`;
          }
        };

        drop.addEventListener("click", () => input.click());
        input.addEventListener("change", () => handleFile(input.files[0]));
        drop.addEventListener("dragover", (e) => {
          e.preventDefault();
          drop.classList.add("dragover");
        });
        drop.addEventListener("dragleave", () => drop.classList.remove("dragover"));
        drop.addEventListener("drop", (e) => {
          e.preventDefault();
          drop.classList.remove("dragover");
          handleFile(e.dataTransfer.files[0]);
        });
      },
    });
  }

  function mediaFieldHtml({ name, label, value, altName = "", altValue = "", filter = "image", hint = "" }) {
    const isPdf = filter === "pdf";
    return `
      <div class="field">
        <label>${esc(label)}</label>
        <div class="image-field" data-media-field="${esc(name)}" data-filter="${esc(filter)}">
          ${
            isPdf
              ? `<div class="image-thumb" style="width:68px;height:68px"><span class="media-pdf-icon" style="font-size:13px;padding:6px 9px">PDF</span></div>`
              : `<div class="image-thumb" data-thumb>${value ? `<img src="${esc(value)}" alt="">` : "No image"}</div>`
          }
          <div class="image-controls">
            <input type="text" name="${esc(name)}" value="${esc(value || "")}" placeholder="${isPdf ? "/uploads/chapter-1.pdf" : "/assets/images/..."}">
            <div class="image-btn-row">
              <button type="button" class="btn btn-secondary btn-sm" data-pick-media="${esc(name)}" data-alt-target="${esc(altName)}">
                ${isPdf ? "Choose / Upload PDF" : "Choose / Upload Image"}
              </button>
              ${value ? `<button type="button" class="btn btn-secondary btn-sm" data-clear-media="${esc(name)}">Clear</button>` : ""}
            </div>
            ${hint ? `<div class="field-hint">${esc(hint)}</div>` : ""}
          </div>
        </div>
      </div>
      ${
        altName
          ? `<div class="field"><label>Image Alt Text</label><input type="text" name="${esc(altName)}" value="${esc(altValue || "")}" placeholder="Describe the image for accessibility & SEO"></div>`
          : ""
      }
    `;
  }

  function bindMediaFields(container) {
    container.querySelectorAll("[data-media-field]").forEach((wrap) => {
      const name = wrap.dataset.mediaField;
      const filter = wrap.dataset.filter || "image";
      const input = wrap.querySelector(`input[name="${name}"]`);
      const thumb = wrap.querySelector("[data-thumb]");
      const pickBtn = wrap.querySelector(`[data-pick-media="${name}"]`);
      const clearBtn = wrap.querySelector(`[data-clear-media="${name}"]`);

      const syncThumb = () => {
        if (!thumb) return;
        const val = input.value.trim();
        thumb.innerHTML = val ? `<img src="${esc(val)}" alt="">` : "No image";
        wrap.dispatchEvent(new CustomEvent("media-change", { detail: val, bubbles: true }));
      };

      input.addEventListener("input", syncThumb);
      if (pickBtn) {
        pickBtn.addEventListener("click", () => {
          openMediaPicker({
            filter,
            onPick: ({ url, alt }) => {
              input.value = url;
              syncThumb();
              const altTarget = pickBtn.dataset.altTarget;
              if (altTarget && alt) {
                const altInput = container.querySelector(`input[name="${altTarget}"]`);
                if (altInput && !altInput.value.trim()) altInput.value = alt;
              }
            },
          });
        });
      }
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          input.value = "";
          syncThumb();
        });
      }
    });
  }

  /* ==================== Auth Views ==================== */
  function renderAuth() {
    app.className = "";
    const isSetup = state.needsSetup;
    app.innerHTML = `
      <div class="auth-screen">
        <div class="auth-card">
          <div class="auth-brand">
            <span class="auth-logo">Trapped!</span>
            <span class="auth-pill">${isSetup ? "First-Run Setup" : "CMS Admin"}</span>
          </div>
          <h1>${isSetup ? "Create your admin account" : "Sign in to manage site"}</h1>
          <p class="auth-sub">
            ${
              isSetup
                ? "Set up your primary administrator login to edit website content, manage media, and export subscribers."
                : "Enter your administrator credentials to edit website content and settings."
            }
          </p>
          <div id="authError" class="auth-error" hidden></div>
          <form id="authForm">
            ${
              isSetup
                ? `<div class="field"><label for="authName">Full Name</label><input type="text" id="authName" name="name" placeholder="Nathan Joblin" required></div>`
                : ""
            }
            <div class="field">
              <label for="authEmail">Email Address</label>
              <input type="email" id="authEmail" name="email" placeholder="admin@example.com" autocomplete="email" required>
            </div>
            <div class="field">
              <label for="authPassword">Password</label>
              <input type="password" id="authPassword" name="password" placeholder="${isSetup ? "Minimum 8 characters" : "Enter your password"}" autocomplete="${isSetup ? "new-password" : "current-password"}" required>
            </div>
            <button type="submit" class="btn btn-primary btn-block" id="authSubmit">
              ${isSetup ? "Create Admin & Launch CMS" : "Sign In"}
            </button>
          </form>
          <p class="auth-foot"><a href="/" target="_blank" rel="noopener">View public website &rarr;</a></p>
        </div>
      </div>
    `;

    const form = document.getElementById("authForm");
    const errBox = document.getElementById("authError");
    const submitBtn = document.getElementById("authSubmit");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      submitBtn.disabled = true;
      const fd = new FormData(form);
      const payload = {
        email: String(fd.get("email") || "").trim(),
        password: String(fd.get("password") || ""),
      };
      if (isSetup) payload.name = String(fd.get("name") || "").trim();

      try {
        const res = await api(isSetup ? "/api/auth/setup" : "/api/auth/login", {
          method: "POST",
          body: payload,
        });
        state.user = res.user;
        state.needsSetup = false;
        state.meta = await api("/api/admin/meta");
        renderShell();
        navigate(state.route || "overview");
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
        submitBtn.disabled = false;
      }
    });
  }

  /* ==================== Shell ==================== */
  function renderShell() {
    app.className = "";
    const initial = (state.user?.name || state.user?.email || "A")[0].toUpperCase();
    app.innerHTML = `
      <div class="shell${state.navOpen ? " nav-open" : ""}" id="shell">
        <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
        <aside class="sidebar" aria-label="CMS navigation">
          <div class="sidebar-head">
            <span class="sidebar-logo">Trapped!</span>
            <span class="sidebar-tag">CMS</span>
          </div>
          <nav class="sidebar-nav">
            ${NAV_GROUPS.map(
              (g) => `
              <div class="nav-group-label">${esc(g.label)}</div>
              ${g.items
                .map(
                  (item) => `
                <button type="button" class="nav-item${state.route === item.id ? " active" : ""}" data-route="${esc(item.id)}">
                  ${ICONS[item.icon] || ""}
                  <span>${esc(item.title)}</span>
                </button>`
                )
                .join("")}`
            ).join("")}
          </nav>
          <div class="sidebar-foot">
            <div class="user-chip">
              <div class="user-avatar">${esc(initial)}</div>
              <div class="user-info">
                <div class="user-name">${esc(state.user?.name || "Admin")}</div>
                <div class="user-email">${esc(state.user?.email || "")}</div>
              </div>
            </div>
            <button type="button" class="btn btn-ghost" id="logoutBtn">Sign Out</button>
          </div>
        </aside>
        <div class="main">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="menu-toggle" id="menuToggle" aria-label="Toggle menu">${ICONS.menu}</button>
              <h1 class="topbar-title" id="pageTitle">${esc(findNavTitle(state.route))}</h1>
            </div>
            <div class="topbar-actions">
              <a class="btn btn-secondary btn-sm" href="/" target="_blank" rel="noopener">
                ${ICONS.external} <span>View Live Site</span>
              </a>
            </div>
          </header>
          <main class="content" id="viewRoot">
            <div class="card">Loading...</div>
          </main>
        </div>
      </div>
    `;

    const shell = document.getElementById("shell");
    document.getElementById("menuToggle").addEventListener("click", () => {
      state.navOpen = !state.navOpen;
      shell.classList.toggle("nav-open", state.navOpen);
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      state.navOpen = false;
      shell.classList.remove("nav-open");
    });
    app.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.navOpen = false;
        shell.classList.remove("nav-open");
        navigate(btn.dataset.route);
      });
    });
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      try {
        await api("/api/auth/logout", { method: "POST" });
      } catch (_e) {}
      state.user = null;
      renderAuth();
    });
  }

  function navigate(route) {
    state.route = route;
    app.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });
    const titleEl = document.getElementById("pageTitle");
    if (titleEl) titleEl.textContent = findNavTitle(route);
    const root = document.getElementById("viewRoot");
    if (!root) return;
    root.innerHTML = `<div class="card" style="text-align:center;color:var(--muted)">Loading...</div>`;

    const views = {
      overview: renderOverview,
      hero: renderHero,
      "mini-quotes": renderMiniQuotes,
      features: renderFeatures,
      praises: renderPraises,
      chapters: renderChapters,
      buy: renderBuy,
      about: renderAbout,
      signup: renderSignupSection,
      subscribers: renderSubscribers,
      media: renderMediaLibrary,
      settings: renderSettings,
      account: renderAccount,
    };
    const fn = views[route] || renderOverview;
    Promise.resolve(fn(root)).catch((err) => {
      root.innerHTML = `<div class="card"><p style="color:var(--red);margin:0">${esc(err.message)}</p></div>`;
    });
  }

  /* ==================== Views ==================== */

  async function renderOverview(root) {
    const stats = await api("/api/admin/dashboard");
    root.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card" data-go="subscribers">
          <div class="stat-label">Subscribers</div>
          <div class="stat-value">${stats.subscribers}</div>
        </div>
        <div class="stat-card" data-go="praises">
          <div class="stat-label">Praises</div>
          <div class="stat-value">${stats.praises}</div>
        </div>
        <div class="stat-card" data-go="chapters">
          <div class="stat-label">Chapters</div>
          <div class="stat-value">${stats.chapters}</div>
        </div>
        <div class="stat-card" data-go="buy">
          <div class="stat-label">Buy Options</div>
          <div class="stat-value">${stats.buyOptions}</div>
        </div>
        <div class="stat-card" data-go="media">
          <div class="stat-label">Media Files</div>
          <div class="stat-value">${stats.media}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Quick Edit Sections</h2>
            <p class="card-desc">Every change saves to SQLite and updates the live site immediately.</p>
          </div>
          <a class="btn btn-teal btn-sm" href="/" target="_blank" rel="noopener">${ICONS.external} Open Website</a>
        </div>
        <div class="quick-grid">
          <button type="button" class="quick-link" data-go="hero"><div><strong>Hero & Cover</strong><span>Edit main headline, photo, and CTAs</span></div></button>
          <button type="button" class="quick-link" data-go="praises"><div><strong>Praises Carousel</strong><span>Add or reorder reader reviews</span></div></button>
          <button type="button" class="quick-link" data-go="chapters"><div><strong>Table of Contents</strong><span>Add descriptions to Chapters 2–12</span></div></button>
          <button type="button" class="quick-link" data-go="buy"><div><strong>Buying Options</strong><span>Set real Amazon / checkout links</span></div></button>
          <button type="button" class="quick-link" data-go="signup"><div><strong>Free Chapter PDF</strong><span>Upload Chapter 1 for subscribers</span></div></button>
          <button type="button" class="quick-link" data-go="settings"><div><strong>SEO & Legal Pages</strong><span>Edit meta tags, Terms & Privacy</span></div></button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Recent Subscribers</h2>
            <p class="card-desc">Latest signups from the Free Chapter form.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-go="subscribers">View All & Export CSV</button>
        </div>
        ${
          stats.recentSubscribers.length
            ? `<div class="table-wrap"><table class="data-table">
                <thead><tr><th>Email</th><th>Source</th><th>Date (UTC)</th></tr></thead>
                <tbody>
                  ${stats.recentSubscribers
                    .map(
                      (s) =>
                        `<tr><td><strong>${esc(s.email)}</strong></td><td><span class="badge badge-teal">${esc(s.source)}</span></td><td>${esc(s.created_at)}</td></tr>`
                    )
                    .join("")}
                </tbody>
              </table></div>`
            : `<div class="empty-state">No subscribers yet. Signups from the homepage will appear here automatically.</div>`
        }
      </div>
    `;
    root.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => navigate(el.dataset.go));
    });
  }

  async function renderHero(root) {
    const hero = await api("/api/admin/hero");
    root.innerHTML = `
      <form class="card" id="heroForm">
        <div class="card-head">
          <div>
            <h2 class="card-title">Hero Section</h2>
            <p class="card-desc">Full-viewport book cover photo, main headline, intro text, and primary buttons.</p>
          </div>
        </div>
        ${mediaFieldHtml({
          name: "cover_image",
          label: "Cover Image",
          value: hero.cover_image,
          altName: "cover_alt",
          altValue: hero.cover_alt,
          hint: "Recommended: tall book mockup photo (original is 2803×4096).",
        })}
        <div class="field-row">
          <div class="field">
            <label>Cover Focal Point (CSS object-position)</label>
            <input type="text" name="cover_position" value="${esc(hero.cover_position)}" placeholder="50% 63%">
            <div class="field-hint">Format: <code>X% Y%</code> — controls framing on fallback viewports.</div>
          </div>
          <div class="field">
            <label>Scroll Indicator Label</label>
            <input type="text" name="scroll_label" value="${esc(hero.scroll_label)}">
          </div>
        </div>
        <div class="field">
          <label>Main Headline</label>
          <input type="text" name="headline" value="${esc(hero.headline)}" required>
        </div>
        <div class="field">
          <label>Subheading Paragraph</label>
          <textarea name="subheading" required>${esc(hero.subheading)}</textarea>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Primary CTA Label</label>
            <input type="text" name="primary_cta_label" value="${esc(hero.primary_cta_label)}">
          </div>
          <div class="field">
            <label>Primary CTA Link</label>
            <input type="text" name="primary_cta_url" value="${esc(hero.primary_cta_url)}" placeholder="#buy or https://...">
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Secondary CTA Label</label>
            <input type="text" name="secondary_cta_label" value="${esc(hero.secondary_cta_label)}">
          </div>
          <div class="field">
            <label>Secondary CTA Link</label>
            <input type="text" name="secondary_cta_url" value="${esc(hero.secondary_cta_url)}" placeholder="#inside">
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Save Hero Section</button>
        </div>
      </form>
    `;
    bindMediaFields(root);
    root.querySelector("#heroForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      try {
        await api("/api/admin/hero", { method: "PUT", body });
        toast("Hero section saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });
  }

  /* --- Helper for reordering items --- */
  async function moveItem(endpoint, items, index, delta, reload) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const ids = items.map((i) => i.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    try {
      await api(endpoint, { method: "PUT", body: { orderedIds: ids } });
      await reload();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function renderMiniQuotes(root) {
    const items = await api("/api/admin/mini-quotes");
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Mini Quotes (Under Hero)</h2>
            <p class="card-desc">Supports safe inline <code>&lt;em&gt;</code>, <code>&lt;strong&gt;</code>, and <code>&lt;br&gt;</code> tags.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addBtn">${ICONS.plus} Add Quote</button>
        </div>
        <div class="item-list">
          ${
            items.length
              ? items
                  .map(
                    (q, idx) => `
              <div class="item-row${q.is_published ? "" : " unpublished"}">
                <div class="item-thumb">${q.avatar_url ? `<img src="${esc(q.avatar_url)}" alt="">` : "Q"}</div>
                <div class="item-body">
                  <div class="item-title">
                    <span>${esc(q.author_name)}</span>
                    ${q.is_published ? '<span class="badge badge-teal">Published</span>' : '<span class="badge badge-grey">Hidden</span>'}
                  </div>
                  <div class="item-sub">${esc(stripTags(q.quote_html))}</div>
                </div>
                <div class="item-actions">
                  <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""} title="Move up">${ICONS.up}</button>
                  <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""} title="Move down">${ICONS.down}</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-edit="${q.id}">${ICONS.edit} Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del="${q.id}">${ICONS.trash}</button>
                </div>
              </div>`
                  )
                  .join("")
              : `<div class="empty-state">No mini quotes yet. Click "Add Quote" to create one.</div>`
          }
        </div>
      </div>
    `;

    const openForm = (item = null) => {
      openModal({
        title: item ? "Edit Mini Quote" : "Add Mini Quote",
        bodyHtml: `
          <form id="itemForm">
            <div class="field">
              <label>Quote Text (allows &lt;em&gt;, &lt;strong&gt;, &lt;br&gt;)</label>
              <textarea name="quote_html" required>${esc(item?.quote_html || "")}</textarea>
            </div>
            <div class="field-row">
              <div class="field">
                <label>Author Name</label>
                <input type="text" name="author_name" value="${esc(item?.author_name || "")}" required>
              </div>
              <div class="field">
                <label>Credential Font</label>
                <select name="cred_font">
                  <option value="inter" ${item?.cred_font !== "montserrat" ? "selected" : ""}>Inter</option>
                  <option value="montserrat" ${item?.cred_font === "montserrat" ? "selected" : ""}>Montserrat</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label>Author Credential (allows &lt;em&gt;, &lt;br&gt;)</label>
              <input type="text" name="author_cred_html" value="${esc(item?.author_cred_html || "")}">
            </div>
            ${mediaFieldHtml({
              name: "avatar_url",
              label: "Author Photo (64×64 square)",
              value: item?.avatar_url || "",
              altName: "avatar_alt",
              altValue: item?.avatar_alt || "",
            })}
            <label class="checkbox-row">
              <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
              <span>Published on live website</span>
            </label>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="itemForm" class="btn btn-primary">Save Quote</button>
        `,
        onMount: (el, close) => {
          bindMediaFields(el);
          el.querySelector("#itemForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              quote_html: fd.get("quote_html"),
              author_name: fd.get("author_name"),
              author_cred_html: fd.get("author_cred_html"),
              cred_font: fd.get("cred_font"),
              avatar_url: fd.get("avatar_url"),
              avatar_alt: fd.get("avatar_alt"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/mini-quotes/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/mini-quotes", { method: "POST", body });
              toast(item ? "Quote updated!" : "Quote added!");
              close();
              renderMiniQuotes(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addBtn").addEventListener("click", () => openForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/mini-quotes/reorder", items, Number(b.dataset.up), -1, () => renderMiniQuotes(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/mini-quotes/reorder", items, Number(b.dataset.down), 1, () => renderMiniQuotes(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(items.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const ok = await confirmDialog({ title: "Delete Quote", message: "Remove this mini quote permanently?" });
        if (!ok) return;
        await api(`/api/admin/mini-quotes/${b.dataset.del}`, { method: "DELETE" });
        toast("Quote deleted.");
        renderMiniQuotes(root);
      })
    );
  }

  async function renderFeatures(root) {
    const [section, items] = await Promise.all([
      api("/api/admin/features-section"),
      api("/api/admin/features"),
    ]);
    const iconMap = Object.fromEntries(state.meta.featureIcons.map((i) => [i.key, i.svg]));

    root.innerHTML = `
      <form class="card" id="sectionForm">
        <div class="card-head">
          <div><h2 class="card-title">Section Heading</h2></div>
          <button type="submit" class="btn btn-primary btn-sm">Save Heading</button>
        </div>
        <div class="field" style="margin-bottom:0">
          <textarea name="heading" style="min-height:70px">${esc(section.heading)}</textarea>
        </div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Feature / Benefit Cards</h2>
            <p class="card-desc">Displayed in balanced rows of 3 under the heading.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addBtn">${ICONS.plus} Add Feature</button>
        </div>
        <div class="item-list">
          ${
            items
              .map(
                (f, idx) => `
            <div class="item-row${f.is_published ? "" : " unpublished"}">
              <div class="item-thumb">${iconMap[f.icon_key] || ""}</div>
              <div class="item-body">
                <div class="item-title">
                  <span>${esc(f.text)}</span>
                  ${f.is_published ? "" : '<span class="badge badge-grey">Hidden</span>'}
                </div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
                <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${f.id}">${ICONS.edit} Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${f.id}">${ICONS.trash}</button>
              </div>
            </div>`
              )
              .join("")
          }
        </div>
      </div>
    `;

    root.querySelector("#sectionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/features-section", {
          method: "PUT",
          body: { heading: new FormData(e.target).get("heading") },
        });
        toast("Features heading saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    const openForm = (item = null) => {
      let selectedIcon = item?.icon_key || "heart-pulse";
      openModal({
        title: item ? "Edit Feature Card" : "Add Feature Card",
        bodyHtml: `
          <form id="itemForm">
            <div class="field">
              <label>Icon</label>
              <div class="icon-picker" id="iconPicker">
                ${state.meta.featureIcons
                  .map(
                    (ic) => `
                  <button type="button" class="icon-option${ic.key === selectedIcon ? " active" : ""}" data-icon="${esc(ic.key)}">
                    ${ic.svg}
                    <span>${esc(ic.label)}</span>
                  </button>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="field">
              <label>Description Text</label>
              <textarea name="text" required>${esc(item?.text || "")}</textarea>
            </div>
            <label class="checkbox-row">
              <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
              <span>Published on live website</span>
            </label>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="itemForm" class="btn btn-primary">Save Feature</button>
        `,
        onMount: (el, close) => {
          el.querySelectorAll(".icon-option").forEach((btn) => {
            btn.addEventListener("click", () => {
              selectedIcon = btn.dataset.icon;
              el.querySelectorAll(".icon-option").forEach((b) => b.classList.toggle("active", b === btn));
            });
          });
          el.querySelector("#itemForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              icon_key: selectedIcon,
              text: fd.get("text"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/features/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/features", { method: "POST", body });
              toast(item ? "Feature updated!" : "Feature added!");
              close();
              renderFeatures(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addBtn").addEventListener("click", () => openForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/features/reorder", items, Number(b.dataset.up), -1, () => renderFeatures(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/features/reorder", items, Number(b.dataset.down), 1, () => renderFeatures(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(items.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Feature", message: "Delete this feature card?" }))) return;
        await api(`/api/admin/features/${b.dataset.del}`, { method: "DELETE" });
        toast("Feature deleted.");
        renderFeatures(root);
      })
    );
  }

  async function renderPraises(root) {
    const [section, items] = await Promise.all([
      api("/api/admin/praise-section"),
      api("/api/admin/praises"),
    ]);

    root.innerHTML = `
      <form class="card" id="sectionForm">
        <div class="card-head">
          <div><h2 class="card-title">Carousel Heading</h2></div>
          <button type="submit" class="btn btn-primary btn-sm">Save Heading</button>
        </div>
        <div class="field-row">
          <div class="field" style="margin-bottom:0"><label>Section Label</label><input type="text" name="label" value="${esc(section.label)}"></div>
          <div class="field" style="margin-bottom:0"><label>Section Heading</label><input type="text" name="heading" value="${esc(section.heading)}"></div>
        </div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Praise Slides (${items.length})</h2>
            <p class="card-desc">The public carousel automatically switches between all published slides with arrows, dots, and swipe.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addBtn">${ICONS.plus} Add Praise</button>
        </div>
        <div class="item-list">
          ${
            items
              .map(
                (p, idx) => `
            <div class="item-row${p.is_published ? "" : " unpublished"}">
              <div class="item-thumb">${p.photo_url ? `<img src="${esc(p.photo_url)}" alt="">` : "P"}</div>
              <div class="item-body">
                <div class="item-title">
                  <span>${esc(p.author_name)}</span>
                  ${p.is_published ? '<span class="badge badge-teal">Published</span>' : '<span class="badge badge-grey">Hidden</span>'}
                </div>
                <div class="item-sub">${esc(p.quote_text)}</div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
                <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${p.id}">${ICONS.edit} Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${p.id}">${ICONS.trash}</button>
              </div>
            </div>`
              )
              .join("")
          }
        </div>
      </div>
    `;

    root.querySelector("#sectionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/praise-section", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Praise section heading saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    const openForm = (item = null) => {
      openModal({
        title: item ? "Edit Praise Slide" : "Add Praise Slide",
        bodyHtml: `
          <form id="itemForm">
            <div class="field"><label>Quote Text</label><textarea name="quote_text" class="tall" required>${esc(item?.quote_text || "")}</textarea></div>
            <div class="field-row">
              <div class="field"><label>Reviewer Name</label><input type="text" name="author_name" value="${esc(item?.author_name || "")}" required></div>
              <div class="field"><label>Title / Credentials</label><input type="text" name="author_title" value="${esc(item?.author_title || "")}"></div>
            </div>
            ${mediaFieldHtml({
              name: "photo_url",
              label: "Reviewer Photo (square)",
              value: item?.photo_url || "",
              altName: "photo_alt",
              altValue: item?.photo_alt || "",
            })}
            <label class="checkbox-row">
              <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
              <span>Published in carousel</span>
            </label>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="itemForm" class="btn btn-primary">Save Praise</button>
        `,
        onMount: (el, close) => {
          bindMediaFields(el);
          el.querySelector("#itemForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              quote_text: fd.get("quote_text"),
              author_name: fd.get("author_name"),
              author_title: fd.get("author_title"),
              photo_url: fd.get("photo_url"),
              photo_alt: fd.get("photo_alt"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/praises/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/praises", { method: "POST", body });
              toast(item ? "Praise updated!" : "Praise added!");
              close();
              renderPraises(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addBtn").addEventListener("click", () => openForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/praises/reorder", items, Number(b.dataset.up), -1, () => renderPraises(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/praises/reorder", items, Number(b.dataset.down), 1, () => renderPraises(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(items.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Praise", message: "Remove this review from the carousel?" }))) return;
        await api(`/api/admin/praises/${b.dataset.del}`, { method: "DELETE" });
        toast("Praise deleted.");
        renderPraises(root);
      })
    );
  }

  async function renderChapters(root) {
    const [section, items] = await Promise.all([
      api("/api/admin/toc-section"),
      api("/api/admin/chapters"),
    ]);

    root.innerHTML = `
      <form class="card" id="sectionForm">
        <div class="card-head">
          <div><h2 class="card-title">Table of Contents Header & Background</h2></div>
          <button type="submit" class="btn btn-primary btn-sm">Save Header</button>
        </div>
        ${mediaFieldHtml({
          name: "preview_image",
          label: "Background Preview Photo",
          value: section.preview_image,
          altName: "preview_alt",
          altValue: section.preview_alt,
        })}
        <div class="field-row">
          <div class="field" style="margin-bottom:0"><label>Section Label</label><input type="text" name="label" value="${esc(section.label)}"></div>
          <div class="field" style="margin-bottom:0"><label>Section Heading</label><input type="text" name="heading" value="${esc(section.heading)}"></div>
        </div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Chapters (${items.length})</h2>
            <p class="card-desc">Chapters with a description become expandable accordion items; empty ones display cleanly without an expand icon.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addBtn">${ICONS.plus} Add Chapter</button>
        </div>
        <div class="item-list">
          ${items
            .map(
              (c, idx) => `
            <div class="item-row${c.is_published ? "" : " unpublished"}">
              <div class="item-body">
                <div class="item-title">
                  <span class="badge badge-grey">${esc(c.number_label)}</span>
                  <span>${esc(c.title)}</span>
                  ${c.description.trim() ? '<span class="badge badge-teal">Expandable</span>' : ""}
                  ${c.default_open ? '<span class="badge badge-red">Default Open</span>' : ""}
                </div>
                <div class="item-sub">${esc(c.description || "No description yet — click Edit to add one.")}</div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
                <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${c.id}">${ICONS.edit} Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${c.id}">${ICONS.trash}</button>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    bindMediaFields(root);
    root.querySelector("#sectionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/toc-section", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Table of contents header saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    const openForm = (item = null) => {
      openModal({
        title: item ? "Edit Chapter" : "Add Chapter",
        bodyHtml: `
          <form id="itemForm">
            <div class="field-row">
              <div class="field"><label>Number Label</label><input type="text" name="number_label" value="${esc(item?.number_label || `Chapter ${items.length + 1}`)}" required></div>
              <div class="field"><label>Chapter Title</label><input type="text" name="title" value="${esc(item?.title || "")}" required></div>
            </div>
            <div class="field">
              <label>Description (optional)</label>
              <textarea name="description" class="tall" placeholder="Leave blank if this chapter should be a static row.">${esc(item?.description || "")}</textarea>
            </div>
            <div style="display:flex;gap:20px;flex-wrap:wrap">
              <label class="checkbox-row">
                <input type="checkbox" name="default_open" ${item?.default_open ? "checked" : ""}>
                <span>Expanded by default</span>
              </label>
              <label class="checkbox-row">
                <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
                <span>Published</span>
              </label>
            </div>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="itemForm" class="btn btn-primary">Save Chapter</button>
        `,
        onMount: (el, close) => {
          el.querySelector("#itemForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              number_label: fd.get("number_label"),
              title: fd.get("title"),
              description: fd.get("description"),
              default_open: fd.has("default_open"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/chapters/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/chapters", { method: "POST", body });
              toast(item ? "Chapter updated!" : "Chapter added!");
              close();
              renderChapters(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addBtn").addEventListener("click", () => openForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/chapters/reorder", items, Number(b.dataset.up), -1, () => renderChapters(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/chapters/reorder", items, Number(b.dataset.down), 1, () => renderChapters(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(items.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Chapter", message: "Delete this chapter?" }))) return;
        await api(`/api/admin/chapters/${b.dataset.del}`, { method: "DELETE" });
        toast("Chapter deleted.");
        renderChapters(root);
      })
    );
  }

  async function renderBuy(root) {
    const [section, items] = await Promise.all([
      api("/api/admin/buy-section"),
      api("/api/admin/buy-options"),
    ]);

    root.innerHTML = `
      <form class="card" id="sectionForm">
        <div class="card-head">
          <div><h2 class="card-title">Buying Section Header</h2></div>
          <button type="submit" class="btn btn-primary btn-sm">Save Header</button>
        </div>
        <div class="field-row">
          <div class="field"><label>Section Label</label><input type="text" name="label" value="${esc(section.label)}"></div>
          <div class="field"><label>Heading</label><input type="text" name="heading" value="${esc(section.heading)}"></div>
        </div>
        <div class="field" style="margin-bottom:0">
          <label>Supporting Text</label>
          <input type="text" name="support_text" value="${esc(section.support_text)}">
        </div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Book Formats / Buy Cards</h2>
            <p class="card-desc">Enable the overlay toggle to display title, optional price, and Buy Now button on any card (e.g. eBook).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addBtn">${ICONS.plus} Add Format</button>
        </div>
        <div class="item-list">
          ${items
            .map(
              (o, idx) => `
            <div class="item-row${o.is_published ? "" : " unpublished"}">
              <div class="item-thumb">${o.image_url ? `<img src="${esc(o.image_url)}" alt="">` : ""}</div>
              <div class="item-body">
                <div class="item-title">
                  <span>${esc(o.title)}</span>
                  ${o.price ? `<span class="badge badge-teal">${esc(o.price)}</span>` : ""}
                  ${o.show_overlay ? '<span class="badge badge-teal">Overlay On</span>' : '<span class="badge badge-grey">Image Only</span>'}
                </div>
                <div class="item-sub">Link: ${esc(o.button_url || "None")}</div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
                <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${o.id}">${ICONS.edit} Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${o.id}">${ICONS.trash}</button>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    root.querySelector("#sectionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/buy-section", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Buying section saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    const openForm = (item = null) => {
      openModal({
        title: item ? "Edit Format Card" : "Add Format Card",
        bodyHtml: `
          <form id="itemForm">
            <div class="field-row">
              <div class="field"><label>Format Title</label><input type="text" name="title" value="${esc(item?.title || "")}" placeholder="Paperback" required></div>
              <div class="field"><label>Price (optional)</label><input type="text" name="price" value="${esc(item?.price || "")}" placeholder="$19.99"></div>
            </div>
            <div class="field-row">
              <div class="field"><label>Button Label</label><input type="text" name="button_label" value="${esc(item?.button_label || "Buy Now")}"></div>
              <div class="field"><label>Checkout / Retailer URL</label><input type="text" name="button_url" value="${esc(item?.button_url || "")}" placeholder="https://www.amazon.com/..."></div>
            </div>
            <div class="field">
              <label>Card Border Style</label>
              <select name="border_style">
                <option value="red" ${item?.border_style !== "white" ? "selected" : ""}>Deep Red Border</option>
                <option value="white" ${item?.border_style === "white" ? "selected" : ""}>White Border</option>
              </select>
            </div>
            ${mediaFieldHtml({
              name: "image_url",
              label: "Card Image (407×549 portrait ratio)",
              value: item?.image_url || "",
              altName: "image_alt",
              altValue: item?.image_alt || "",
            })}
            <div style="display:flex;gap:20px;flex-wrap:wrap">
              <label class="checkbox-row">
                <input type="checkbox" name="show_overlay" ${item ? (item.show_overlay ? "checked" : "") : "checked"}>
                <span>Show tint overlay, title &amp; button</span>
              </label>
              <label class="checkbox-row">
                <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
                <span>Published</span>
              </label>
            </div>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="itemForm" class="btn btn-primary">Save Format</button>
        `,
        onMount: (el, close) => {
          bindMediaFields(el);
          el.querySelector("#itemForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              title: fd.get("title"),
              price: fd.get("price"),
              button_label: fd.get("button_label"),
              button_url: fd.get("button_url"),
              border_style: fd.get("border_style"),
              image_url: fd.get("image_url"),
              image_alt: fd.get("image_alt"),
              show_overlay: fd.has("show_overlay"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/buy-options/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/buy-options", { method: "POST", body });
              toast(item ? "Format updated!" : "Format added!");
              close();
              renderBuy(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addBtn").addEventListener("click", () => openForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/buy-options/reorder", items, Number(b.dataset.up), -1, () => renderBuy(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/buy-options/reorder", items, Number(b.dataset.down), 1, () => renderBuy(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(items.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Format", message: "Delete this buying option?" }))) return;
        await api(`/api/admin/buy-options/${b.dataset.del}`, { method: "DELETE" });
        toast("Format deleted.");
        renderBuy(root);
      })
    );
  }

  async function renderAbout(root) {
    const [about, socials] = await Promise.all([
      api("/api/admin/about"),
      api("/api/admin/social-links"),
    ]);
    const socialSvgMap = Object.fromEntries(state.meta.socialPlatforms.map((s) => [s.key, s.svg]));

    root.innerHTML = `
      <form class="card" id="aboutForm">
        <div class="card-head">
          <div><h2 class="card-title">About the Author</h2></div>
          <button type="submit" class="btn btn-primary btn-sm">Save Author Bio</button>
        </div>
        <div class="field-row">
          <div class="field"><label>Section Label</label><input type="text" name="label" value="${esc(about.label)}"></div>
          <div class="field"><label>Author Name</label><input type="text" name="name" value="${esc(about.name)}" required></div>
        </div>
        ${mediaFieldHtml({
          name: "photo_url",
          label: "Author Portrait (280×352 portrait)",
          value: about.photo_url,
          altName: "photo_alt",
          altValue: about.photo_alt,
        })}
        <div class="field-row">
          <div class="field"><label>Portrait Focal Point</label><input type="text" name="photo_position" value="${esc(about.photo_position)}" placeholder="50% 38%"></div>
          <div class="field"><label>Connect Heading</label><input type="text" name="connect_heading" value="${esc(about.connect_heading)}"></div>
        </div>
        <div class="field"><label>Lead Line</label><input type="text" name="lead_text" value="${esc(about.lead_text)}"></div>
        <div class="field" style="margin-bottom:0"><label>Biography</label><textarea name="body_text" class="tall">${esc(about.body_text)}</textarea></div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Social Links</h2>
            <p class="card-desc">Icons only appear on the public site once a valid URL is entered (no broken "#" links).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addSocialBtn">${ICONS.plus} Add Social Link</button>
        </div>
        <div class="item-list">
          ${socials
            .map(
              (s, idx) => `
            <div class="item-row${s.is_published ? "" : " unpublished"}">
              <div class="item-thumb">${socialSvgMap[s.platform] || ""}</div>
              <div class="item-body">
                <div class="item-title">
                  <span>${esc(s.label)}</span>
                  ${s.url ? '<span class="badge badge-teal">Live</span>' : '<span class="badge badge-grey">No URL</span>'}
                </div>
                <div class="item-sub">${esc(s.url || "Click Edit to add profile URL")}</div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-secondary btn-icon" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
                <button type="button" class="btn btn-secondary btn-icon" data-down="${idx}" ${idx === socials.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${s.id}">${ICONS.edit} Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${s.id}">${ICONS.trash}</button>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    bindMediaFields(root);
    root.querySelector("#aboutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/about", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Author bio saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    const openSocialForm = (item = null) => {
      openModal({
        title: item ? "Edit Social Link" : "Add Social Link",
        bodyHtml: `
          <form id="socialForm">
            <div class="field">
              <label>Platform</label>
              <select name="platform">
                ${state.meta.socialPlatforms
                  .map(
                    (p) =>
                      `<option value="${esc(p.key)}" ${item?.platform === p.key ? "selected" : ""}>${esc(p.label)}</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div class="field"><label>Accessibility Label</label><input type="text" name="label" value="${esc(item?.label || "")}" placeholder="Nathan Joblin on Instagram"></div>
            <div class="field"><label>Profile URL</label><input type="text" name="url" value="${esc(item?.url || "")}" placeholder="https://instagram.com/..."></div>
            <label class="checkbox-row">
              <input type="checkbox" name="is_published" ${item ? (item.is_published ? "checked" : "") : "checked"}>
              <span>Published</span>
            </label>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="socialForm" class="btn btn-primary">Save Link</button>
        `,
        onMount: (el, close) => {
          el.querySelector("#socialForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const body = {
              platform: fd.get("platform"),
              label: fd.get("label"),
              url: fd.get("url"),
              is_published: fd.has("is_published"),
            };
            try {
              if (item) await api(`/api/admin/social-links/${item.id}`, { method: "PUT", body });
              else await api("/api/admin/social-links", { method: "POST", body });
              toast("Social link saved!");
              close();
              renderAbout(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    };

    root.querySelector("#addSocialBtn").addEventListener("click", () => openSocialForm(null));
    root.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/social-links/reorder", socials, Number(b.dataset.up), -1, () => renderAbout(root)))
    );
    root.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => moveItem("/api/admin/social-links/reorder", socials, Number(b.dataset.down), 1, () => renderAbout(root)))
    );
    root.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openSocialForm(socials.find((x) => x.id === Number(b.dataset.edit))))
    );
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Social Link", message: "Remove this social link?" }))) return;
        await api(`/api/admin/social-links/${b.dataset.del}`, { method: "DELETE" });
        toast("Social link deleted.");
        renderAbout(root);
      })
    );
  }

  async function renderSignupSection(root) {
    const data = await api("/api/admin/signup-section");
    root.innerHTML = `
      <form class="card" id="signupConfigForm">
        <div class="card-head">
          <div>
            <h2 class="card-title">Free Chapter Signup Section</h2>
            <p class="card-desc">Subscribers are saved to the database. Attach a Chapter 1 PDF to show a download link immediately after signup.</p>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Save Changes</button>
        </div>
        ${mediaFieldHtml({
          name: "image_url",
          label: "eReader Mockup Image (281×389 portrait)",
          value: data.image_url,
          altName: "image_alt",
          altValue: data.image_alt,
        })}
        ${mediaFieldHtml({
          name: "chapter_pdf_url",
          label: "Free First Chapter PDF (optional)",
          value: data.chapter_pdf_url,
          filter: "pdf",
          hint: "When set, visitors receive a direct download link right after submitting their email.",
        })}
        <div class="field-row">
          <div class="field"><label>Badge Text</label><input type="text" name="badge_text" value="${esc(data.badge_text)}"></div>
          <div class="field"><label>Email Input Placeholder</label><input type="text" name="email_placeholder" value="${esc(data.email_placeholder)}"></div>
        </div>
        <div class="field">
          <label>Heading (supports &lt;span class="teal"&gt;...&lt;/span&gt;)</label>
          <input type="text" name="heading_html" value="${esc(data.heading_html)}">
        </div>
        <div class="field-row">
          <div class="field"><label>Button Label</label><input type="text" name="button_label" value="${esc(data.button_label)}"></div>
          <div class="field"><label>Terms Prefix</label><input type="text" name="terms_prefix" value="${esc(data.terms_prefix)}"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Terms Link Label</label><input type="text" name="terms_link_label" value="${esc(data.terms_link_label)}"></div>
          <div class="field"><label>Success Message (use {email})</label><input type="text" name="success_message" value="${esc(data.success_message)}"></div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Save Signup Section</button>
        </div>
      </form>
    `;
    bindMediaFields(root);
    root.querySelector("#signupConfigForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/signup-section", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Signup section saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });
  }

  async function renderSubscribers(root, query = "") {
    const res = await api(`/api/admin/subscribers${query ? `?q=${encodeURIComponent(query)}` : ""}`);
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Email Subscribers (${res.total})</h2>
            <p class="card-desc">Every signup from the Free Chapter form is stored here safely.</p>
          </div>
          <a class="btn btn-teal btn-sm" href="/api/admin/subscribers/export.csv">${ICONS.download} Export CSV</a>
        </div>
        <form class="search-bar" id="searchForm">
          <input type="search" name="q" value="${esc(query)}" placeholder="Search by email address...">
          <button type="submit" class="btn btn-secondary btn-sm">Search</button>
          ${query ? `<button type="button" class="btn btn-secondary btn-sm" id="clearSearch">Reset</button>` : ""}
        </form>
        ${
          res.subscribers.length
            ? `<div class="table-wrap"><table class="data-table">
                <thead><tr><th>Email</th><th>Source</th><th>Subscribed (UTC)</th><th style="text-align:right">Action</th></tr></thead>
                <tbody>
                  ${res.subscribers
                    .map(
                      (s) => `
                    <tr>
                      <td><strong>${esc(s.email)}</strong></td>
                      <td><span class="badge badge-teal">${esc(s.source)}</span></td>
                      <td>${esc(s.created_at)}</td>
                      <td style="text-align:right"><button type="button" class="btn btn-danger btn-sm" data-del="${s.id}">Delete</button></td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table></div>`
            : `<div class="empty-state">${query ? "No subscribers match your search." : "No subscribers yet."}</div>`
        }
      </div>
    `;
    root.querySelector("#searchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      renderSubscribers(root, new FormData(e.target).get("q").trim());
    });
    const clearBtn = root.querySelector("#clearSearch");
    if (clearBtn) clearBtn.addEventListener("click", () => renderSubscribers(root, ""));
    root.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete Subscriber", message: "Remove this email address from your list?" }))) return;
        await api(`/api/admin/subscribers/${b.dataset.del}`, { method: "DELETE" });
        toast("Subscriber deleted.");
        renderSubscribers(root, query);
      })
    );
  }

  async function renderMediaLibrary(root) {
    const items = await api("/api/admin/media");
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Media Library (${items.length})</h2>
            <p class="card-desc">Upload JPEG, PNG, WebP, GIF images or Chapter 1 PDFs (max 25 MB).</p>
          </div>
        </div>
        <div class="dropzone" id="mediaDrop">
          <strong>Click or drag &amp; drop files here to upload</strong>
          <span>Images &amp; PDFs are stored in /uploads and immediately ready to use across all sections</span>
          <input type="file" id="mediaFile" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple hidden>
        </div>
        <div class="media-grid">
          ${items
            .map(
              (m) => `
            <div class="media-card">
              <div class="media-preview">
                ${
                  m.mime_type === "application/pdf"
                    ? `<span class="media-pdf-icon">PDF</span>`
                    : `<img src="${esc(m.url)}" alt="${esc(m.alt_text || m.original_name)}" loading="lazy">`
                }
              </div>
              <div class="media-meta">
                <div class="media-name" title="${esc(m.original_name)}">${esc(m.original_name)}</div>
                <div class="media-info">
                  <span>${esc(formatBytes(m.size_bytes))}</span>
                  <span class="badge ${m.source === "asset" ? "badge-grey" : "badge-teal"}">${m.source === "asset" ? "Built-in" : "Upload"}</span>
                </div>
                <div class="media-actions">
                  <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-copy="${esc(m.url)}">Copy URL</button>
                  ${
                    m.source === "upload"
                      ? `<button type="button" class="btn btn-danger btn-sm" data-del="${m.id}" title="Delete">${ICONS.trash}</button>`
                      : ""
                  }
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    const drop = root.querySelector("#mediaDrop");
    const fileInput = root.querySelector("#mediaFile");

    const uploadFiles = async (files) => {
      if (!files || !files.length) return;
      let count = 0;
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        try {
          await api("/api/admin/upload", { method: "POST", body: fd });
          count += 1;
        } catch (err) {
          toast(`${file.name}: ${err.message}`, "error");
        }
      }
      if (count) {
        toast(`Uploaded ${count} file${count === 1 ? "" : "s"}!`);
        renderMediaLibrary(root);
      }
    };

    drop.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => uploadFiles(fileInput.files));
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("dragover");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("dragover"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("dragover");
      uploadFiles(e.dataTransfer.files);
    });

    root.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          toast("URL copied!");
        } catch {
          toast(btn.dataset.copy);
        }
      });
    });

    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Delete File", message: "Delete this uploaded file from disk?" }))) return;
        try {
          await api(`/api/admin/media/${btn.dataset.del}`, { method: "DELETE" });
          toast("File deleted.");
          renderMediaLibrary(root);
        } catch (err) {
          toast(err.message, "error");
        }
      });
    });
  }

  async function renderSettings(root) {
    const s = await api("/api/admin/settings");
    root.innerHTML = `
      <form id="settingsForm">
        <div class="card">
          <div class="card-head">
            <div><h2 class="card-title">SEO & Site Identity</h2></div>
            <button type="submit" class="btn btn-primary btn-sm">Save All Settings</button>
          </div>
          <div class="field"><label>SEO Page Title</label><input type="text" name="seo_title" value="${esc(s.seo_title)}" required></div>
          <div class="field"><label>Meta Description</label><textarea name="seo_description" style="min-height:70px">${esc(s.seo_description)}</textarea></div>
          <div class="field-row">
            <div class="field" style="margin-bottom:0"><label>Book Title / Watermark Text</label><input type="text" name="watermark_text" value="${esc(s.watermark_text)}"></div>
            <div class="field" style="margin-bottom:0"><label>Footer Copyright Line</label><input type="text" name="footer_copyright" value="${esc(s.footer_copyright)}"></div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Terms of Service Page (<a href="/terms" target="_blank" rel="noopener">/terms</a>)</h2>
              <p class="card-desc">Use blank lines for paragraphs and <code>## Heading</code> for section titles.</p>
            </div>
          </div>
          <div class="field"><label>Page Title</label><input type="text" name="terms_title" value="${esc(s.terms_title)}"></div>
          <div class="field" style="margin-bottom:0"><label>Content</label><textarea name="terms_body" class="tall">${esc(s.terms_body)}</textarea></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Privacy Policy Page (<a href="/privacy" target="_blank" rel="noopener">/privacy</a>)</h2>
              <p class="card-desc">Use blank lines for paragraphs and <code>## Heading</code> for section titles.</p>
            </div>
          </div>
          <div class="field"><label>Page Title</label><input type="text" name="privacy_title" value="${esc(s.privacy_title)}"></div>
          <div class="field" style="margin-bottom:0"><label>Content</label><textarea name="privacy_body" class="tall">${esc(s.privacy_body)}</textarea></div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Save All Settings</button>
          </div>
        </div>
      </form>
    `;
    root.querySelector("#settingsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/settings", {
          method: "PUT",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Site settings & legal pages saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    });
  }

  async function renderAccount(root) {
    const users = await api("/api/admin/users");
    root.innerHTML = `
      <form class="card" id="pwForm">
        <div class="card-head">
          <div>
            <h2 class="card-title">Change Password</h2>
            <p class="card-desc">Signed in as <strong>${esc(state.user.email)}</strong>. Changing your password signs out other sessions.</p>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label>Current Password</label><input type="password" name="currentPassword" required autocomplete="current-password"></div>
          <div class="field"><label>New Password (min 8 chars)</label><input type="password" name="newPassword" minlength="8" required autocomplete="new-password"></div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Update Password</button>
        </div>
      </form>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Admin Users (${users.length})</h2>
            <p class="card-desc">Manage who can log in and edit this website.</p>
          </div>
          <button type="button" class="btn btn-teal btn-sm" id="addUserBtn">${ICONS.plus} Add Admin</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Created (UTC)</th><th style="text-align:right">Action</th></tr></thead>
            <tbody>
              ${users
                .map(
                  (u) => `
                <tr>
                  <td><strong>${esc(u.name)}</strong> ${u.id === state.user.id ? '<span class="badge badge-teal">You</span>' : ""}</td>
                  <td>${esc(u.email)}</td>
                  <td>${esc(u.created_at)}</td>
                  <td style="text-align:right">
                    ${
                      u.id === state.user.id
                        ? '<span style="color:var(--muted);font-size:12px">Active</span>'
                        : `<button type="button" class="btn btn-danger btn-sm" data-del="${u.id}">Remove</button>`
                    }
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelector("#pwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/account/password", {
          method: "POST",
          body: Object.fromEntries(new FormData(e.target).entries()),
        });
        toast("Password updated!");
        e.target.reset();
      } catch (err) {
        toast(err.message, "error");
      }
    });

    root.querySelector("#addUserBtn").addEventListener("click", () => {
      openModal({
        title: "Add Admin User",
        size: "modal-sm",
        bodyHtml: `
          <form id="userForm">
            <div class="field"><label>Name</label><input type="text" name="name" required></div>
            <div class="field"><label>Email</label><input type="email" name="email" required></div>
            <div class="field"><label>Password (min 8 chars)</label><input type="password" name="password" minlength="8" required></div>
          </form>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" form="userForm" class="btn btn-primary">Create User</button>
        `,
        onMount: (el, close) => {
          el.querySelector("#userForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
              await api("/api/admin/users", {
                method: "POST",
                body: Object.fromEntries(new FormData(e.target).entries()),
              });
              toast("Admin user created!");
              close();
              renderAccount(root);
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
      });
    });

    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!(await confirmDialog({ title: "Remove Admin", message: "Revoke CMS access for this user?" }))) return;
        try {
          await api(`/api/admin/users/${btn.dataset.del}`, { method: "DELETE" });
          toast("User removed.");
          renderAccount(root);
        } catch (err) {
          toast(err.message, "error");
        }
      });
    });
  }

  /* ==================== Boot ==================== */
  async function boot() {
    try {
      const status = await api("/api/auth/status");
      state.needsSetup = status.needsSetup;
      state.user = status.user;
      if (!state.user) {
        renderAuth();
        return;
      }
      state.meta = await api("/api/admin/meta");
      renderShell();
      navigate("overview");
    } catch (err) {
      app.className = "";
      app.innerHTML = `<div class="auth-screen"><div class="auth-card"><h1>Connection Error</h1><p class="auth-sub">${esc(err.message)}</p></div></div>`;
    }
  }

  boot();
})();
