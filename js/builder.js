/* 🎲 Build me a meal — for when eating hurts and nothing sounds good.
   Picks a protein + starch + soft side + flavor that pass the person's rules and
   ingredient notebook, leaning toward what their log says sits well. */

const SLOTS = [
  { id: "protein", label: "Protein" },
  { id: "starch", label: "Starch" },
  { id: "side", label: "Soft side" },
  { id: "flavor", label: "Flavor" }
];
const B = { tiny: false, picks: {}, locked: new Set() };

function pieceAsRecipe(p) { return { title: p.name, ingredients: p.ingredients, groups: p.groups }; }

function piecePool(slot) {
  const all = window.MEAL_PIECES.filter(p => p.slot === slot)
    .map(p => ({ p, j: judge(pieceAsRecipe(p), S.rules, S.flare, S.ing) }))
    .filter(x => !x.j.blocked);
  if (!B.tiny) return all;
  const tiny = all.filter(x => x.p.tiny);
  return tiny.length ? tiny : all;
}

function pieceWeight({ p, j }, groupDiff, recent) {
  let w = 1;
  if (j.loved) w += 2;
  if (j.good.length) w += 2;
  if (j.unsure.length) w *= 0.4;
  if (j.cautions.length) w *= 0.6;
  (p.groups || []).forEach(g => { if (groupDiff[g] != null) w += groupDiff[g] * 0.8; });
  if (recent.some(n => n.includes(p.name))) w *= 0.5;   // variety: ate it in the last few days
  return Math.max(0.1, w);
}

function pickFor(slot, avoidId) {
  let pool = piecePool(slot);
  if (pool.length > 1 && avoidId) pool = pool.filter(x => x.p.id !== avoidId);
  if (!pool.length) return null;
  const gd = {}; computeInsights(S.meals, S.checkins, 90).groups.forEach(g => { gd[g.id] = g.diff; });
  const since = Date.now() - 3 * 864e5;
  const recent = S.meals.filter(m => new Date(m.at) > since).map(m => (m.name || "").toLowerCase());
  const ws = pool.map(x => pieceWeight(x, gd, recent));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) return pool[i].p; }
  return pool[pool.length - 1].p;
}

function shuffleMeal(all = true) {
  SLOTS.forEach(s => { if (all || !B.locked.has(s.id)) { if (!B.locked.has(s.id)) B.picks[s.id] = pickFor(s.id, B.picks[s.id] && B.picks[s.id].id); } });
}

const cap = s => s ? s.replace(/\b[a-z]/g, c => c.toUpperCase()) : "";
function builtMeal() {
  const { protein, starch, side, flavor } = B.picks;
  const main = protein ? (flavor ? `${flavor.prefix || flavor.name} ${cap(protein.name)}` : cap(protein.name)) : (flavor ? flavor.name : "Mini plate");
  const extras = [starch && starch.name, side && side.name].filter(Boolean).map(x => x.replace(/^(.)/, c => c.toLowerCase()));
  const title = extras.length ? `${main} with ${extras.join(" & ")}` : main;
  const pieces = [protein, starch, side, flavor].filter(Boolean);
  const ingredients = [...new Set(pieces.flatMap(p => p.ingredients))];
  const groups = [...new Set(pieces.flatMap(p => p.groups || []))];
  const steps = pieces.map(p => p.step);
  const min = Math.max(0, ...[protein, starch, side].filter(Boolean).map(p => p.min)) + (flavor ? Math.min(flavor.min, 5) : 0);
  return { title, ingredients, groups, steps, min };
}

