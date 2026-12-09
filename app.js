// ポートフォリオサイトの小さな演出用スクリプト
// - セクションのスクロール表示アニメーション
// - スキルバーのアニメーション
// - フッターの年号を現在の年に合わせる

document.getElementById("year").textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const barObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      const fill = entry.target;
      fill.style.width = fill.dataset.level + "%";
      barObserver.unobserve(fill);
    }
  }
}, { threshold: 0.4 });
document.querySelectorAll(".bar-fill").forEach((el) => barObserver.observe(el));
