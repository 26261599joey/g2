/* 第二組兩腳詩集：所有互動共用，同時支援 file:// 與靜態網站。 */
"use strict";
const $ = (id) => document.getElementById(id);
function loadList(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v)
      ? v.filter((x) => x && typeof x.name === "string" && typeof x.text === "string")
      : [];
  } catch {
    return [];
  }
}
function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
function number(input) {
  const n = Number(input.value);
  return Math.max(
    Number(input.min) || 0,
    Math.min(Number(input.max) || Infinity, Number.isFinite(n) ? n : 0),
  );
}
document.querySelectorAll(".route-stop").forEach((btn) =>
  btn.addEventListener("click", () => {
    const detail = $(btn.getAttribute("aria-controls"));
    if (!detail) return;
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    detail.hidden = open;
  }),
);
if ($("walk-form")) {
  const km = $("walk-km"),
    times = $("walk-times");
  function updateWalk() {
    const d = number(km),
      t = Math.floor(number(times)),
      mins = Math.round(d * 15),
      weekly = Math.round(d * 15 * t);
    $("out-steps").textContent = Math.round(d * 1300).toLocaleString("zh-TW");
    $("out-mins").textContent = mins;
    $("out-week").textContent = weekly;
    $("meter-bar").style.width = Math.min(100, (weekly / 150) * 100) + "%";
    $("walk-msg").textContent =
      "示範每週合計 " + weekly + " 分鐘；實際時間依步伐、休息與路況而異。";
  }
  $("walk-form").addEventListener("submit", (e) => e.preventDefault());
  [km, times].forEach((el) => el.addEventListener("input", updateWalk));
  updateWalk();
}
const bike = document.querySelector(".bike-wrap");
if (bike) {
  const btns = [...bike.querySelectorAll(".part-btn")],
    spots = [...bike.querySelectorAll(".hotspot")];
  let bell;
  async function playBell() {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) throw Error();
      bell = bell || new A();
      await bell.resume();
      const now = bell.currentTime;
      [1180, 1520, 2260].forEach((f, i) => {
        const o = bell.createOscillator(),
          g = bell.createGain();
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.995, now + 0.7);
        g.gain.setValueAtTime(i === 0 ? 0.16 : 0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        o.connect(g);
        g.connect(bell.destination);
        o.start(now);
        o.stop(now + 0.82);
      });
      $("bell-sound-msg").textContent = "叮鈴！";
    } catch {
      $("bell-sound-msg").textContent = "此瀏覽器無法播放鈴聲。";
    }
  }
  function showPart(id) {
    const src = $("part-" + id);
    if (!src) return;
    $("part-title").textContent = src.dataset.name;
    $("part-old").textContent = src.dataset.old;
    $("part-now").textContent = src.dataset.now;
    $("bell-sound-btn").hidden = id !== "bell";
    $("bell-sound-msg").textContent = "";
    btns.concat(spots).forEach((b) => {
      const selected = b.dataset.part === id;
      b.setAttribute("aria-pressed", String(selected));
      b.classList.toggle("is-active", selected);
    });
  }
  btns.forEach((b) => b.addEventListener("click", () => showPart(b.dataset.part)));
  spots.forEach((h) => {
    const action = () => {
      showPart(h.dataset.part);
      if (h.dataset.part === "bell") playBell();
    };
    h.addEventListener("click", action);
    h.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        action();
      }
    });
  });
  $("bell-sound-btn").addEventListener("click", playBell);
  if (btns.length) showPart(btns[0].dataset.part);
}
if ($("memory-form")) {
  const key = "g2-memories",
    items = loadList(key),
    samples = [
      {
        name: "模擬留言・非真實訪談",
        text: "外公的黑色鐵馬後座有一塊鐵板，小時候我就坐在上面去市場。",
      },
      { name: "模擬留言・非真實訪談", text: "第一次學騎車，是爸爸在後面扶著，放手了我都不知道。" },
    ];
  function render() {
    const wall = $("memory-wall");
    wall.replaceChildren();
    items.concat(samples).forEach((m) => {
      const li = document.createElement("li"),
        b = document.createElement("b");
      li.className = "memory";
      b.textContent = m.name;
      li.append(b, document.createTextNode(m.text));
      wall.append(li);
    });
  }
  $("memory-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("memory-text").value.trim(),
      name = $("memory-name").value.trim() || "一位朋友";
    if (!text) {
      $("memory-msg").textContent = "請先寫下一句您的鐵馬記憶喔！";
      $("memory-text").focus();
      return;
    }
    items.unshift({ name: name.slice(0, 20), text: text.slice(0, 120) });
    const ok = saveList(key, items.slice(0, 200));
    render();
    e.target.reset();
    $("memory-msg").textContent = ok
      ? "謝謝您的分享！已儲存於此瀏覽器。"
      : "謝謝您的分享！本次只顯示於畫面，無法永久儲存。";
  });
  render();
}
const PALETTE = ["#2f5d3a", "#7a5a3a", "#3d6f8f", "#9a3f26"];
function footSVG(color) {
  color = PALETTE.includes(color) ? color : PALETTE[0];
  return (
    '<svg viewBox="0 0 40 60" aria-hidden="true"><ellipse cx="20" cy="38" rx="11" ry="17" fill="' +
    color +
    '"/><circle cx="9" cy="14" r="4" fill="' +
    color +
    '"/><circle cx="17" cy="9" r="4.5" fill="' +
    color +
    '"/><circle cx="26" cy="9" r="4" fill="' +
    color +
    '"/><circle cx="33" cy="14" r="3.5" fill="' +
    color +
    '"/></svg>'
  );
}
if ($("foot-form")) {
  const key = "g2-footprints",
    prints = loadList(key),
    samples = [
      { name: "示範承諾", text: "下次來集集，我搭火車再騎腳踏車", color: PALETTE[0] },
      { name: "示範承諾", text: "短程出行，適合時選擇步行", color: PALETTE[1] },
    ];
  let color = PALETTE[0];
  const colors = [...document.querySelectorAll(".color-btn")];
  colors.forEach((b) =>
    b.addEventListener("click", () => {
      color = PALETTE.includes(b.dataset.color) ? b.dataset.color : PALETTE[0];
      colors.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }),
  );
  function card(p, tag = "li") {
    const li = document.createElement(tag),
      div = document.createElement("div"),
      b = document.createElement("b");
    li.className = "foot-card";
    li.innerHTML = footSVG(p.color);
    b.textContent = p.name + " 的綠色腳印";
    div.append(b, document.createTextNode(p.text));
    li.append(div);
    return li;
  }
  function render() {
    const wall = $("foot-wall");
    wall.replaceChildren(...prints.concat(samples).map((p) => card(p)));
  }
  $("foot-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const choice = e.target.querySelector("input[name=pledge]:checked");
    if (!choice) {
      $("foot-msg").textContent = "請先選一個承諾喔！";
      e.target.querySelector("input[name=pledge]").focus();
      return;
    }
    const p = {
      name: ($("foot-name").value.trim() || "一位朋友").slice(0, 20),
      text: choice.value,
      color,
    };
    prints.unshift(p);
    const ok = saveList(key, prints.slice(0, 200));
    render();
    $("preview").replaceChildren(card(p, "div"));
    $("print-btn").hidden = false;
    $("foot-msg").textContent = ok
      ? "腳印蓋好了！已出現在足跡牆。"
      : "腳印蓋好了！僅本次顯示，無法永久儲存。";
  });
  $("print-btn").addEventListener("click", () => {
    document.body.classList.add("print-card");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("print-card"));
  render();
}
const FACTORS = [
  { mode: "步行", g: 0 },
  { mode: "腳踏車", g: 0 },
  { mode: "臺鐵區間車", g: 55 },
  { mode: "機車（估算）", g: 78 },
  { mode: "汽車單人（估算）", g: 150 },
];
if ($("compare")) {
  function updateCmp() {
    const km = number($("cmp-km")),
      max = 150 * km || 1;
    $("compare").replaceChildren();
    FACTORS.forEach((f) => {
      const total = f.g * km,
        row = document.createElement("div"),
        label = document.createElement("span"),
        bar = document.createElement("div"),
        fill = document.createElement("span"),
        value = document.createElement("span");
      row.className = "bar-row" + (f.g === 0 ? " zero" : "");
      label.textContent = f.mode;
      bar.className = "bar";
      bar.setAttribute("aria-hidden", "true");
      fill.style.width = (total / max) * 100 + "%";
      bar.append(fill);
      value.textContent =
        total >= 1000 ? (total / 1000).toFixed(2) + " kg" : Math.round(total) + " g";
      row.append(label, bar, value);
      $("compare").append(row);
    });
  }
  $("cmp-km").addEventListener("input", updateCmp);
  updateCmp();
}
