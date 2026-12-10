// Portfolio — イエロー×黒×白ギャラリー風デザインの演出
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // フッターの年号を現在の年に
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- ヒーロータイトルを1文字ずつ浮かせる ----
  var titleText = document.querySelector(".hero-title-text");
  if (titleText && !reduceMotion) {
    var text = titleText.textContent;
    titleText.textContent = "";
    text.split("").forEach(function (ch, i) {
      var span = document.createElement("span");
      span.className = "letter" + (ch === " " ? " space" : "");
      span.style.setProperty("--i", i);
      span.textContent = ch === " " ? "\u00A0" : ch;
      titleText.appendChild(span);
    });
  }

  // ---- スクロールでヘッダーに背景を付ける ----
  var header = document.getElementById("site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- スクロールでカードを表示 ----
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
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 60 + "ms";
      revealObs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  // ---- 数字のカウントアップ ----
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 900, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var stats = document.querySelectorAll(".stat-num[data-count]");
  if ("IntersectionObserver" in window) {
    var statObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); statObs.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    stats.forEach(function (el) { statObs.observe(el); });
  } else {
    stats.forEach(countUp);
  }

  // ---- スキルバーを順番に伸ばす ----
  var fills = document.querySelectorAll(".bar-fill");
  function growBars() {
    fills.forEach(function (fill, i) {
      fill.style.transitionDelay = i * 90 + "ms";
      fill.style.width = fill.getAttribute("data-level") + "%";
    });
  }
  var skillsCard = document.getElementById("skills");
  if ("IntersectionObserver" in window && skillsCard) {
    var barObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { growBars(); barObs.disconnect(); }
    }, { threshold: 0.2 });
    barObs.observe(skillsCard);
  } else {
    growBars();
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
          card.classList.add("visible");
          card.style.animation = "none";
          void card.offsetWidth;
          card.style.animation = "";
        }
      });
      if (countEl) {
        countEl.textContent = f === "all" ? cards.length + " ENTRIES" : shown + " / " + cards.length + " ENTRIES";
      }
    });
  });

  // ---- ナビの現在地表示 ----
  var navLinks = document.querySelectorAll(".site-nav a");
  var linkById = {};
  navLinks.forEach(function (a) { linkById[(a.getAttribute("href") || "").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("active"); });
        if (linkById[entry.target.id]) linkById[entry.target.id].classList.add("active");
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    ["about", "goal", "skills", "works", "life", "links"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }
})();
