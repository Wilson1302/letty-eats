/* 🔎 Find — one search for two jobs:
   1) "I remember a recipe but can't find it"  → tap a result to open it
   2) "I want to log what I ate"               → tap ＋ to log it (portion + calories)
   Searches her recipes, saved snacks, restaurant orders, built-ins and Discover — by name, ingredient
   or tag, forgiving small typos. Recipes hidden by her rules or flare mode still show up (with why),
   so nothing seems to "disappear". Empty search = recent meals for one-tap re-logging. */

const normTxt = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const stemW = w => w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(es|s)$/, "") : w;

/* Small edit distance (stops early) — so "chiken" still finds "chicken". */
function nearWord(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/* Score one recipe for a query. 0 = no match. */
function findScore(r, qWords, qRaw) {
  const title = normTxt(r.title), tw = title.split(" ").map(stemW);
  const extra = normTxt([r.brand, r.restaurant, (r.tags || []).join(" "), r.category, r.area].filter(Boolean).join(" ")).split(" ").map(stemW);
  const ings = normTxt((r.ingredients || []).join(" ")).split(" ").map(stemW);
  let score = 0;
  if (title === qRaw) score += 100;
  else if (title.startsWith(qRaw)) score += 60;
  else if (title.includes(qRaw)) score += 40;
  for (const q of qWords) {
    const pre = w => w.startsWith(q) || (q.length >= 4 && nearWord(q, w));
    if (tw.some(pre)) score += 12;
    else if (extra.some(pre)) score += 7;
    else if (ings.some(w => w === q || (q.length >= 4 && (w.startsWith(q) || nearWord(q, w))))) score += 4;
    else return 0;           // every word has to match somewhere
  }
  return score;
}

function findCandidates() {
  const seen = new Set(), out = [];
  const add = (r, src) => { if (!r || seen.has(r.id)) return; seen.add(r.id); out.push({ r, src }); };
  S.userRecipes.forEach(r => add(withLinks(r), r.storeBought ? "snack" : r.restaurant ? "order" : "mine"));
  window.BUILTIN_RECIPES.forEach(r => add(withLinks({ ...r, builtIn: true }), "library"));
  (MealDB.loaded || []).forEach(r => add(r, "discover"));
  return out;
}
const SRC_TAG = { mine: "MY RECIPE", snack: "MY SNACK", order: "MY ORDER", library: "", discover: "DISCOVER" };

function recentEats(n = 12) {
  const seen = new Set(), out = [];
  for (const m of S.meals.slice().sort((a, b) => b.at.localeCompare(a.at))) {
    const key = m.recipeId || "name:" + normTxt(m.name);
    if (seen.has(key)) continue; seen.add(key);
    out.push(m); if (out.length >= n) break;
  }
  return out;
}

function openFind(opts = {}) {
  const logMode = !!opts.log;
  const w = openSheet(`
    <h2>${logMode ? "What did you eat? 🍽️" : "Find 🔎"}</h2>
    <input class="input" id="fQ" type="search" placeholder="Recipe, ingredient, brand…" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(opts.q || "")}">
    <div class="small-print" style="margin:6px 2px 10px">Tap a result to open it · tap <b>＋</b> to log that you ate it</div>
    <div id="fOut"></div>`, { full: true });
  const q = $("#fQ", w), out = $("#fOut", w);
  const cands = findCandidates();
  const eatCount = {}; S.meals.forEach(m => { if (m.recipeId) eatCount[m.recipeId] = (eatCount[m.recipeId] || 0) + 1; });

  const row = (r, sub, extraCls = "") => {
    const j = r.storeBought ? judgeSnack(r) : judge(r, S.rules, S.flare, S.ing);
    const k = showKcal() && kcalPerServing(r);
    const why = isNope(r.id) ? `<span class="f-hide">👎 not for me</span>` : j.blocked ? `<span class="f-hide">${S.flare && /^flare/.test(j.reason) ? "🔥 hidden in flare mode" : "⛔ hidden · " + esc(j.reason)}</span>` : "";
    return `<div class="f-row ${extraCls}">
      <button class="f-main" data-fopen="${esc(r.id)}"><span class="f-img">${media(r)}</span>
        <span class="f-txt"><b>${esc(r.title)}${SRC_TAG[r._src] ? ` <span class="sample-tag">${SRC_TAG[r._src]}</span>` : ""}</b>
        <small>${[sub, k ? `${k.estimated ? "≈ " : ""}${fmtKcal(k.kcal)} cal` : "", j.loved ? "💛" : ""].filter(Boolean).join(" · ")}</small>${why}</span></button>
      <button class="f-add" data-fate="${esc(r.id)}" aria-label="I ate this">＋</button></div>`;
  };

  const paint = () => {
    const raw = normTxt(q.value);
    let html = "";
    if (!raw) {
      const rec = recentEats();
      if (rec.length) {
        html += `<div class="sec">Recently eaten</div>`;
        html += rec.map(m => {
          const r = m.recipeId ? findRecipe(m.recipeId) : null;
          const when = new Date(m.at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
          if (r) return row({ ...r, _src: "" }, `last ${when}${eatCount[r.id] > 1 ? ` · ${eatCount[r.id]}×` : ""}`);
          return `<div class="f-row"><button class="f-main" data-fagain="${esc(m.id)}"><span class="f-img"><div class="ph-fallback" style="background:linear-gradient(150deg,hsl(28 60% 40%),hsl(45 45% 18%))">🍽️</div></span>
            <span class="f-txt"><b>${esc(m.name)}</b><small>last ${when}${m.kcal && showKcal() ? ` · ${fmtKcal(m.kcal)} cal` : ""}</small></span></button>
            <button class="f-add" data-fagain="${esc(m.id)}" aria-label="Log again">＋</button></div>`;
        }).join("");
      }
      const keep = listKeepers().slice(0, 8), want = listWant().slice(0, 8);
      if (keep.length) html += `<div class="sec">⭐ Keepers</div>` + keep.map(r => row({ ...r, _src: "" }, triedSub(r))).join("");
      if (want.length) html += `<div class="sec">❤️ Want to try</div>` + want.map(r => row({ ...r, _src: "" }, "")).join("");
      if (!html) html = `<div class="empty" style="padding:30px 10px"><span class="big">🔎</span>Type a recipe name, an ingredient (like “gnocchi”) or a brand.</div>`;
    } else {
      const qWords = [...new Set(raw.split(" ").filter(x => x.length > 1).map(stemW))];
      const hits = cands.map(c => {
        let s = findScore(c.r, qWords, raw);
        if (!s) return null;
        if (c.src !== "library" && c.src !== "discover") s += 6;          // her own stuff first
        s += Math.min(10, (eatCount[c.r.id] || 0) * 3) + (S.favs.has(c.r.id) ? 5 : 0) + (isKeeper(c.r.id) ? 6 : 0) - (isNope(c.r.id) ? 8 : 0);
        return { ...c, s };
      }).filter(Boolean).sort((a, b) => b.s - a.s);
      // meals she logged by name (not from a recipe) — "Mom's mac and cheese"
      const pastNamed = recentEats(200).filter(m => !m.recipeId && qWords.every(qq => normTxt(m.name + " " + (m.ingredients || []).join(" ")).split(" ").map(stemW).some(w => w.startsWith(qq) || (qq.length >= 4 && nearWord(qq, w)))));
      if (pastNamed.length) html += `<div class="sec">You've logged</div>` + pastNamed.slice(0, 6).map(m => `<div class="f-row"><button class="f-main" data-fagain="${esc(m.id)}"><span class="f-img"><div class="ph-fallback" style="background:linear-gradient(150deg,hsl(28 60% 40%),hsl(45 45% 18%))">🍽️</div></span>
            <span class="f-txt"><b>${esc(m.name)}</b><small>last ${new Date(m.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}${m.kcal && showKcal() ? ` · ${fmtKcal(m.kcal)} cal` : ""}</small></span></button>
            <button class="f-add" data-fagain="${esc(m.id)}" aria-label="Log again">＋</button></div>`).join("") + (hits.length ? `<div class="sec">Recipes</div>` : "");
      const vis = [], hid = [];
      hits.forEach(h => {
        const j = h.r.storeBought ? judgeSnack(h.r) : judge(h.r, S.rules, S.flare, S.ing);
        (j.blocked || isNope(h.r.id) ? hid : vis).push(h);
      });
      const LIM = 40;
      if (vis.length) html += vis.slice(0, LIM).map(h => row({ ...h.r, _src: h.src }, h.r.storeBought ? h.r.brand || "" : h.r.restaurant || (EFFORT[h.r.effort] || ""))).join("");
      if (vis.length > LIM) html += `<div class="small-print">+${vis.length - LIM} more — add another word to narrow it down</div>`;
      if (hid.length) html += `<div class="sec">Hidden from your feed (${hid.length})</div><div class="small-print" style="margin-top:-6px">These match but are hidden by your food rules${S.flare ? ", flare mode" : ""} or 👎 Not for me. You can still open or log them.</div>` +
        hid.slice(0, 15).map(h => row({ ...h.r, _src: h.src }, "", "dim")).join("");
      // nothing (or not what she meant) → other ways to log it
      html += `<div class="sec">${hits.length || pastNamed.length ? "Not it?" : "No recipes match “" + esc(q.value.trim()) + "”"}</div>
        <div class="f-alt">
          <button class="btn" id="fLogName">🍽️ Log “${esc(q.value.trim())}” as something new</button>
          <button class="btn" id="fStore">🛒 Search store products for “${esc(q.value.trim())}”</button>
          <button class="btn" id="fScan">📷 Scan a barcode</button>
        </div>`;
    }
    out.innerHTML = html;
    $$("[data-fopen]", out).forEach(b => b.onclick = () => { const r = findRecipe(b.dataset.fopen); if (!r) return; w.close(); openRecipe(r.id); });
    $$("[data-fate]", out).forEach(b => b.onclick = async () => {
      let r = findRecipe(b.dataset.fate); if (!r) return;
      if (r.fromMealDB) { await saveToMine(r); r = findRecipe(r.id); }
      w.close(); openAte(r);
    });
    $$("[data-fagain]", out).forEach(b => b.onclick = () => {
      const m = S.meals.find(x => x.id === b.dataset.fagain); if (!m) return;
      w.close(); openAte(null, null, { name: m.name, ingredients: m.ingredients || [], groups: m.groups || [], kcal: m.kcal, p: m.p, f: m.f, c: m.c });
    });
    const ln = $("#fLogName", w); if (ln) ln.onclick = () => { w.close(); openAte(null, null, { name: q.value.trim() }); };
    const st = $("#fStore", w); if (st) st.onclick = () => { snackLast = { q: q.value.trim(), items: [] }; w.close(); openSnackFinder(); setTimeout(() => { const f = $("#snkForm"); if (f) f.requestSubmit(); }, 50); };
    const sc = $("#fScan", w); if (sc) sc.onclick = () => { w.close(); scanToProduct(p => openSnack(snackFromProduct(p)), "Scan what you ate"); };
  };
  let t; q.oninput = () => { clearTimeout(t); t = setTimeout(paint, 120); };
  q.addEventListener("keydown", e => { if (e.key === "Enter") q.blur(); });
  paint();
  setTimeout(() => q.focus(), 60);
}

/* The bar at the top of Feed / Cravings */
function findBarHTML() {
  return `<button class="find-bar" id="findBar"><span>🔎</span><span class="fb-t">Find a recipe or log what you ate</span></button>`;
}
function bindFindBar() { const b = $("#findBar"); if (b) b.onclick = () => openFind(); }
