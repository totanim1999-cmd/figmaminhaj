(function () {
  "use strict";

  /* Chapter accordion (Chapter 1 starts expanded, as in the design) */
  var chapters = document.querySelectorAll(".chapter");
  chapters.forEach(function (chapter) {
    var head = chapter.querySelector(".chapter-head");
    if (!head) return;
    head.addEventListener("click", function () {
      var isOpen = chapter.classList.toggle("open");
      head.setAttribute("aria-expanded", String(isOpen));
    });
  });

  /* Praise carousel indicator: the single praise card in the design,
     with the next-arrow cycling the active dot. */
  var arrow = document.getElementById("praiseArrow");
  var dots = document.querySelectorAll("#praiseDots .dot");
  if (arrow && dots.length) {
    var active = 0;
    arrow.addEventListener("click", function () {
      dots[active].classList.remove("active");
      active = (active + 1) % dots.length;
      dots[active].classList.add("active");
    });
  }

  /* Sign-up form */
  var form = document.getElementById("signupForm");
  var email = document.getElementById("email");
  var msg = document.getElementById("formMsg");
  if (form && email && msg) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = email.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      msg.classList.add("show");
      if (valid) {
        msg.classList.remove("error");
        msg.classList.add("success");
        msg.textContent = "Thank you! The first chapter of Trapped! is on its way to " + value + ".";
        form.querySelector("button[type=submit]").firstChild.textContent = "Signed Up ";
      } else {
        msg.classList.remove("success");
        msg.classList.add("error");
        msg.textContent = "Please enter a valid email address.";
        email.focus();
      }
    });
    email.addEventListener("input", function () {
      msg.classList.remove("show");
      msg.textContent = "";
    });
  }
})();
