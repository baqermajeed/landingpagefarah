"use strict";

/* ==========================================================================
   معرض الاعمال
   - يحمّل 10 صور اولا، وكل ضغطة على "عرض المزيد" تضيف 10 اخرى.
   - لاضافة صورة: ضع الملف في assets/images/gallery/ ثم اضف اسمه في القائمة ادناه.
   ========================================================================== */

(function () {
  var BASE = "./assets/images/gallery/";
  var BATCH = 10;
  var DOTS_VISIBLE = 7;
  var DOT_SIZE = 6;
  var DOT_GAP = 5;
  var DOT_ACTIVE_EXTRA = 12;

  var FILES = [
    "IMG_0002.JPG.jpeg",
    "IMG_0015.JPG.jpeg",
    "IMG_0085.JPG.jpeg",
    "IMG_0098.JPG.jpeg",
    "IMG_0107.JPG.jpeg",
    "IMG_0215.JPG.jpeg",
    "IMG_2183.JPG.jpeg",
    "IMG_2622.JPG.jpeg",
    "cxzz.jpeg",
    "xzccxzc.jpeg",
    "xzcxszcx.jpeg",
    "zxc.jpeg",
    "zxczxsc.jpeg",
    "WhatsApp Image 202dsf6-12-12 at 3.33.40 PM.jpeg",
    "WhatsApp Image 202xzc6-12-12 at 3.33.42 PM.jpeg"
  ];

  var track = document.getElementById("gTrack");
  var counter = document.getElementById("gCounter");
  var dotsBox = document.getElementById("gDots");
  var prevBtn = document.getElementById("gPrev");
  var nextBtn = document.getElementById("gNext");
  var fullBtn = document.getElementById("gFull");
  var moreBtn = document.getElementById("gMore");
  var gallery = document.getElementById("gallery");

  if (!track || !FILES.length) {
    if (gallery) gallery.hidden = true;
    return;
  }

  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCounter = document.getElementById("lbCounter");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var lbClose = document.getElementById("lbClose");

  var slides = [];
  var current = 0;
  var lbIndex = 0;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- بناء الشرائح ---------- */

  function addBatch() {
    var start = slides.length;
    var end = Math.min(start + BATCH, FILES.length);

    for (var i = start; i < end; i++) {
      var figure = document.createElement("figure");
      figure.className = "g-slide";

      var img = document.createElement("img");
      img.src = BASE + encodeURIComponent(FILES[i]).replace(/%2F/gi, "/");
      img.alt = "نتيجة علاج - صورة " + (i + 1);
      img.decoding = "async";
      img.loading = i === 0 ? "eager" : "lazy";
      img.draggable = false;
      img.addEventListener("error", onError);

      figure.appendChild(img);
      figure.addEventListener("click", openLightbox);
      track.appendChild(figure);
      slides.push(figure);
      observer.observe(figure);
    }
    return start;
  }

  function onError(event) {
    var slide = event.target.closest(".g-slide");
    if (slide) slide.classList.add("is-broken");
  }

  /* ---------- الشريحة الحالية ---------- */

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          var index = slides.indexOf(entry.target);
          if (index !== -1 && index !== current) {
            current = index;
            update();
          }
        }
      });
    },
    { root: track, threshold: [0.6] }
  );

  function goTo(index, instant) {
    if (index < 0 || index >= slides.length) return;
    var slide = slides[index];
    var t = track.getBoundingClientRect();
    var s = slide.getBoundingClientRect();
    var delta = s.left + s.width / 2 - (t.left + t.width / 2);
    track.scrollBy({ left: delta, behavior: instant || reduceMotion ? "auto" : "smooth" });
    current = index;
    update();
  }

  /* ---------- تحديث الواجهة ---------- */

  function hasMore() {
    return slides.length < FILES.length;
  }

  function update() {
    counter.textContent = current + 1 + " / " + slides.length + (hasMore() ? "+" : "");
    prevBtn.disabled = current <= 0;
    nextBtn.disabled = current >= slides.length - 1;
    moreBtn.hidden = !hasMore();
    renderDots();
  }

  /* شريط النقاط: نافذة ثابتة، والشريط ينزلق ليبقي النقطة النشطة ظاهرة */
  var dotsView = document.createElement("div");
  var dotsTrack = document.createElement("div");
  dotsView.className = "g-dots-view";
  dotsTrack.className = "g-dots-track";
  dotsView.appendChild(dotsTrack);
  dotsBox.appendChild(dotsView);

  function renderDots() {
    var total = slides.length;

    while (dotsTrack.children.length < total) {
      var dot = document.createElement("span");
      dot.className = "g-dot";
      dotsTrack.appendChild(dot);
    }

    for (var i = 0; i < total; i++) {
      var distance = Math.abs(i - current);
      dotsTrack.children[i].className =
        "g-dot" + (distance === 0 ? " is-active" : distance === 2 ? " d2" : distance >= 3 ? " d3" : "");
    }

    /* مقاسات: النقطة 6px، الفراغ 5px، والنقطة النشطة اعرض بـ 12px */
    var pitch = DOT_SIZE + DOT_GAP;
    var trackWidth = total * pitch - DOT_GAP + DOT_ACTIVE_EXTRA;
    var viewWidth = Math.min(trackWidth, DOTS_VISIBLE * pitch - DOT_GAP + DOT_ACTIVE_EXTRA);
    var center = current * pitch + (DOT_SIZE + DOT_ACTIVE_EXTRA) / 2;
    var shift = Math.max(0, Math.min(center - viewWidth / 2, trackWidth - viewWidth));

    dotsView.style.width = viewWidth + "px";
    dotsView.classList.toggle("is-clipped", trackWidth > viewWidth);
    /* الصفحة RTL: بداية الشريط على اليمين، فالازاحة تكون موجبة */
    dotsTrack.style.transform = "translateX(" + shift + "px)";
  }

  /* ---------- التحكم ---------- */

  prevBtn.addEventListener("click", function () {
    goTo(current - 1);
  });
  nextBtn.addEventListener("click", function () {
    goTo(current + 1);
  });
  fullBtn.addEventListener("click", openLightbox);

  track.addEventListener("keydown", function (event) {
    /* الصفحة RTL: السهم الايسر = التالي */
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current + 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current - 1);
    }
  });

  moreBtn.addEventListener("click", function () {
    moreBtn.disabled = true;
    var firstNew = addBatch();
    update();
    moreBtn.disabled = false;
    /* انتقل الى اول صورة جديدة */
    window.requestAnimationFrame(function () {
      goTo(firstNew);
    });
  });

  /* ---------- عرض الصورة بملء الشاشة ---------- */

  function setLightbox(index) {
    lbIndex = Math.max(0, Math.min(index, slides.length - 1));
    var source = slides[lbIndex].querySelector("img");
    lbImg.src = source.src;
    lbImg.alt = source.alt;
    lbCounter.textContent = lbIndex + 1 + " / " + slides.length + (hasMore() ? "+" : "");
    lbPrev.disabled = lbIndex <= 0;
    lbNext.disabled = lbIndex >= slides.length - 1;

    [lbIndex - 1, lbIndex + 1].forEach(function (i) {
      if (slides[i]) new Image().src = slides[i].querySelector("img").src;
    });
  }

  function openLightbox() {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    setLightbox(current);
    document.body.classList.add("lb-open");
    lightbox.showModal();
  }

  function closeLightbox() {
    if (lightbox.open) lightbox.close();
  }

  if (lightbox) {
    lbPrev.addEventListener("click", function () {
      setLightbox(lbIndex - 1);
    });
    lbNext.addEventListener("click", function () {
      setLightbox(lbIndex + 1);
    });
    lbClose.addEventListener("click", closeLightbox);

    /* الضغط على الخلفية يغلق */
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") setLightbox(lbIndex + 1);
      else if (event.key === "ArrowRight") setLightbox(lbIndex - 1);
    });

    /* السحب باللمس */
    var startX = null;
    lbImg.addEventListener(
      "touchstart",
      function (event) {
        startX = event.touches[0].clientX;
      },
      { passive: true }
    );
    lbImg.addEventListener("touchend", function (event) {
      if (startX === null) return;
      var dx = event.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) < 40) return;
      setLightbox(dx < 0 ? lbIndex + 1 : lbIndex - 1);
    });

    lightbox.addEventListener("close", function () {
      document.body.classList.remove("lb-open");
      lbImg.removeAttribute("src");
      goTo(lbIndex, true);
    });
  }

  /* ---------- البداية ---------- */

  addBatch();
  update();
})();
