"use strict";

/* GA4を使うときだけ、測定ID（G-XXXXXXXXXX）を入れてください。
   空欄の間はGoogle Analyticsへデータを送信しません。 */
const GA4_ID = "G-V5V2N22W4P";

if (/^G-[A-Z0-9]+$/i.test(GA4_ID)) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const analytics = document.createElement("script");
  analytics.async = true;
  analytics.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_ID);
  document.head.append(analytics);
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID);
}
function track(event, parameters = {}) {
  if (typeof window.gtag === "function") window.gtag("event", event, parameters);
}

/* STEP1・2・3の組み合わせとカード番号の対応表。
   完成カードは事前に作った9枚。選んだモチーフをヒントにカードを選びます。
   各行の最後の数字を変えると、表示するresultXX.pngを変更できます。
   3ステップの選択順：サンタ帽/トナカイ/プレゼント →
   雪だるま/ツリー/くつした → クッキーマン/リース/ほし。 */
const resultMap = {
  "santa-snowman-cookieman": 3,
  "santa-snowman-wreath": 7,
  "santa-snowman-star": 9,
  "santa-tree-cookieman": 5,
  "santa-tree-wreath": 7,
  "santa-tree-star": 6,
  "santa-stocking-cookieman": 8,
  "santa-stocking-wreath": 8,
  "santa-stocking-star": 8,
  "reindeer-snowman-cookieman": 2,
  "reindeer-snowman-wreath": 2,
  "reindeer-snowman-star": 2,
  "reindeer-tree-cookieman": 3,
  "reindeer-tree-wreath": 2,
  "reindeer-tree-star": 6,
  "reindeer-stocking-cookieman": 3,
  "reindeer-stocking-wreath": 7,
  "reindeer-stocking-star": 2,
  "present-snowman-cookieman": 4,
  "present-snowman-wreath": 7,
  "present-snowman-star": 1,
  "present-tree-cookieman": 4,
  "present-tree-wreath": 7,
  "present-tree-star": 1,
  "present-stocking-cookieman": 3,
  "present-stocking-wreath": 7,
  "present-stocking-star": 1
};

const stepIDs = ["step1", "step2", "step3"];
const resultImg = document.getElementById("result-image");
const download = document.getElementById("download");
let currentCard = null;

// 各ステップのラジオボタンは、同じnameの中で1つだけ選択できます。
// CSSの :checked で選択枠を切り替えます。
const selected = {};
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(section => {
    section.hidden = section.id !== id;
  });
  window.scrollTo(0, 0);
  const heading = document.querySelector("#" + id + " h1, #" + id + " h2");
  if (heading) heading.focus({ preventScroll: true });
}

function resetMaker() {
  stepIDs.forEach(id => {
    delete selected[id];
    document.querySelectorAll('input[name="' + id + '"]').forEach(input => input.checked = false);
    document.querySelector("#" + id + " .next-button").disabled = true;
  });
  currentCard = null;
  resultImg.removeAttribute("src");
  download.removeAttribute("href");
}

document.getElementById("start").addEventListener("click", () => {
  resetMaker();
  track("maker_start");
  showScreen("step1");
});

stepIDs.forEach((id, index) => {
  const section = document.getElementById(id);
  const next = section.querySelector(".next-button");
  section.querySelectorAll("input[type=radio]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      selected[id] = input.value;
      next.disabled = false;
      track("select_item", { step_number: index + 1, item_name: input.value });
    });
  });
  next.addEventListener("click", () => {
    if (!selected[id]) return;
    track("step_complete", { step_number: index + 1, item_name: selected[id] });
    if (next.dataset.next === "result") {
      renderResult();
    } else {
      showScreen(next.dataset.next);
    }
  });
});

function renderResult() {
  const key = stepIDs.map(id => selected[id]).join("-");
  const number = resultMap[key];
  if (!number) return;
  const suffix = String(number).padStart(2, "0");
  currentCard = "result" + suffix;
  const path = "image/" + currentCard + ".png";
  // プレビューはCSSで縮小。保存リンクは元のPNGに直接つなぎます。
  resultImg.src = path;
  download.href = path;
  download.download = "kotsubu-christmas-" + suffix + ".png";
  showScreen("result");
  track("card_complete", {
    card_id: currentCard,
    item_1: selected.step1,
    item_2: selected.step2,
    item_3: selected.step3
  });
}

download.addEventListener("click", event => {
  if (!currentCard) {
    event.preventDefault();
    return;
  }
  // ダウンロードの開始操作を計測。実際の端末保存成功までは判定しません。
  track("card_download", { card_id: currentCard });
});
document.getElementById("restart").addEventListener("click", () => {
  track("maker_restart", { card_id: currentCard || "" });
  resetMaker();
  showScreen("top");
});

// ブラウザが前回のフォーム状態を復元する場合も、最初は未選択にします。
resetMaker();
