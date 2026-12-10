// Portfolio — エンジニア系ポートフォリオの型を参考にした演出
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- ヒーロー背景: 波線の束（数理モチーフの生成アート） ---- */
  var canvas = document.getElementById("waves");
  var toggleBtn = document.getElementById("wave-toggle");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, rafId = null, running = false, startTime = null;
    var mouseX = 0.5;
    var palette = ["45,212,191", "96,165,250", "167,139,250", "125,211,252"];

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      W = rect.width; H = rect.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var lines = 30;
      var phase = t * 0.00045;
      for (var i = 0; i < lines; i++) {
        var ratio = i / (lines - 1);
        var baseY = H * 0.08 + ratio * H * 0.95;
        var amp = 26 + Math.sin(ratio * Math.PI) * 58;
        var freq = 0.0038 + ratio * 0.0016;
        ctx.beginPath();
        for (var x = -20; x <= W + 20; x += 14) {
          var y = baseY
            + (x - W / 2) * 0.16
            + Math.sin(x * freq + phase * 2 + i * 0.32) * amp
            + Math.sin(x * freq * 2.7 - phase * 1.4 + i * 0.12) * amp * 0.32
            + (mouseX - 0.5) * 26 * Math.sin(ratio * Math.PI);
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        var alpha = 0.07 + Math.sin(ratio * Math.PI) * 0.30;
        ctx.strokeStyle = "rgba(" + palette[i % palette.length] + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = i % 6 === 0 ? 1.7 : 1.05;
        ctx.stroke();
      }
    }
    function loop(ts) {
      if (!startTime) startTime = ts;
      draw(ts - startTime);
      rafId = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduceMotion) return;
      running = true;
      startTime = null;
      rafId = requestAnimationFrame(loop);
      if (toggleBtn) {
        toggleBtn.textContent = "背景アニメーションを止める";
        toggleBtn.setAttribute("aria-pressed", "false");
      }
    }
    function stop() {
      running = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      if (toggleBtn) {
        toggleBtn.textContent = "背景アニメーションを動かす";
        toggleBtn.setAttribute("aria-pressed", "true");
      }
    }
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 140);
    });
    canvas.parentElement.addEventListener("pointermove", function (e) {
      mouseX = e.clientX / Math.max(window.innerWidth, 1);
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (running) { stop(); canvas.dataset.resume = "1"; } }
      else if (canvas.dataset.resume === "1") { delete canvas.dataset.resume; start(); }
    });
    if (toggleBtn) {
      if (reduceMotion) {
        toggleBtn.textContent = "背景アニメーション停止中";
        toggleBtn.disabled = true;
      } else {
        toggleBtn.addEventListener("click", function () {
          if (running) stop(); else start();
        });
      }
    }
    resize();
    if (reduceMotion) draw(1200); else start();
  }

  /* ---- ヘッダー: ヒーローを過ぎたら白背景に ---- */
  var header = document.getElementById("site-header");
  var hero = document.getElementById("top");
  function onScroll() {
    if (!header || !hero) return;
    header.classList.toggle("scrolled", window.scrollY > hero.offsetHeight - 90);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---- スクロールで表示 ---- */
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

  /* ---- 作品フィルター ---- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".work-card");
  var shownEl = document.getElementById("works-shown");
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
      if (shownEl) shownEl.textContent = ("0" + shown).slice(-2);
    });
  });

  /* ---- ナビの現在地表示 ---- */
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
    ["works", "profile", "skills", "links"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }
})();
