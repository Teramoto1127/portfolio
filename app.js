// Portfolio — エディトリアル版の小さな演出
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // フッターの年号を現在の年に
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- スクロールで章を表示 ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    reveals.forEach(function (el) { revealObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  // ---- 表紙の数字カウントアップ ----
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }
    var duration = 900;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var figs = document.querySelectorAll(".fig-num[data-count]");
  if ("IntersectionObserver" in window) {
    var figObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); figObs.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    figs.forEach(function (el) { figObs.observe(el); });
  } else {
    figs.forEach(countUp);
  }

  // ---- スキルバーを順番に伸ばす ----
  var fills = document.querySelectorAll(".bar-fill");
  function growBars() {
    fills.forEach(function (fill, i) {
      fill.style.transitionDelay = i * 90 + "ms";
      fill.style.width = fill.getAttribute("data-level") + "%";
    });
  }
  var skillsPanel = document.getElementById("skills");
  if ("IntersectionObserver" in window && skillsPanel) {
    var barObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { growBars(); barObs.disconnect(); }
      });
    }, { threshold: 0.2 });
    barObs.observe(skillsPanel);
  } else {
    growBars();
  }

  // ---- 作品フィルター ----
  var filterBtns = document.querySelectorAll(".filter-btn");
  var entries = document.querySelectorAll(".work-entry");
  var countEl = document.getElementById("works-count");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      var shown = 0;
      entries.forEach(function (entry) {
        var tags = (entry.getAttribute("data-tags") || "").split(" ");
        var hit = f === "all" || tags.indexOf(f) !== -1;
        entry.classList.toggle("hidden", !hit);
        if (hit) {
          shown++;
          entry.style.animation = "none";
          void entry.offsetWidth;
          entry.style.animation = "";
        }
      });
      if (countEl) {
        countEl.textContent = f === "all" ? entries.length + " ENTRIES" : shown + " / " + entries.length + " ENTRIES";
      }
    });
  });
})();
