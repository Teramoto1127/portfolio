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

  /* ---- 作品カバー: データ可視化風ミニグラフ ---- */
  var CHARTS = {
    line:
      '<path d="M18,138 L66,104 L108,118 L150,72 L192,88 L234,44 L276,58 L306,26" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M18,138 L66,104 L108,118 L150,72 L192,88 L234,44 L276,58 L306,26 L306,168 L18,168 Z" fill="rgba(255,255,255,0.16)"/>' +
      '<g fill="#2dd4bf" stroke="#ffffff" stroke-width="2">' +
      '<circle cx="66" cy="104" r="5"/><circle cx="150" cy="72" r="5"/><circle cx="234" cy="44" r="5"/><circle cx="306" cy="26" r="5"/></g>',
    scatter:
      '<line x1="24" y1="140" x2="300" y2="34" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>' +
      '<g fill="rgba(255,255,255,0.92)">' +
      '<circle cx="48" cy="128" r="6"/><circle cx="82" cy="112" r="5"/><circle cx="104" cy="126" r="4.5"/>' +
      '<circle cx="132" cy="94" r="6"/><circle cx="158" cy="104" r="4.5"/><circle cx="182" cy="76" r="6"/>' +
      '<circle cx="208" cy="84" r="4.5"/><circle cx="232" cy="58" r="6"/><circle cx="258" cy="66" r="4.5"/>' +
      '<circle cx="282" cy="40" r="6"/></g>',
    bar:
      '<g fill="rgba(255,255,255,0.88)">' +
      '<rect x="34" y="112" width="30" height="52" rx="4"/><rect x="80" y="92" width="30" height="72" rx="4"/>' +
      '<rect x="126" y="104" width="30" height="60" rx="4"/><rect x="218" y="52" width="30" height="112" rx="4"/>' +
      '<rect x="264" y="34" width="30" height="130" rx="4"/></g>' +
      '<rect x="172" y="70" width="30" height="94" rx="4" fill="#2dd4bf"/>' +
      '<line x1="20" y1="164" x2="308" y2="164" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>',
    target:
      '<g fill="none" stroke="rgba(255,255,255,0.85)">' +
      '<circle cx="212" cy="86" r="68" stroke-width="2.5"/><circle cx="212" cy="86" r="48" stroke-width="2.5"/>' +
      '<circle cx="212" cy="86" r="29" stroke-width="2.5"/><circle cx="212" cy="86" r="12" fill="#fbbf24" stroke="none"/></g>' +
      '<g fill="#ffffff"><circle cx="196" cy="70" r="5"/><circle cx="228" cy="96" r="5"/><circle cx="206" cy="104" r="4"/></g>' +
      '<path d="M36,140 L96,112 L140,124 L178,92" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="3" stroke-linecap="round"/>',
    equalizer:
      '<g fill="rgba(255,255,255,0.9)">' +
      '<rect x="30" y="96" width="16" height="62" rx="8"/><rect x="58" y="66" width="16" height="92" rx="8"/>' +
      '<rect x="114" y="44" width="16" height="114" rx="8"/><rect x="142" y="82" width="16" height="76" rx="8"/>' +
      '<rect x="198" y="58" width="16" height="100" rx="8"/><rect x="226" y="90" width="16" height="68" rx="8"/>' +
      '<rect x="282" y="72" width="16" height="86" rx="8"/></g>' +
      '<rect x="86" y="104" width="16" height="54" rx="8" fill="#2dd4bf"/>' +
      '<rect x="170" y="30" width="16" height="128" rx="8" fill="#fbbf24"/>' +
      '<rect x="254" y="110" width="16" height="48" rx="8" fill="#2dd4bf"/>',
    network:
      '<g stroke="rgba(255,255,255,0.65)" stroke-width="2">' +
      '<line x1="70" y1="118" x2="138" y2="64"/><line x1="138" y1="64" x2="216" y2="92"/>' +
      '<line x1="216" y1="92" x2="272" y2="44"/><line x1="138" y1="64" x2="176" y2="132"/>' +
      '<line x1="70" y1="118" x2="176" y2="132"/><line x1="216" y1="92" x2="176" y2="132"/>' +
      '<line x1="216" y1="92" x2="286" y2="128"/><line x1="176" y1="132" x2="286" y2="128"/></g>' +
      '<g fill="#ffffff"><circle cx="70" cy="118" r="8"/><circle cx="272" cy="44" r="7"/><circle cx="286" cy="128" r="7"/></g>' +
      '<circle cx="138" cy="64" r="11" fill="#2dd4bf" stroke="#ffffff" stroke-width="2.5"/>' +
      '<circle cx="216" cy="92" r="9" fill="#fbbf24" stroke="#ffffff" stroke-width="2.5"/>' +
      '<circle cx="176" cy="132" r="8" fill="#ffffff"/>',
    donut:
      '<circle cx="222" cy="88" r="58" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="26"/>' +
      '<circle cx="222" cy="88" r="58" fill="none" stroke="#fbbf24" stroke-width="26" stroke-dasharray="228 137" transform="rotate(-90 222 88)"/>' +
      '<circle cx="222" cy="88" r="58" fill="none" stroke="#2dd4bf" stroke-width="26" stroke-dasharray="86 279" stroke-dashoffset="-228" transform="rotate(-90 222 88)"/>' +
      '<text x="222" y="97" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="21" font-weight="700" fill="#ffffff">1.618</text>' +
      '<path d="M24,132 Q62,84 100,116 T168,72" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="3" stroke-linecap="round"/>'
  };
  document.querySelectorAll(".work-cover[data-chart]").forEach(function (cover) {
    var inner = CHARTS[cover.getAttribute("data-chart")];
    if (!inner) return;
    cover.insertAdjacentHTML("afterbegin",
      '<svg class="cover-chart" viewBox="0 0 320 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + inner + "</svg>");
  });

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