function openBuilder() {
  if (!Object.keys(B.picks).length) shuffleMeal();
  const w = openSheet(`<div id="bBody"></div>`);
  const paint = () => {
    const m = builtMeal();
    $("#bBody", w).innerHTML = `
      <h2>🎲 Build me a meal</h2>
      <div class="seg" id="bMode"><button data-m="full" class="${!B.tiny ? "on" : ""}">🍽️ Full plate</button><button data-m="tiny" class="${B.tiny ? "on" : ""}">🥄 Tiny meal</button></div>
      <div class="slots">${SLOTS.map(s => { const p = B.picks[s.id]; return `
        <div class="slot ${B.locked.has(s.id) ? "locked" : ""}">
          <div class="slot-e">${p ? p.emoji : "—"}</div>
          <div class="slot-t"><small>${s.label}</small><b>${p ? esc(cap(p.name)) : "Nothing fits your rules"}</b></div>
          <button class="slot-b" data-lock="${s.id}" title="Keep this one">${B.locked.has(s.id) ? "🔒" : "🔓"}</button>
          <button class="slot-b" data-re="${s.id}" title="Swap">🔄</button>
          ${p ? `<button class="slot-b" data-skip="${s.id}" title="Skip">✕</button>` : ""}
        </div>`; }).join("")}</div>
      <div class="built">
        <div class="built-title">${esc(m.title)}</div>
        <div class="small-print" style="margin-top:2px">${m.min ? `About ${m.min} min` : "No cooking"} · tap 🔄 to swap a piece, 🔒 to keep it</div>
        <ol class="steps" style="margin-top:12px">${m.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      </div>
      <div class="actions"><button class="btn" id="bShuffle">🎲 Shuffle</button><button class="btn primary" id="bAte">✅ I ate this</button></div>
      <button class="btn ghost" id="bSave" style="width:100%">💾 Save as a recipe</button>`;
    $$("#bMode button", w).forEach(b => b.onclick = () => { B.tiny = b.dataset.m === "tiny"; B.locked.clear(); shuffleMeal(); paint(); });
    $$("[data-re]", w).forEach(b => b.onclick = () => { const s = b.dataset.re; B.locked.delete(s); B.picks[s] = pickFor(s, B.picks[s] && B.picks[s].id); paint(); });
    $$("[data-lock]", w).forEach(b => b.onclick = () => { const s = b.dataset.lock; B.locked.has(s) ? B.locked.delete(s) : B.locked.add(s); paint(); });
    $$("[data-skip]", w).forEach(b => b.onclick = () => { B.picks[b.dataset.skip] = null; B.locked.add(b.dataset.skip); paint(); });
    $("#bShuffle", w).onclick = () => { shuffleMeal(false); paint(); };
    $("#bAte", w).onclick = () => { w.close(); openAte(null, null, { name: m.title, ingredients: m.ingredients, groups: m.groups }); };
    $("#bSave", w).onclick = () => {
      w.close();
      openRecipeEditor(null, { prefill: { title: m.title, ingredients: m.ingredients, steps: m.steps, groups: m.groups,
        effort: m.min <= 5 ? "quick" : m.min > 40 ? "project" : "easy", time: m.min ? `${m.min} min` : "", moods: guessMoods(m.title, m.ingredients, "", m.groups), emoji: (B.picks.protein || B.picks.starch || {}).emoji || "🍽️" },
        notice: "Built for you — tweak anything, then save." });
    };
  };
  paint();
}

/* ---------- Small meals today (counts meals, never calories) ---------- */
/* ---- Today's plates ----
   No calorie goal: one plate per meal logged.
   With a goal: each plate = goal ÷ meals a day, and calories fill them (600 of 2,000 ÷ 5 = 1.5 plates).
   Meals logged without a calorie number count as one plate, so nothing she ate is ever "worth zero".
   S.mealView: "both" | "plates" | "numbers". There's no "over" — going past the goal just stays full. */
