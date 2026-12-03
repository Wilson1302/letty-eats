/* ✨ Little joys: confetti, the cheering bowl, gentle streaks and warm words.
   Everything here is encouraging only — no guilt, no "you missed a day", nothing shown when a streak ends. */

const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const dayPick = (arr, salt = 0) => arr[(Number(todayKey().replace(/-/g, "")) + salt) % arr.length];

/* ---------- confetti ---------- */
const CONFETTI = ["#86a672", "#6f8f5c", "#e7b04a", "#f0a6a0", "#d9764f", "#f2d39c", "#9dbb89"];
function confetti(x = innerWidth / 2, y = innerHeight / 2.6, n = 34, spread = 1) {
  if (reduceMotion()) return;
  const layer = document.createElement("div"); layer.className = "confetti";
  document.body.appendChild(layer);
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i");
    const s = 6 + Math.random() * 6;
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s * (Math.random() < .5 ? 1 : .45)}px;background:${pick(CONFETTI)};border-radius:${Math.random() < .5 ? "50%" : "2px"}`;
    layer.appendChild(d);
    const a = Math.random() * Math.PI * 2, v = (120 + Math.random() * 170) * spread;
    d.animate([
      { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v - 60}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${Math.cos(a) * v * 1.15}px, ${Math.sin(a) * v + 140}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 1300 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
  }
  setTimeout(() => layer.remove(), 2000);
}

/* ---------- the cheering bowl pop-up ---------- */
function cheer(title, sub = "", { big = false, mood = "cheer" } = {}) {
  document.querySelectorAll(".cheer").forEach(c => c.remove());
  const c = document.createElement("div");
  c.className = "cheer" + (big ? " big" : "");
  c.innerHTML = `${mascot(mood, big ? 92 : 64, "bounce")}<div><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  c.onclick = () => c.remove();
  document.body.appendChild(c);
  confetti(innerWidth / 2, big ? innerHeight * 0.42 : innerHeight * 0.5, big ? 60 : 30, big ? 1.25 : .9);
  setTimeout(() => { c.classList.add("out"); setTimeout(() => c.remove(), 400); }, big ? 3200 : 2300);
}

/* ---------- gentle streaks ---------- */
// consecutive days ending today — or ending yesterday, so the morning doesn't read as "broken"
function streakOf(daySet) {
  let d = todayKey(); if (!daySet.has(d)) d = addDays(d, -1);
  let n = 0; while (daySet.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
const checkinStreak = () => streakOf(new Set(S.checkins.map(c => c.date)));
const logStreak = () => streakOf(new Set(S.meals.map(m => dayKey(m.at))));
function streakChipHTML() {
  const c = checkinStreak(), l = logStreak();
  const bits = [];
  if (l >= 2) bits.push(`🌷 ${l} days of logging`);
  if (c >= 2) bits.push(`🫶 ${c}-day check-in streak`);
  return bits.length ? `<div class="streaks">${bits.map(b => `<span>${b}</span>`).join("")}</div>` : "";
}
const MILESTONES = { 3: "Three days in a row 🌱", 7: "A whole week! 🌷", 14: "Two weeks strong 🌼", 30: "A month of showing up 💐", 60: "Two months! 🌻", 100: "100 days 🏆" };

/* ---------- warm words ---------- */
const WORDS = {
  sub: ["What sounds good?", "What sounds cozy today?", "Anything calling your name?", "Let's find something gentle", "Small bites count too", "Hungry for anything?"],
  logged: ["Logged — proud of you 💛", "Every bite counts 🌷", "Yum, logged 🥣", "Look at you go ✨", "Nice — that's fuel 💪", "Got it, thank you 💛"],
  firstMorning: ["First plate of the day! ☀️", "Great start to the morning 🌤️", "Breakfast of champions 🥞"],
  firstLater: ["First plate of the day! 🍽️", "There we go — plate one 🌷", "Good to see you eat something 💛"],
  platesEmpty: ["Small meals count — every bite helps", "Even a snack fills a plate", "No pressure — start small 🌱", "A few bites is a great start"],
  platesSome: ["Every bite fills a plate", "You're doing great 💛", "Little by little 🌷", "Keep it gentle and steady"],
  platesAlmost: ["Almost there — one more small plate", "One more little plate 🥣", "So close! 🌼"],
  platesFull: ["You hit your goal today 💛", "All plates full — amazing 🎉", "Fed and fabulous ✨"],
  keeper: ["New Keeper! ⭐", "That one's a winner ⭐", "Saved to Keepers ⭐"],
  checkin: ["Checked in 🫶", "Thanks for checking in 🫶", "Got it — be gentle with yourself 🫶"]
};

/* ---------- hooks ---------- */
// called after a meal is saved (new meals only)
function celebrateMeal(before) {
  const after = platesToday(), goal = after.g;
  if (before.plates < goal - 0.01 && after.plates >= goal - 0.01 && S.mealGoal) {
    cheer(pick(WORDS.platesFull), `${goal} of ${goal} plates today`, { big: true });
  } else if (!before.ms.length) {
    cheer(pick(new Date().getHours() < 11 ? WORDS.firstMorning : WORDS.firstLater), S.mealGoal ? `1 of ${goal} plates started` : "Logged");
  } else {
    confetti(innerWidth / 2, innerHeight * 0.55, 22, .8);
    toast(pick(WORDS.logged));
  }
  const l = logStreak();
  if (MILESTONES[l] && !(S._mileShown || {})["l" + l]) { S._mileShown = { ...(S._mileShown || {}), ["l" + l]: 1 }; setTimeout(() => cheer(MILESTONES[l], `${l} days of logging in a row`), 2600); }
}
function celebrateCheckin() {
  const c = checkinStreak();
  if (MILESTONES[c]) cheer(MILESTONES[c], `${c} check-ins in a row`);
  else toast(pick(WORDS.checkin));
}
function celebrateKeeper() { confetti(innerWidth / 2, innerHeight * 0.6, 26, .8); toast(pick(WORDS.keeper)); }

/* ---------- plates that fill up with food ---------- */
const PLATE_FOOD = ["🍝", "🥔", "🍗", "🥞", "🍑", "🍲", "🍌", "🥨", "🍠", "🧁"];
function plateHTML(i, f) {
  const state = f >= 1 ? "full" : f > 0 ? "part" : "";
  return `<span class="plate ${state}" style="--f:${f.toFixed(3)}"><span class="plate-food">${PLATE_FOOD[i % PLATE_FOOD.length]}</span></span>`;
}
