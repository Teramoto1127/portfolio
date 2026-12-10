// Portfolio Dashboard — インタラクション
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // フッターの年号を現在の年に
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- テーマ切替（ダーク / ライト） ----
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  function applyTheme(name) {
    root.setAttribute("data-theme", name);
    if (themeBtn) themeBtn.textContent = "THEME: " + name.toUpperCase();
  }
  var saved = null;
  try { saved = localStorage.getItem("portfolio-theme"); } catch (e) { saved = null; }
  applyTheme(saved === "light" ? "light" : "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("portfolio-theme", next); } catch (e) { /* 保存できなくても切替は有効 */ }
    });
  }

  // ---- スクロールでパネルを順番に表示 ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      revealObs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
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

  // ---- KPIカウントアップ ----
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
  var kpis = document.querySelectorAll(".kpi-value[data-count]");
  if ("IntersectionObserver" in window) {
    var kpiObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); kpiObs.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    kpis.forEach(function (el) { kpiObs.observe(el); });
  } else {
    kpis.forEach(countUp);
  }

  // ---- 作品フィルター ----
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".work-card");
  var countEl = document.getElementById("works-count");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      var shown = 0;
      cards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(" ");
        var hit = f === "all" || tags.indexOf(f) !== -1;
        card.classList.toggle("hidden", !hit);
        if (hit) {
          shown++;
          // 表示し直すたびに軽くフェードインさせる
          card.style.animation = "none";
          void card.offsetWidth;
          card.style.animation = "";
        }
      });
      if (countEl) {
        countEl.textContent = f === "all" ? cards.length + " rows" : shown + " rows / " + cards.length;
      }
    });
  });
})();