const todaysMeals = () => S.meals.filter(m => dayKey(m.at) === todayKey()).sort((a, b) => a.at.localeCompare(b.at));
function platesToday() {
  const ms = todaysMeals(), g = S.mealGoal || 5;
  const withK = ms.filter(m => m.kcal > 0), kcal = withK.reduce((a, m) => a + m.kcal, 0), noK = ms.length - withK.length;
  const plates = S.kcalGoal ? kcal / (S.kcalGoal / g) + noK : ms.length;
  return { ms, g, kcal, noK, plates, hasK: withK.length > 0 };
}
function mealCounterHTML() {
  if (!S.mealGoal) return "";
  const { ms, g, kcal, noK, plates, hasK } = platesToday(), view = S.mealView || "both";
  const showPlates = view !== "numbers", showNums = view !== "plates";
  const full = plates >= g - 0.01;
  const dots = Array.from({ length: Math.max(g, Math.ceil(plates - 0.01)) }, (_, i) => plateHTML(i, Math.max(0, Math.min(1, plates - i)))).join("");
  const pl = Math.round(plates * 10) / 10;
  const plateTxt = S.kcalGoal ? `<b>${pl} of ${g} plates</b>` : `<b>${ms.length} of ${g}</b> meals`;
  const numTxt = S.kcalGoal ? `<b>${fmtKcal(kcal)} of ${fmtKcal(S.kcalGoal)} cal</b>` : hasK ? `<b>≈ ${fmtKcal(kcal)} cal</b> today` : "";
  const left = g - plates;
  const msg = !ms.length ? dayPick(WORDS.platesEmpty) : full ? dayPick(WORDS.platesFull) : left <= 1 ? dayPick(WORDS.platesAlmost) : S.kcalGoal ? dayPick(WORDS.platesSome) : `${Math.ceil(left)} more small meals today · ${dayPick(WORDS.platesSome)}`;
  const bar = !showPlates && S.kcalGoal ? `<div class="dc-bar" style="margin:2px 0 4px"><span style="width:${Math.min(100, kcal / S.kcalGoal * 100)}%;background:var(--accent)"></span></div>` : "";
  // Calories so far vs her daily goal, right under the plates: "320 / 1,500 cal" (or a prompt to set a goal).
  const kcalLine = showNums ? `<div class="mc-kcal"><b>${fmtKcal(kcal)}</b> / ${S.kcalGoal ? `${fmtKcal(S.kcalGoal)} cal` : `<span class="mc-setgoal">set your daily calorie goal ›</span>`}</div>` : "";
  const parts = [showPlates ? plateTxt : ""].filter(Boolean).join(" · ");
  const mac = macrosToday();
  return `<button class="meal-counter ${full ? "all-full" : ""}" id="mealCounter">${!ms.length ? `<span class="mc-buddy">${mascot("happy", 46)}</span>` : full ? `<span class="mc-buddy">${mascot("cheer", 46)}</span>` : ""}${showPlates ? `<div class="mc-dots">${dots}</div>` : bar}${kcalLine}
    <div class="mc-msg">${parts ? parts + " · " : ""}${msg}</div>
    ${showNums && mac.any ? `<div class="mc-macros"><span>💪 <b>${mac.p}g</b>${S.proteinGoal ? ` / ${S.proteinGoal}g` : ""} protein</span><span><b>${mac.f}g</b> fat</span><span><b>${mac.c}g</b> carbs</span></div>${S.proteinGoal ? `<div class="dc-bar" style="margin:6px 0 0;height:6px"><span style="width:${Math.min(100, mac.p / S.proteinGoal * 100)}%;background:#e0795a"></span></div>` : ""}` : ""}
    ${showNums && S.kcalGoal && noK ? `<div class="mc-note">${noK} meal${noK === 1 ? "" : "s"} without a calorie number counted as a full plate</div>` : ""}</button>`;
}
function openMealGoal() {
  let view = S.mealView || "both", goal = S.mealGoal;
  const w = openSheet(`<h2>Today's plates</h2>
    <div class="lbl">Small meals a day</div>
    <div class="chips" style="margin-bottom:16px">${[3, 4, 5, 6, 7, 8].map(n => `<button class="chip ${goal === n ? "on" : ""}" data-g2="${n}">${n}</button>`).join("")}</div>
    <div class="field"><label>Daily calorie goal <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label>
      <input class="input" id="kGoal" inputmode="numeric" value="${S.kcalGoal || ""}" placeholder="Leave blank to just count meals"></div>
    <div class="small-print" style="margin-top:-6px">If your doctor or dietitian gave you a number, put it here. Each plate becomes goal ÷ meals a day, and the calories you log fill them up.</div>
    <div class="field" style="margin-top:12px"><label>Daily protein goal, grams <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label>
      <input class="input" id="pGoal" inputmode="numeric" value="${S.proteinGoal || ""}" placeholder="Leave blank to just show the total"></div>
    <div class="lbl" style="margin-top:14px">Show</div>
    <div class="seg" id="mvSeg">${[["plates", "🍽️ Plates"], ["numbers", "🔢 Calories"], ["both", "Both"]].map(([k, t]) => `<button data-mv="${k}" class="${view === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="small-print" style="margin-top:-8px">"Plates" hides calorie numbers everywhere in the app (they're still counted in the background).</div>
    <div class="actions"><button class="btn ghost" id="mgHide">Hide counter</button><button class="btn primary" id="mgOk">Done</button></div>`);
  $$("[data-g2]", w).forEach(b => b.onclick = () => { goal = +b.dataset.g2; $$("[data-g2]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $$("[data-mv]", w).forEach(b => b.onclick = () => { view = b.dataset.mv; $$("[data-mv]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#mgHide", w).onclick = async () => { S.mealGoal = 0; await DB.setKV("mealGoal", 0); w.close(); render(); toast("Counter hidden — turn it back on in Me"); };
  $("#mgOk", w).onclick = async () => {
    const k = parseInt($("#kGoal", w).value.replace(/[^\d]/g, ""), 10);
    S.kcalGoal = k >= 300 && k <= 10000 ? k : null;
    const pg = parseInt($("#pGoal", w).value.replace(/[^\d]/g, ""), 10);
    S.proteinGoal = pg >= 10 && pg <= 400 ? pg : null; await DB.setKV("proteinGoal", S.proteinGoal);
    S.mealGoal = goal || 5; S.mealView = view;
    await DB.setKV("mealGoal", S.mealGoal); await DB.setKV("kcalGoal", S.kcalGoal); await DB.setKV("mealView", view);
    w.close(); render();
  };
}
const showKcal = () => (S.mealView || "both") !== "plates";
function macrosToday() {
  const ms = todaysMeals().filter(m => m.p != null || m.f != null || m.c != null);
  const sum = k => Math.round(ms.reduce((a, m) => a + (m[k] || 0), 0));
  return { any: ms.length > 0, p: sum("p"), f: sum("f"), c: sum("c") };
}
function macroPanelHTML(meals, days) {
  const by = {}; meals.forEach(m => { if (m.p == null && m.f == null && m.c == null) return; const d = dayKey(m.at); by[d] = by[d] || { p: 0, f: 0, c: 0 }; by[d].p += m.p || 0; by[d].f += m.f || 0; by[d].c += m.c || 0; });
  const ds = Object.keys(by), n = ds.length || 1, avg = k => Math.round(ds.reduce((a, d) => a + by[d][k], 0) / n);
  const P = avg("p"), F = avg("f"), C = avg("c"), cal = P * 4 + F * 9 + C * 4 || 1;
  return `<div class="panel"><h3>💪 Protein, fat & carbs</h3><div class="ps">Average per day (${ds.length} day${ds.length === 1 ? "" : "s"} with numbers)${S.proteinGoal ? ` · protein goal ${S.proteinGoal}g` : ""}</div>
    <div class="macro-kpis"><div><b>${P}g</b><span>protein</span></div><div><b>${F}g</b><span>fat</span></div><div><b>${C}g</b><span>carbs</span></div></div>
    <div class="macro-bar"><span style="width:${P * 4 / cal * 100}%;background:#e0795a"></span><span style="width:${F * 9 / cal * 100}%;background:#e7b04a"></span><span style="width:${C * 4 / cal * 100}%;background:#7aa9d6"></span></div>
    <div class="small-print" style="margin-top:4px">Share of calories: protein ${Math.round(P * 4 / cal * 100)}% · fat ${Math.round(F * 9 / cal * 100)}% · carbs ${Math.round(C * 4 / cal * 100)}%</div>
    <div class="ps" style="margin-top:10px">Protein per day</div><div id="protChart"></div></div>`;
}

/* Today's meals, as a small photo grid under the plates */
function todayGridHTML() {
  const ms = todaysMeals(); if (!ms.length) return "";
  return `<div class="today-head">Today</div><div class="today-grid">${ms.map(m => {
    const r = m.recipeId ? findRecipe(m.recipeId) : null;
    const img = m.photoId && S.photoURL[m.photoId] ? `<img class="ph" src="${S.photoURL[m.photoId]}" alt="">` : r ? media(r) : `<div class="ph-fallback" style="--h:28">🍽️</div>`;
    const t = new Date(m.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    return `<button class="today-tile" data-today="${m.id}">${img}<div class="shade"></div><div class="tt"><b>${esc(m.name)}</b><small>${t}${showKcal() && m.kcal ? ` · ${fmtKcal(m.kcal)} cal` : ""}${m.sit ? " · " + SIT[m.sit].e : ""}</small></div></button>`;
  }).join("")}</div>`;
}
function bindTodayGrid() {
  $$("[data-today]").forEach(b => b.onclick = () => { const m = S.meals.find(x => x.id === b.dataset.today); if (m) openAte(m.recipeId ? findRecipe(m.recipeId) : null, m); });
}
function buildCardHTML() {
  return `<button class="build-card" id="buildCard"><span class="bc-e">🎲</span><span><b>Can't think of anything?</b><small>Build me a meal from foods that fit me</small></span><span class="go">›</span></button>`;
}
function bindBuildBits() {
  const c = $("#mealCounter"); if (c) c.onclick = openMealGoal;
  const b = $("#buildCard"); if (b) b.onclick = openBuilder;
}
