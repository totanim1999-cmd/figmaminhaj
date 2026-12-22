(function () {
  "use strict";

  /* Chapter accordion (only chapters with descriptions are interactive buttons) */
  var chapters = document.querySelectorAll(".chapter");
  chapters.forEach(function (chapter) {
    var head = chapter.querySelector("button.chapter-head");
    if (!head) return;
    head.addEventListener("click", function () {
      var isOpen = chapter.classList.toggle("open");
      head.setAttribute("aria-expanded", String(isOpen));
    });
  });

  /* Praise carousel: reads CMS-rendered JSON slides from #praiseData */
  var dataEl = document.getElementById("praiseData");
  var card = document.getElementById("praiseCard");
  var nextBtn = document.getElementById("praiseArrow");
  var prevBtn = document.getElementById("praisePrev");
  var dots = document.querySelectorAll("#praiseDots .dot");

  if (dataEl && card && dots.length > 1) {
    var slides = [];
    try {
      slides = JSON.parse(dataEl.textContent || "[]");
    } catch (_e) {
      slides = [];
    }

    var textEl = document.getElementById("praiseText");
    var nameEl = document.getElementById("praiseName");
    var titleEl = document.getElementById("praiseTitle");
    var photoEl = document.getElementById("praisePhoto");
    var photoWrap = document.getElementById("praisePhotoWrap");
    var active = 0;

    function showSlide(index) {
      if (!slides.length) return;
      var target = ((index % slides.length) + slides.length) % slides.length;
      if (target === active) return;
      var slide = slides[target];

      if (dots[active]) {
        dots[active].classList.remove("active");
        dots[active].setAttribute("aria-selected", "false");
      }
      active = target;
      if (dots[active]) {
        dots[active].classList.add("active");
        dots[active].setAttribute("aria-selected", "true");
      }

      card.classList.add("is-switching");
      setTimeout(function () {
        if (textEl) textEl.textContent = slide.quote || "";
        if (nameEl) nameEl.textContent = slide.name || "";
        if (titleEl) titleEl.textContent = slide.title || "";
        if (photoWrap && photoEl) {
          if (slide.photo) {
            photoEl.src = slide.photo;
            photoEl.alt = slide.alt || slide.name || "";
            photoWrap.style.display = "";
          } else {
            photoWrap.style.display = "none";
          }
        }
        card.classList.remove("is-switching");
      }, 150);
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () { showSlide(active + 1); });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", function () { showSlide(active - 1); });
    }
    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () { showSlide(idx); });
    });

    // Basic touch swipe support on the praise card
    var touchStartX = null;
    card.addEventListener("touchstart", function (e) {
      touchStartX = e.touches && e.touches[0] ? e.touches[0].clientX : null;
    }, { passive: true });
    card.addEventListener("touchend", function (e) {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 48) {
        showSlide(dx < 0 ? active + 1 : active - 1);
      }
    }, { passive: true });
  }

  /* Sign-up form backed by POST /api/signup */
  var form = document.getElementById("signupForm");
  var email = document.getElementById("email");
  var msg = document.getElementById("formMsg");
  if (form && email && msg) {
    var submitBtn = form.querySelector("button[type=submit]");
    var btnLabel = submitBtn && submitBtn.querySelector(".btn-label");
    var originalBtnText = btnLabel ? btnLabel.textContent : "Sign Up";

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = email.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      msg.classList.add("show");
      msg.textContent = "";

      if (!valid) {
        msg.classList.remove("success");
        msg.classList.add("error");
        msg.textContent = "Please enter a valid email address.";
        email.focus();
        return;
      }

      var endpoint = form.getAttribute("data-endpoint") || "/api/signup";
      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "Sending...";

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (!result.ok || !result.data.ok) {
            throw new Error(result.data.error || "Could not complete signup. Please try again.");
          }
          msg.classList.remove("error");
          msg.classList.add("success");
          msg.textContent = result.data.message || "Thank you for signing up!";
          if (result.data.pdfUrl) {
            var space = document.createTextNode(" ");
            var link = document.createElement("a");
            link.href = result.data.pdfUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Download Chapter 1 (PDF)";
            msg.appendChild(space);
            msg.appendChild(link);
          }
          if (btnLabel) btnLabel.textContent = "Signed Up";
        })
        .catch(function (err) {
          msg.classList.remove("success");
          msg.classList.add("error");
          msg.textContent = err.message || "Something went wrong. Please try again.";
          if (btnLabel) btnLabel.textContent = originalBtnText;
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });

    email.addEventListener("input", function () {
      msg.classList.remove("show");
      msg.textContent = "";
      if (btnLabel) btnLabel.textContent = originalBtnText;
    });
  }
})();
