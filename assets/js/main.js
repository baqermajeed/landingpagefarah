"use strict";

(function () {
  /* ---------- موشن: دخول الصفحة + ظهور عند التمرير ---------- */
  var page = document.querySelector(".page");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function enableMotion() {
    if (!page) return;

    requestAnimationFrame(function () {
      page.classList.add("is-ready");
    });

    if (reduceMotion) {
      document.querySelectorAll(".reveal, .reveal-child").forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var revealTargets = document.querySelectorAll(
      ".contact, .services, .promo, .gallery, .location, .social"
    );

    revealTargets.forEach(function (section) {
      section.classList.add("reveal");
    });

    document.querySelectorAll(".services .service").forEach(function (item, index) {
      item.classList.add("reveal-child");
      item.style.setProperty("--reveal-delay", index * 55 + "ms");
    });

    document.querySelectorAll(".actions .action").forEach(function (item, index) {
      item.classList.add("reveal-child");
      item.style.setProperty("--reveal-delay", 80 + index * 70 + "ms");
    });

    document.querySelectorAll(".social-links a").forEach(function (item, index) {
      item.classList.add("reveal-child");
      item.style.setProperty("--reveal-delay", 60 + index * 70 + "ms");
    });

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );

    document.querySelectorAll(".reveal").forEach(function (el) {
      observer.observe(el);
    });
  }

  enableMotion();

  /* ---------- نسخ الرقم ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    if (message) toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 1400);
  }

  function fallbackCopy(text) {
    var input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(input);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy") || "";

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () {
            showToast("تم نسخ الرقم");
          },
          function () {
            showToast(fallbackCopy(text) ? "تم نسخ الرقم" : "تعذر النسخ");
          }
        );
        return;
      }
      showToast(fallbackCopy(text) ? "تم نسخ الرقم" : "تعذر النسخ");
    });
  });

  /* ---------- الخريطة: تتفعل باللمس وتتعطل بالضغط خارجها ---------- */
  var map = document.getElementById("map");
  if (map) {
    map.addEventListener("click", function () {
      map.classList.add("is-active");
    });
    document.addEventListener("click", function (event) {
      if (!map.contains(event.target)) map.classList.remove("is-active");
    });
    window.addEventListener(
      "scroll",
      function () {
        map.classList.remove("is-active");
      },
      { passive: true }
    );
  }

  /* ---------- قائمة الخدمات ---------- */
  document.querySelectorAll(".service-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".service");
      if (!item) return;
      var open = item.classList.toggle("is-open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
})();
