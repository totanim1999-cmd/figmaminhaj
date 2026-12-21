/* Motion effects: the hero zoom-in, scroll parallax and one-after-another
   reveals.  index.html adds .fx to <html> only when the visitor allows
   motion.  This file adds classes and publishes scroll progress as CSS
   custom properties; how far things move is set in styles.css. */
(function () {
  "use strict";

  var root = document.documentElement;
  if (!root.classList.contains("fx")) return;

  function disable() { root.classList.remove("fx"); }

  try {
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener("change", function (event) {
        if (event.matches) disable();
      });
    }

    heroIntro();
    reveals();
    parallax();
  } catch (error) {
    disable(); // never leave content hidden
    throw error;
  }

  /* Zoom the cover photo in once it has loaded (3s at the latest). */
  function heroIntro() {
    var cover = document.querySelector(".hero-cover");
    var photo = cover && cover.querySelector("img");
    if (!photo) return;
    var start = function () { cover.classList.add("is-ready"); };
    (photo.decode ? photo.decode() : Promise.resolve()).then(start, start);
    setTimeout(start, 3000);
  }

  /* [data-reveal] items appear one after another as they scroll into view. */
  function reveals() {
    var GAP = 120;       // ms between two items
    var MAX_WAIT = 1500; // never keep an item on screen waiting longer
    var nextAt = 0;

    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    items.forEach(function (item) {
      if (item.getAttribute("data-reveal") === "words") splitWords(item);
    });

    var observer = new IntersectionObserver(function (entries) {
      entries
        .filter(function (entry) { return entry.isIntersecting; })
        .map(function (entry) { return entry.target; })
        .sort(function (a, b) {
          return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        })
        .forEach(reveal);
    }, { rootMargin: "0px 0px -8% 0px" });

    items.forEach(function (item) { observer.observe(item); });

    function reveal(item) {
      var now = performance.now();
      var wait = Math.min(Math.max(nextAt - now, 0), MAX_WAIT);
      var words = item.getAttribute("data-reveal") === "words"
        ? item.querySelectorAll(".word").length : 0;
      item.style.setProperty("--delay", Math.round(wait) + "ms");
      item.classList.add("is-revealed");
      observer.unobserve(item);
      // after a heading, let most of its words arrive first
      nextAt = now + wait + GAP + Math.min(words * 60, 500);
    }
  }

  /* Wrap each word of a heading in a span so words arrive one by one.
     Hyphenated words are split after the hyphen, so lines still break
     where they did before. */
  function splitWords(heading) {
    var label = heading.textContent.replace(/\s+/g, " ").trim();
    var count = 0;

    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === Node.ELEMENT_NODE) return walk(child);
        if (child.nodeType !== Node.TEXT_NODE) return;
        var parts = document.createDocumentFragment();
        child.textContent.split(/([ \t\r\n]+)/).forEach(function (chunk) {
          if (!chunk) return;
          if (/^[ \t\r\n]+$/.test(chunk)) {
            parts.appendChild(document.createTextNode(chunk));
            return;
          }
          (chunk.match(/[^-]*-|[^-]+/g) || [chunk]).forEach(function (word) {
            var span = document.createElement("span");
            span.className = "word";
            span.setAttribute("aria-hidden", "true");
            span.style.setProperty("--i", count++);
            span.textContent = word;
            parts.appendChild(span);
          });
        });
        node.replaceChild(parts, child);
      });
    })(heading);

    // screen readers get the sentence, not a list of words
    heading.setAttribute("aria-label", label);
    heading.style.setProperty("--step", Math.min(70, Math.round(900 / count)) + "ms");
  }

  /* [data-scroll] elements get their scroll progress:
       hero: --hero-p  0 → 1  while the cover scrolls away
       pin:  --pin-p   0 → 1  while the contents card scrolls over the photo
       view: --view-p  1 → -1 as the element travels from below to above */
  function parallax() {
    var targets = Array.prototype.map.call(document.querySelectorAll("[data-scroll]"), function (el) {
      return { el: el, type: el.getAttribute("data-scroll"), value: null };
    });
    var queued = false;

    function clamp(value, min, max) { return Math.min(Math.max(value, min), max); }

    function progress(type, box, screen) {
      if (type === "hero") return clamp(-box.top / box.height, 0, 1);
      if (type === "pin") return clamp(-box.top / (screen * 1.2), 0, 1);
      return clamp((box.top + box.height / 2 - screen / 2) / ((screen + box.height) / 2), -1, 1);
    }

    function update() {
      queued = false;
      var screen = window.innerHeight;
      // read every position first, then write
      var values = targets.map(function (t) {
        return progress(t.type, t.el.getBoundingClientRect(), screen).toFixed(4);
      });
      targets.forEach(function (t, i) {
        if (values[i] === t.value) return;
        t.value = values[i];
        t.el.style.setProperty("--" + t.type + "-p", t.value);
      });
    }

    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    update();
  }
})();
