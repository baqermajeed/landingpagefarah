"use strict";

(function () {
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
