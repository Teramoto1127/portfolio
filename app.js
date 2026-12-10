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
    var radar = document.querySelector(".radar-data");
    if (radar) radar.classList.add("on");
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

  // ---- ローディング演出 ----
  var splash = document.getElementById("splash");
  function hideSplash() {
    if (!splash || splash.classList.contains("hide")) return;
    splash.classList.add("hide");
    setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 550);
  }
  if (reduceMotion) {
    hideSplash();
  } else {
    window.addEventListener("load", function () { setTimeout(hideSplash, 400); });
    setTimeout(hideSplash, 2000); // 保険：loadが遅れても必ず消す
  }

  // ---- スクロールスパイ ----
  var navLinks = document.querySelectorAll(".side-nav a");
  var linkById = {};
  navLinks.forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) === "#") linkById[href.slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove("active"); });
          var link = linkById[entry.target.id];
          if (link) link.classList.add("active");
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    ["top", "about", "goal", "skills", "works", "life", "links"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spyObs.observe(el);
    });
  }

  // ---- コマンドパレット（Ctrl K） ----
  var palette = document.getElementById("palette");
  var pInput = document.getElementById("palette-input");
  var pList = document.getElementById("palette-list");
  var pOpenBtn = document.getElementById("palette-open");
  var items = [];
  navLinks.forEach(function (a) {
    var id = (a.getAttribute("href") || "").slice(1);
    var el = document.getElementById(id);
    if (el) items.push({ kind: "SECTION", label: a.textContent.replace(/^[0-9]+\s*/, ""), el: el });
  });
  cards.forEach(function (card) {
    var h = card.querySelector("h3");
    if (h) items.push({ kind: "WORK", label: h.textContent, el: card });
  });
  var selIndex = 0;
  var current = [];

  function renderPalette() {
    var q = (pInput.value || "").toLowerCase();
    current = items.filter(function (it) { return it.label.toLowerCase().indexOf(q) !== -1; }).slice(0, 9);
    if (selIndex >= current.length) selIndex = Math.max(current.length - 1, 0);
    pList.innerHTML = "";
    if (!current.length) {
      var li = document.createElement("li");
      li.className = "empty";
      li.textContent = "no results";
      pList.appendChild(li);
      return;
    }
    current.forEach(function (it, i) {
      var li = document.createElement("li");
      if (i === selIndex) li.className = "sel";
      var kind = document.createElement("span");
      kind.className = "p-kind";
      kind.textContent = it.kind;
      li.appendChild(kind);
      li.appendChild(document.createTextNode(it.label));
      li.addEventListener("click", function () { goItem(it); });
      pList.appendChild(li);
    });
  }
  function openPalette() {
    palette.hidden = false;
    pInput.value = "";
    selIndex = 0;
    renderPalette();
    pInput.focus();
  }
  function closePalette() { palette.hidden = true; }
  function goItem(it) {
    closePalette();
    if (it.kind === "WORK" && it.el.classList.contains("hidden")) {
      var allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.click();
    }
    it.el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }
  if (pOpenBtn) pOpenBtn.addEventListener("click", openPalette);
  if (pInput) pInput.addEventListener("input", function () { selIndex = 0; renderPalette(); });
  if (palette) palette.addEventListener("click", function (e) { if (e.target === palette) closePalette(); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (palette.hidden) openPalette(); else closePalette();
      return;
    }
    if (palette.hidden) return;
    if (e.key === "Escape") closePalette();
    else if (e.key === "ArrowDown") { e.preventDefault(); selIndex = Math.min(selIndex + 1, current.length - 1); renderPalette(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selIndex = Math.max(selIndex - 1, 0); renderPalette(); }
    else if (e.key === "Enter" && current[selIndex]) goItem(current[selIndex]);
  });
})();
