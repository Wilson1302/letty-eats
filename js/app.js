/* Gentle Plate — main app */
const S = {
  tab: "feed",
  rules: { allergies: [], nogo: [], flare: [], small: [], hates: [], loves: [], exceptions: [] },
  flare: false,
  favs: new Set(), keepers: new Set(), nope: new Set(),
  name: "",
  photoOverrides: {},     // recipeId -> photoId (your own photo replaces the stock/AI one)
  userRecipes: [], meals: [], checkins: [], labs: [],
  photoURL: {},           // photoId -> object URL
  crave: { moods: new Set(), effort: "any" },
  feedMode: "mine", disc: { q: "", cat: "All" }, feedLimit: 50, mealtime: "all",
  trackRange: 30,
  ing: {},                // personal ingredient notebook: name -> { status: good|ok|bad|unsure, note, at }
  mealGoal: 5,
  hyd: {}, hydGoal: { oz: 74, ors: 0, on: true },
  kcalGoal: null, mealView: "both", weights: [], weightUnit: "lb", links: {}, proteinGoal: null, lastBackup: null,
  meds: [], medlogs: []
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayKey = () => dayKey(new Date());
const FEEL = [null, { e: "😣", t: "Rough" }, { e: "😕", t: "Meh" }, { e: "😐", t: "Okay" }, { e: "🙂", t: "Good" }, { e: "😄", t: "Great" }];
const SIT = [null, { e: "😣", t: "Rough" }, { e: "😐", t: "Meh" }, { e: "😊", t: "Fine" }];
const EFFORT = { quick: "⚡ Quick", easy: "👌 Easy", project: "👩‍🍳 Project", order: "🚗 Order out" };
const LAB_TESTS = [
  { id: "CRP", unit: "mg/L" }, { id: "Fecal calprotectin", unit: "µg/g" }, { id: "ESR (sed rate)", unit: "mm/hr" },
  { id: "Hemoglobin", unit: "g/dL" }, { id: "Albumin", unit: "g/dL" }, { id: "Other", unit: "" }
];

/* ---------------- boot ---------------- */
async function init() {
  const [kcalGoal, mealView, weights, weightUnit, brandLinks, proteinGoal, lastBackup, keepers, nope] = await Promise.all([DB.getKV("kcalGoal", null), DB.getKV("mealView", "both"), DB.getKV("weights", []), DB.getKV("weightUnit", "lb"), DB.getKV("brandLinks", {}), DB.getKV("proteinGoal", null), DB.getKV("lastBackup", null), DB.getKV("keepers", []), DB.getKV("nope", [])]).then(a => a);
  Object.assign(S, { kcalGoal, mealView, weights, weightUnit, links: brandLinks, proteinGoal, lastBackup, keepers: new Set(keepers), nope: new Set(nope) });
  const [hyd, hydGoal, meds, medlogs, ing, mealGoal, rules, flare, favs, name, overrides, recipes, meals, checkins, labs, photos] = await Promise.all([
    DB.getKV("hydration", {}), DB.getKV("hydGoal", { oz: 74, ors: 0, on: true }), DB.all("meds"), DB.all("medlogs"),
    DB.getKV("ingredients", {}), DB.getKV("mealGoal", 5),
    DB.getKV("rules", S.rules), DB.getKV("flare", false), DB.getKV("favs", []), DB.getKV("name", ""), DB.getKV("photoOverrides", {}),
    DB.all("recipes"), DB.all("meals"), DB.all("checkins"), DB.all("labs"), DB.all("photos")
  ]);
  Object.assign(S, { hyd, hydGoal, meds, medlogs, ing, mealGoal, rules: { ...S.rules, ...rules }, flare, favs: new Set(favs), name, photoOverrides: overrides, userRecipes: recipes, meals, checkins, labs });
  photos.forEach(p => { S.photoURL[p.id] = URL.createObjectURL(p.blob); });
  $$(".tab").forEach(b => b.addEventListener("click", () => b.dataset.tab === "add" ? openAddMenu() : go(b.dataset.tab)));
  render();
  if (!(await DB.getKV("welcomed", false))) openWelcome();
  if ("serviceWorker" in navigator) watchForUpdates();
  checkSharedRecipe();
  applyLook();
  measureTopGap();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/* ---------- look: ☕ Café / 🌙 Night / 📱 Auto (follows the phone's light/dark setting) ---------- */
const lookPref = () => { try { return localStorage.getItem("gp-theme") || "cafe"; } catch (e) { return "cafe"; } };
const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
function applyLook() {
  const p = lookPref(), night = p === "night" || (p === "auto" && darkMQ && darkMQ.matches);
  if (night) document.documentElement.dataset.theme = "night"; else delete document.documentElement.dataset.theme;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = night ? "#16110e" : "#fbf6ec";
}
if (darkMQ) (darkMQ.addEventListener ? darkMQ.addEventListener("change", () => { if (lookPref() === "auto") { applyLook(); render(); } }) : darkMQ.addListener(() => { if (lookPref() === "auto") { applyLook(); render(); } }));
function openLook() {
  const opts = [["cafe", "☕", "Café", "Cream and sage — cozy and light", "#fbf6ec", "#6f8f5c"], ["night", "🌙", "Night", "Warm and dark — easy on the eyes", "#16110e", "#ffa55c"], ["auto", "📱", "Auto", "Café by day, Night when your phone is in dark mode", "linear-gradient(90deg,#fbf6ec 50%,#16110e 50%)", "#6f8f5c"]];
  const w = openSheet(`<h2>🎨 Look</h2><div class="look-opts">${opts.map(([k, e, t, d, bg, ac]) => `<button class="look-opt ${lookPref() === k ? "on" : ""}" data-look="${k}"><span class="look-sw" style="background:${bg}"><i style="background:${ac}"></i></span><span><b>${e} ${t}</b><small>${d}</small></span></button>`).join("")}</div>`);
  $$("[data-look]", w).forEach(b => b.onclick = () => {
    try { localStorage.setItem("gp-theme", b.dataset.look); } catch (e) {}
    DB.setKV("theme", b.dataset.look); applyLook();
    $$("[data-look]", w).forEach(x => x.classList.toggle("on", x === b));
    render();
  });
}

/* ---------- updates: "New version ready" banner ----------
   A new sw.js installs in the background; when it takes over we offer a one-tap refresh.
   Also checks for updates whenever she comes back to the app. */
function watchForUpdates() {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then(reg => {
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) showUpdateBanner(); });
}
function showUpdateBanner() {
  if ($("#updBanner")) return;
  const b = document.createElement("button");
  b.id = "updBanner"; b.className = "upd-banner"; b.innerHTML = "✨ New version ready — <b>tap to refresh</b>";
  b.onclick = () => location.reload();
  document.body.appendChild(b);
}

/* ---------- small error log for "Report a problem" (no food or health data in it) ---------- */
const ERRLOG = [];
function logErr(msg, where) {
  ERRLOG.push({ at: new Date().toISOString(), msg: String(msg || "").slice(0, 300), where: String(where || "").slice(0, 120) });
  if (ERRLOG.length > 15) ERRLOG.shift();
  try { DB.setKV("errlog", ERRLOG.slice()); } catch (e) {}
}
window.addEventListener("error", e => logErr(e.message, (e.filename || "").split("/").pop() + ":" + e.lineno));
window.addEventListener("unhandledrejection", e => logErr(e.reason && (e.reason.message || e.reason), "promise"));

function go(tab) {
  if (tab !== S.tab) S.feedLimit = 50;
  S.tab = tab;
  $$(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  render();
  window.scrollTo(0, 0);
}
function render() { ({ feed: renderFeed, crave: renderCrave, track: renderTrack, me: renderMe })[S.tab](); }

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------------- recipes ---------------- */
const allRecipes = () => { const mine = new Set(S.userRecipes.map(r => r.id)); return [...window.BUILTIN_RECIPES.map(r => ({ ...r, builtIn: true })).filter(r => !mine.has(r.id)), ...S.userRecipes].map(withLinks); };
const findRecipe = id => withLinks(S.userRecipes.find(r => r.id === id) || (b => b && { ...b, builtIn: true })(window.BUILTIN_RECIPES.find(r => r.id === id)) || MealDB.find(id));
function visibleRecipes() {
  return allRecipes().filter(r => !S.nope.has(r.id)).map(r => ({ r, j: judge(r, S.rules, S.flare, S.ing) })).filter(x => !x.j.blocked);
}
function recipeStats(id) {
  const ms = S.meals.filter(m => m.recipeId === id).sort((a, b) => b.at.localeCompare(a.at));
  const rated = ms.filter(m => m.stars);
  const sat = ms.filter(m => m.sit);
  return {
    meals: ms, count: ms.length,
    avg: rated.length ? rated.reduce((a, m) => a + m.stars, 0) / rated.length : null,
    satFine: sat.filter(m => m.sit === 3).length, satTotal: sat.length
  };
}

function photoIdFor(r) { return S.photoOverrides[r.id] || r.photoId || null; }
function media(r) {
  const h = r.hue ?? 28;
  const fb = `<div class="ph-fallback" style="--h:${+h || 28}">${esc(r.emoji || "🍽️")}</div>`;
  const pid = photoIdFor(r);
  if (pid && S.photoURL[pid]) return fb + `<img class="ph" src="${S.photoURL[pid]}" alt="">`;
  if (r.image) return fb + `<img class="ph${r.storeBought ? " pkg" : ""}" src="${esc(r.image)}" alt="" onerror="this.remove()" loading="lazy" referrerpolicy="no-referrer">`;
  if (r.builtIn) return fb + `<img class="ph" src="images/${esc(r.id)}.jpg" alt="" loading="lazy" onerror="if(!this.dataset.t){this.dataset.t=1;this.src='images/${esc(r.id)}.webp'}else{this.remove()}">`;
  return fb;
}

/* seeded shuffle so the feed feels fresh each day but doesn't jump around while scrolling */
function dailyShuffle(arr) { return seededShuffle(arr, Number(todayKey().replace(/-/g, ""))); }
function seededShuffle(arr, seed) {
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function cautionPills(j) {
  const ex = j.cautions.filter(c => c.includes("(exception)")).map(c => c.replace(" (exception)", "").replace(/^[^:]+:\s*/, ""));
  const small = j.cautions.filter(c => !c.includes("(exception)"));
  const out = [];
  if (ex.length) out.push(`<span class="pill">✅ your exception (${esc(ex.join(", "))})</span>`);
  if (small.length) out.push(`<span class="pill warn">⚠️ small amount: ${esc(small.join(", "))}</span>`);
  if (j.unsure && j.unsure.length) out.push(`<span class="pill warn">❓ not sure: ${esc(j.unsure.join(", "))}</span>`);
  return out.join("");
}
function pillsFor(r, j) {
  const p = [];
  if (j.loved) p.push(`<span class="pill love">💛 You love this</span>`);
  p.push(`<span class="pill">${r.storeBought ? "🛒 " + esc(r.brand || "Store-bought") : r.restaurant ? "🚗 " + esc(r.restaurant) : (EFFORT[r.effort] || "") + (r.time ? " · " + esc(r.time) : "")}</span>`);
  p.push(cautionPills(j));
  return p.join("");
}

/* ---------------- FEED ---------------- */
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Late night snack?" : h < 11 ? "Good morning" : h < 15 ? "Lunch time" : h < 20 ? "Dinner thoughts" : "Evening bites";
}
function flareChip() {
  return `<button class="flare-chip ${S.flare ? "on" : ""}" id="flareBtn">${S.flare ? "🔥 Flare mode ON" : "🔥 Flare mode"}</button>`;
}
function bindFlare() {
  const b = $("#flareBtn"); if (!b) return;
  b.onclick = async () => { S.flare = !S.flare; await DB.setKV("flare", S.flare); toast(S.flare ? "Flare mode on — gentle foods only" : "Flare mode off"); render(); };
}

function nudgesHTML() {
  const out = [];
  if (!S.checkins.find(c => c.date === todayKey()))
    out.push(`<button class="nudge" data-nudge="checkin"><span class="n-emoji">🫶</span><div><b>How's your tummy today?</b><span>10-second check-in</span></div><span class="go">›</span></button>`);
  const now = Date.now();
  const pend = S.meals.filter(m => !m.sit && now - new Date(m.at) > 2 * 36e5 && now - new Date(m.at) < 48 * 36e5)
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  if (pend)
    out.push(`<button class="nudge" data-nudge="sit" data-id="${pend.id}"><span class="n-emoji">🤔</span><div><b>How did ${esc(pend.name)} sit?</b><span>Helps spot what agrees with you</span></div><span class="go">›</span></button>`);
  return out.join("");
}
function bindNudges(root) {
  $$("[data-nudge]", root).forEach(b => b.onclick = () => {
    if (b.dataset.nudge === "checkin") openCheckin();
    else openSitLater(S.meals.find(m => m.id === b.dataset.id));
  });
}

function feedSeg() {
  return `<div class="seg" id="feedSeg"><button data-f="mine" class="${S.feedMode === "mine" ? "on" : ""}">💛 For you</button><button data-f="discover" class="${S.feedMode === "discover" ? "on" : ""}">🌍 Discover</button></div>`;
}
// Breakfast / Lunch / Dinner / Snacks chips: re-render but keep the chip row where her thumb is.
function bindMealtimeChips(rerender) {
  $$("#mtChips [data-mt]").forEach(b => b.onclick = () => {
    const row = $("#mtChips"), before = row.getBoundingClientRect().top;
    S.mealtime = b.dataset.mt; S.feedLimit = 50; S.disc.all = false;
    Promise.resolve(rerender()).then(() => { const r2 = $("#mtChips"); if (r2) window.scrollBy(0, r2.getBoundingClientRect().top - before); });
  });
}
function bindFeedSeg() { $$("#feedSeg button").forEach(b => b.onclick = () => { S.feedMode = b.dataset.f; render(); window.scrollTo(0, 0); }); }

function renderFeed() {
  if (S.feedMode === "discover") return renderDiscover();
  const items = visibleRecipes();
  const loved = items.filter(x => x.j.loved), rest = items.filter(x => !x.j.loved);
  // Recipes she's rated 4–5★ float up (stable within the daily shuffle); everything else stays mixed for variety.
  const starAvg = {}; S.meals.forEach(m => { if (m.recipeId && m.stars) (starAvg[m.recipeId] = starAvg[m.recipeId] || []).push(m.stars); });
  const fav = x => { const a = starAvg[x.r.id]; return a && a.reduce((p, q) => p + q, 0) / a.length >= 4 ? 1 : 0; };
  const up = arr => dailyShuffle(arr).sort((p, q) => fav(q) - fav(p));
  const ordered = [...up(loved), ...up(rest)].filter(x => fitsMealtime(x.r, S.mealtime));
  const mtNow = MEALTIMES.find(m => m.id === S.mealtime);
  $("#view").innerHTML = `
    <div class="top">
      <div><h1>${greeting()}${S.name ? ", " + esc(S.name) : ""}</h1><div class="sub">${dayPick(WORDS.sub)}</div></div>
      ${flareChip()}
    </div>
    ${streakChipHTML()}
    ${findBarHTML()}
    ${mealCounterHTML()}
    ${todayGridHTML()}
    ${hydrationHTML()}
    ${medNudgeHTML()}
    ${nudgesHTML()}
    ${buildCardHTML()}
    ${feedSeg()}
    ${mealtimeChipsHTML(S.mealtime)}
    <div class="feed">
      ${ordered.slice(0, S.feedLimit).map(({ r, j }) => `
        <div class="card" data-id="${esc(r.id)}">
          ${media(r)}
          <div class="shade"></div>
          <div class="meta"><h2>${esc(r.title)}</h2><div class="pills">${pillsFor(r, j)}</div></div>
          ${isKeeper(r.id) ? `<span class="keep-badge big">⭐ Keeper</span>` : tried(r.id) ? `<span class="keep-badge big tried">✅ Tried</span>` : ""}
          <button class="heart" data-fav="${esc(r.id)}" aria-label="Want to try">${S.favs.has(r.id) ? "❤️" : "🤍"}</button>
        </div>`).join("") || buddyEmpty(mtNow ? `No ${mtNow.label.toLowerCase()} recipes fit the current food rules.<br>Tap <b>All</b> to see everything.` : `Nothing fits the current food rules.${S.flare ? "<br>Try turning Flare mode off, or add more flare-safe recipes." : ""}`)}
    </div>
    ${ordered.length > S.feedLimit ? `<div class="feed-more" id="feedMore">Loading more… (${S.feedLimit} of ${ordered.length})</div>` : ordered.length > 50 ? `<div class="small-print" style="text-align:center;margin:16px 0">That's all ${ordered.length} — use 🔎 Find to search</div>` : ""}`;
  bindMealtimeChips(renderFeed);
  bindFlare(); bindNudges($("#view")); bindFeedSeg(); bindBuildBits(); bindHydration(); bindTodayGrid(); bindFindBar();
  $$("[data-medn]").forEach(b => b.onclick = openMeds);
  // load 50 more when she scrolls near the bottom
  const more = $("#feedMore");
  if (more && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); const y = window.scrollY; S.feedLimit += 50; renderFeed(); window.scrollTo(0, y); } }, { rootMargin: "800px" });
    io.observe(more);
  } else if (more) more.onclick = () => { S.feedLimit += 50; renderFeed(); };
  $$(".card").forEach(c => {
    let last = 0, timer;
    c.addEventListener("click", e => {
      if (e.target.closest("[data-fav]")) return;
      const now = Date.now();
      if (now - last < 300) { clearTimeout(timer); last = 0; favBurst(c); return; }
      last = now;
      timer = setTimeout(() => openRecipe(c.dataset.id), 280);
    });
  });
  $$("[data-fav]").forEach(b => b.onclick = e => { e.stopPropagation(); toggleFav(b.dataset.fav); b.textContent = S.favs.has(b.dataset.fav) ? "❤️" : "🤍"; });
}
/* ---------------- DISCOVER (TheMealDB) ---------------- */
async function renderDiscover() {
  const v = $("#view");
  const head = `<div class="top"><div><h1>Discover</h1><div class="sub">New ideas — already filtered to your rules</div></div>${flareChip()}</div>${feedSeg()}`;
  if (!MealDB.loaded) {
    v.innerHTML = head + `<div class="empty buddy">${mascot("happy", 84, "bounce")}<div>Loading recipes… <b id="dprog">0%</b><br><small>First time only — after this it works offline.</small></div></div>`;
    bindFlare(); bindFeedSeg();
    await MealDB.load(p => { const e = $("#dprog"); if (e) e.textContent = Math.round(p * 100) + "%"; });
    if (S.tab === "feed" && S.feedMode === "discover") renderDiscover();
    return;
  }
  const all = MealDB.loaded;
  if (!all.length) { v.innerHTML = head + `<div class="empty"><span class="big">📡</span>Couldn't reach the recipe library. Check the internet and try again.<div class="actions"><button class="btn" id="retry">Try again</button></div></div>`; bindFlare(); bindFeedSeg(); $("#retry").onclick = async () => { await MealDB.load(null, true); renderDiscover(); }; return; }
  const fits = all.map(r => ({ r, j: judge(r, S.rules, S.flare, S.ing) })).filter(x => !x.j.blocked);
  const cats = ["All", ...[...new Set(fits.map(x => x.r.category).filter(Boolean))].sort()];
  const q = S.disc.q.trim().toLowerCase();
  let shown = fits.filter(x => fitsMealtime(x.r, S.mealtime) && (S.disc.cat === "All" || x.r.category === S.disc.cat) && (!q || (x.r.title + " " + x.r.ingredients.join(" ") + " " + x.r.area).toLowerCase().includes(q)));
  if (S.disc.seed == null) S.disc.seed = Number(todayKey().replace(/-/g, ""));
  shown = seededShuffle(shown, S.disc.seed).sort((a, b) => b.j.loved - a.j.loved);
  const total = shown.length;
  const LIMIT = 60; const more = shown.length > LIMIT && !S.disc.all;
  if (more) shown = shown.slice(0, LIMIT);
  v.innerHTML = head + `
    <input class="input" id="dq" placeholder="🔎 Search (chicken, soup, rice…)" value="${esc(S.disc.q)}" style="margin-bottom:12px">
    ${mealtimeChipsHTML(S.mealtime)}
    <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;margin-bottom:10px">${cats.map(c => `<button class="chip ${S.disc.cat === c ? "on" : ""}" data-cat="${esc(c)}" style="white-space:nowrap">${esc(c)}</button>`).join("")}</div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px"><div class="small-print" style="margin:0">${total} of ${all.length} recipes fit your rules</div><button class="btn small" id="dShuffle">🔀 Shuffle</button></div>
    <div class="grid">${shown.map(({ r }) => tileHTML(r)).join("")}</div>
    ${more ? `<div class="actions"><button class="btn ghost" id="dmore">Show all ${total}</button></div>` : ""}
    ${total ? "" : buddyEmpty("Nothing matches that — try another word.")}
    <div class="small-print" style="text-align:center;margin-top:18px">Recipes & photos from <a href="https://www.themealdb.com" target="_blank" style="color:var(--ink-3)">TheMealDB</a> · food groups are auto-guessed, double-check them</div>`;
  bindFlare(); bindFeedSeg(); bindTiles(); bindMealtimeChips(renderDiscover);
  $$("[data-cat]").forEach(b => b.onclick = () => { S.disc.cat = b.dataset.cat; S.disc.all = false; renderDiscover(); });
  const dq = $("#dq"); let t;
  dq.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.disc.q = dq.value; S.disc.all = false; renderDiscover(); const n = $("#dq"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 350); };
  const dm = $("#dmore"); if (dm) dm.onclick = () => { S.disc.all = true; renderDiscover(); };
  $("#dShuffle").onclick = () => { S.disc.seed = Math.floor(Math.random() * 1e9); S.disc.all = false; renderDiscover(); window.scrollTo(0, 0); };
}

async function saveToMine(r) {
  const rec = { ...r, from: r.fromMealDB ? "TheMealDB" : r.from, createdAt: new Date().toISOString() };
  delete rec.fromMealDB; delete rec.builtIn;
  try { // keep a copy of the photo on the phone so it works offline
    const res = await fetch(r.image, { mode: "cors" });
    if (res.ok) { rec.photoId = await savePhoto(await res.blob()); }
  } catch (e) { /* fine — keeps using the web photo */ }
  await DB.put("recipes", rec);
  S.userRecipes = [...S.userRecipes.filter(x => x.id !== rec.id), rec];
  return rec;
}

function favBurst(card) {
  const id = card.dataset.id;
  if (!S.favs.has(id)) toggleFav(id);
  const b = document.createElement("div"); b.className = "burst"; b.textContent = "❤️"; card.appendChild(b);
  setTimeout(() => b.remove(), 750);
  const h = card.querySelector("[data-fav]"); if (h) h.textContent = "❤️";
}

/* ---------------- CRAVINGS ---------------- */
function renderCrave() {
  const sel = S.crave.moods;
  let items = visibleRecipes();
  if (sel.size) items = items.filter(({ r }) => [...sel].every(m => (r.moods || []).includes(m)));
  if (S.crave.effort === "quick") items = items.filter(({ r }) => r.effort === "quick" || r.effort === "order");
  if (S.crave.effort === "easy") items = items.filter(({ r }) => r.effort !== "project");
  items.sort((a, b) => (b.j.loved - a.j.loved));
  $("#view").innerHTML = `
    <div class="top"><div><h1>Cravings</h1><div class="sub">Tap what sounds good — mix and match</div></div>${flareChip()}</div>
    ${findBarHTML()}
    ${buildCardHTML()}
    ${snackCardHTML()}
    <div class="moods">${MOODS.map(m => `<button class="mood ${sel.has(m.id) ? "on" : ""}" data-mood="${m.id}" style="background:linear-gradient(150deg,${m.color},${m.color}55)"><span class="me">${m.emoji}</span>${m.label}</button>`).join("")}</div>
    <div class="seg" id="effortSeg">
      <button data-e="any" class="${S.crave.effort === "any" ? "on" : ""}">Any effort</button>
      <button data-e="easy" class="${S.crave.effort === "easy" ? "on" : ""}">Low energy</button>
      <button data-e="quick" class="${S.crave.effort === "quick" ? "on" : ""}">No energy ⚡</button>
    </div>
    <div class="grid">${items.map(({ r }) => tileHTML(r)).join("")}</div>
    ${items.length ? "" : buddyEmpty("No matches for that combo yet — try fewer moods.")}`;
  bindFlare(); bindBuildBits();
  $("#snackCard").onclick = openSnackFinder; bindFindBar();
  $$("[data-mood]").forEach(b => b.onclick = () => { const m = b.dataset.mood; sel.has(m) ? sel.delete(m) : sel.add(m); renderCrave(); });
  $$("#effortSeg button").forEach(b => b.onclick = () => { S.crave.effort = b.dataset.e; renderCrave(); });
  bindTiles();
}
function tileHTML(r) {
  return `<button class="tile" data-open="${esc(r.id)}">${media(r)}<div class="shade"></div><div class="t">${esc(r.title)}<small>${r.storeBought ? "🛒 " + esc(r.brand || "Store-bought") : (EFFORT[r.effort] || "") + (r.time ? " · " + esc(r.time) : "")}</small></div></button>`;
}
function bindTiles(root = document) { $$("[data-open]", root).forEach(t => t.onclick = () => openRecipe(t.dataset.open)); }

/* ---------------- sheets ---------------- */
/* How much room to leave at the top of the screen (clock / Dynamic Island).
   Uses the phone's own safe-area value; if a home-screen app reports 0 while drawing under the status bar,
   fall back to a 50px gap so nothing hides behind the clock. */
function measureTopGap() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px)";
  document.body.appendChild(probe);
  const inset = probe.getBoundingClientRect().height; probe.remove();
  const standalone = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const fullHeight = Math.abs(window.innerHeight - screen.height) < 4;
  const gap = inset >= 20 ? inset : (standalone && fullHeight && /iPhone|iPad/.test(navigator.userAgent) ? 50 : 0);
  document.documentElement.style.setProperty("--top-gap", gap + "px");
}
window.addEventListener("resize", () => measureTopGap());

function openSheet(html, { full = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-wrap";
  // Full-screen sheets: the ✕ lives OUTSIDE the scrolling panel, on its own layer — iPhone Safari can
  // otherwise draw the big recipe photo over a button inside a scrolling panel.
  wrap.innerHTML = full
    ? `<div class="sheet-bg"></div><div class="sheet full">${html}</div><button class="close-x full-x" aria-label="Close">✕</button>`
    : `<div class="sheet-bg"></div><div class="sheet"><div class="grabber"></div><button class="close-x" aria-label="Close">✕</button>${html}</div>`;
  $("#sheet-root").appendChild(wrap);
  document.body.style.overflow = "hidden";
  const close = () => { wrap.remove(); if (!$("#sheet-root").children.length) document.body.style.overflow = ""; };
  wrap.querySelector(".sheet-bg").onclick = close;
  wrap.querySelector(".close-x").onclick = close;
  wrap.close = close;
  return wrap;
}

/* ---------------- RECIPE DETAIL ---------------- */
function openRecipe(id) {
  const r = findRecipe(id); if (!r) return;
  const j = r.storeBought ? judgeSnack(r) : judge(r, S.rules, S.flare, S.ing);
  const st = recipeStats(id);
  const hitWords = j.cautions;
  const ingRow = ({ line: i, idx, text, step }) => {
    const lk = r.linked && r.linked[i];
    const brandBtn = r.restaurant || r.storeBought ? "" : `<button class="ing-link ${lk ? "on" : ""}" data-link="${idx}" aria-label="use my brand">🏷</button>`;
    const brandLine = lk ? `<small class="ing-brand">🏷 ${esc(productLabel(lk))}${lk.kcal100 ? "" : " · no calories on file"}</small>` : "";
    const hit = hitWords.some(t => recipeMatches({ title: "", ingredients: [i], groups: [] }, t));
    const c = canonIngredient(i), fm = c ? formOf(r, i) : "", e = c ? ((fm && S.ing[c + "|" + fm]) || S.ing[c]) : null, st = e ? e.status : null;
    return `<li class="${hit ? "hit" : ""} ${c ? "rateable" : ""}" ${c ? `data-rate="${esc(c)}" data-form="${fm}"` : ""}>${st ? `<span class="ing-dot">${ING_STATUS[st].e}</span>` : hit ? "⚠️ " : ""}<span class="ing-txt">${esc(text)}${step ? ` <button class="ing-step" data-step="${step}">step ${step}</button>` : ""}${brandLine}</span>${c ? `<span class="ing-tap">${st ? "" : "rate"}</span>` : ""}${brandBtn}</li>`;
  };
  const ingHTML = ingredientGroups(r).map(g => (g.section ? `<li class="ing-sec">${esc(prettySection(g.section))}</li>` : "") + g.items.map(ingRow).join("")).join("");
  const howTos = r.restaurant || r.storeBought ? "" : missingHowTo(r).map(howToHTML).join("");
  const statsLine = st.count
    ? `<div class="stats-line">Made <b>${st.count}×</b>${st.avg ? ` · <b>${st.avg.toFixed(1)}★</b> avg` : ""}${st.satTotal ? ` · sat well <b>${st.satFine}/${st.satTotal}</b> times` : ""}</div>` : "";
  const notes = st.meals.filter(m => m.stars || m.note || m.photoId).map(noteHTML).join("");
  const w = openSheet(`
    <div class="hero">${media(r)}<div class="shade"></div></div>
    <div class="rd">
      <h1>${esc(r.title)}${r.draft ? '<span class="sample-tag">DRAFT</span>' : ""}${r.builtIn ? "" : r.fromMealDB ? '<span class="sample-tag">THEMEALDB</span>' : r.storeBought ? '<span class="sample-tag">STORE-BOUGHT</span>' : r.restaurant ? '<span class="sample-tag">MY ORDER</span>' : '<span class="sample-tag">MY RECIPE</span>'}</h1>
      <div class="facts">${r.storeBought ? `${r.brand ? `<span>🏷 ${esc(r.brand)}</span>` : ""}${r.quantity ? `<span>📦 ${esc(r.quantity)}</span>` : ""}` : `<span>${r.restaurant ? "🚗 " + esc(r.restaurant) : EFFORT[r.effort] || ""}</span>${r.time && !r.restaurant ? `<span>⏱ ${esc(r.time)}</span>` : ""}${r.servings ? `<span>🍽 serves ${esc(r.servings)}</span>` : ""}`}${(() => { const k = showKcal() && kcalPerServing(r); return k ? `<span>🔥 ${k.estimated ? "≈ " : ""}${fmtKcal(k.kcal)} cal${r.servingLabel ? " per " + esc(r.servingLabel) : " / serving"}</span>${k.p != null ? `<span>💪 ${k.p}g protein · ${k.f}g fat · ${k.c}g carbs</span>` : ""}` : ""; })()}</div>
      <div class="pills">${(r.moods || []).map(m => { const mo = MOODS.find(x => x.id === m); return mo ? `<span class="pill">${mo.emoji} ${mo.label}</span>` : ""; }).join("")}${cautionPills(j)}</div>
      ${r.storeBought ? snackVerdictHTML(r, j) : ""}
      ${r.blurb ? `<div class="rd-blurb">${esc(r.blurb)}</div>` : ""}
      ${statsLine}
      <div class="actions">
        ${r.fromMealDB ? `<button class="btn" id="keepBtn">💛 Add to my recipes</button>` : `<button class="btn" id="favBtn">${S.favs.has(id) ? "❤️ Want to try" : "🤍 Want to try"}</button>`}
        <button class="btn primary" id="ateBtn">✅ I ate this</button>
      </div>
      <div class="rd-lists">
        <button class="chip ${isKeeper(id) ? "on" : ""}" id="keeperBtn">${isKeeper(id) ? "⭐ Keeper" : "☆ Keeper"}${keeperByRating(id) && !S.keepers.has(id) ? ` <span style="color:var(--ink-3)">· rated ${avgStars(id).toFixed(1)}★</span>` : ""}</button>
        <button class="chip ${isNope(id) ? "on" : ""}" id="nopeBtn">${isNope(id) ? "👎 Not for me · undo" : "👎 Not for me"}</button>
      </div>
      <div class="sec">${r.storeBought ? "Ingredients (from the label)" : r.restaurant ? "What's in it" : "Ingredients"} <span class="sec-hint">tap to rate${r.restaurant || r.storeBought ? "" : " · 🏷 = use my brand"}</span></div><ul class="ing">${ingHTML}</ul>
      ${(r.steps || []).length ? `<div class="sec">${r.restaurant ? "Ordering tips" : "Steps"}</div>${howTos}<ol class="steps">${r.steps.map((s, k) => `<li id="step-${k + 1}">${stepHTML(s)}</li>`).join("")}</ol>` : ""}
      ${r.tip ? `<div class="tipbox">💡 ${esc(r.tip)}</div>` : ""}
      ${(r.notes || []).length ? `<ul class="rd-notes">${r.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
      ${r.storage ? `<div class="small-print">🧊 <b>Storing leftovers:</b> ${esc(r.storage)}</div>` : ""}
      ${showKcal() && kcalPerServing(r)?.estimated ? `<div class="small-print">🔥 Calories are estimated from the ingredients using USDA food data${kcalPerServing(r).scanned ? ` and the labels of ${kcalPerServing(r).scanned} product${kcalPerServing(r).scanned === 1 ? "" : "s"} you picked` : ""}${kcalPerServing(r).rough ? " (some ingredients weren't recognized, so it may be low)" : ""}. Tap 🏷 on an ingredient to use your exact brand.${r.builtIn ? "" : " Or set an exact number with ✏️ Edit."}</div>` : ""}
      ${r.draft ? `<div class="small-print">📝 Draft recipe — not kitchen-tested yet. If you make it, rate it so the good ones rise to the top.</div>` : ""}
      ${notes ? `<div class="sec">My notes</div>${notes}` : ""}
      ${r.source || r.youtube ? `<div class="sec">Original</div><div class="actions" style="margin-top:0">${r.source ? `<a class="btn ghost" href="${esc(r.source)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">🔗 ${r.storeBought ? "Open Food Facts page" : "Recipe page"}</a>` : ""}${r.youtube ? `<a class="btn ghost" href="${esc(r.youtube)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">▶️ Video</a>` : ""}</div>` : ""}
      ${r.storeBought && (r.traces || []).length ? `<div class="small-print">🏷 <b>May contain:</b> ${esc(r.traces.join(", "))}</div>` : ""}
      ${r.credit ? `<div class="small-print">📖 ${esc(r.credit)}${r.storeBought ? " Labels change, so always check the package." : ""}</div>` : ""}
      ${r.fromMealDB ? `<div class="small-print">Food groups for this one were auto-guessed: ${(r.groups || []).map(g => GROUP_BY_ID[g]?.emoji + " " + GROUP_BY_ID[g]?.label).join(", ") || "none found"}. Adding it to your recipes lets you fix them.</div>` : ""}
      <div class="actions"><button class="btn ghost" id="shareBtn">📤 Share this recipe</button></div>
      ${r.fromMealDB ? "" : `<div class="sec">Photo</div>
      <label class="btn ghost" style="display:block;position:relative">📸 ${photoIdFor(r) ? "Change photo" : "Add my own photo"}<input type="file" accept="image/*" id="recPhoto" style="position:absolute;inset:0;opacity:0"></label>`}
      ${r.builtIn ? "" : `<div class="actions"><button class="btn" id="editBtn">✏️ Edit</button><button class="btn danger" id="delBtn">🗑 Delete</button></div>`}
    </div>`, { full: true });
  if (r.fromMealDB) $("#keepBtn", w).onclick = async () => { $("#keepBtn", w).textContent = "Saving…"; await saveToMine(r); S.favs.add(id); await DB.setKV("favs", [...S.favs]); w.close(); render(); toast("Added to your recipes 💛"); openRecipe(id); };
  else $("#favBtn", w).onclick = async () => { await toggleFav(id); $("#favBtn", w).textContent = "❤️ Want to try".replace("❤️", S.favs.has(id) ? "❤️" : "🤍"); render(); };
  $("#keeperBtn", w).onclick = async () => { await toggleKeeper(id); w.close(); render(); openRecipe(id); };
  $("#nopeBtn", w).onclick = async () => { const was = isNope(id); await toggleNope(id); render(); if (!was) w.close(); else { w.close(); openRecipe(id); } };
  $("#shareBtn", w).onclick = () => shareRecipe(r);
  $$("[data-link]", w).forEach(b => b.onclick = e => { e.stopPropagation(); openLinkIngredient(r, r.ingredients[+b.dataset.link], () => { w.close(); render(); openRecipe(id); }); });
  $$("[data-step]", w).forEach(b => b.onclick = e => {
    e.stopPropagation();
    const li = $("#step-" + b.dataset.step, w); if (!li) return;
    li.scrollIntoView({ behavior: "smooth", block: "center" });
    li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash");
  });
  $$("[data-rate]", w).forEach(li => li.onclick = () => openRateIngredient(li.dataset.rate, () => { w.close(); render(); openRecipe(id); }, li.dataset.form));
  $("#ateBtn", w).onclick = async () => { if (r.fromMealDB) { await saveToMine(r); render(); } openAte(findRecipe(id)); };
  if ($("#recPhoto", w)) $("#recPhoto", w).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const pid = await savePhoto(f);
    S.photoOverrides[r.id] = pid; await DB.setKV("photoOverrides", S.photoOverrides);
    w.close(); render(); openRecipe(id); toast("Looking good 📸");
  };
  if (!r.builtIn) {
    $("#editBtn", w).onclick = () => { w.close(); openRecipeEditor(r); };
    $("#delBtn", w).onclick = async () => {
      if (!confirm(`Delete "${r.title}"? Your meal history for it stays.`)) return;
      await DB.del("recipes", r.id); S.userRecipes = S.userRecipes.filter(x => x.id !== r.id);
      w.close(); render(); toast("Recipe deleted");
    };
  }
}
function noteHTML(m) {
  const d = new Date(m.at);
  return `<div class="note"><div class="nh"><span>${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span><span class="stars">${m.stars ? "★".repeat(m.stars) + "☆".repeat(5 - m.stars) : ""}</span></div>
    ${m.sit ? `<div style="font-size:13px;color:var(--ink-3)">Sat: ${SIT[m.sit].e} ${SIT[m.sit].t}</div>` : ""}
    ${m.note ? `<p>${esc(m.note)}</p>` : ""}${m.photoId && S.photoURL[m.photoId] ? `<img src="${S.photoURL[m.photoId]}" alt="">` : ""}</div>`;
}

/* ---------------- photos ---------------- */
async function shrink(file, max = 1400) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return new Promise(res => c.toBlob(res, "image/jpeg", 0.82));
}
async function savePhoto(file) {
  const blob = await shrink(file);
  const id = "p_" + uid();
  await DB.put("photos", { id, blob });
  S.photoURL[id] = URL.createObjectURL(blob);
  return id;
}

/* ---------------- I ATE THIS ---------------- */
const localInput = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
function groupChips(selected) {
  return `<div class="chips" id="groupChips">${FOOD_GROUPS.map(g => `<button type="button" class="chip ${selected.includes(g.id) ? "on" : ""}" data-g="${g.id}">${g.emoji} ${g.label}</button>`).join("")}</div>`;
}
function bindChips(root, sel = "#groupChips") { $$(sel + " .chip", root).forEach(c => c.onclick = () => c.classList.toggle("on")); }
const chosenGroups = root => $$("#groupChips .chip.on", root).map(c => c.dataset.g);

function openAte(recipe, existing, opts = {}) {
  const m = existing || { stars: 0, sit: 0, note: "", groups: recipe ? recipe.groups || [] : (opts.groups || []), at: new Date().toISOString(), name: opts.name || "", ingredients: opts.ingredients || [] };
  let stars = m.stars || 0, sit = m.sit || 0, photoFile = null;
  const per = recipe ? kcalPerServing(recipe) : null;
  let portion = m.portion || 1, kTouched = existing ? true : false;
  const PORTIONS = [[0.25, "A few bites"], [0.5, "Half"], [1, "One serving"], [1.5, "A bit more"], [2, "Seconds"]];
  const kStart = existing ? (m.kcal || "") : per ? Math.round(per.kcal * portion) : (opts.kcal || "");
  const w = openSheet(`
    <h2>${existing ? "Edit meal" : recipe ? "Nice! 🎉 " + esc(recipe.title) : "I ate something"}</h2>
    ${recipe ? "" : `<div class="field"><label>What did you eat?</label><input class="input" id="mName" placeholder="e.g. grandma's chicken soup" value="${esc(m.name || "")}"></div>
    <div class="field"><label>Main ingredients <span style="font-weight:600;color:var(--ink-3)">(optional, helps the lab tracker)</span></label><input class="input" id="mIngs" placeholder="chicken, rice, cream, cheese" value="${esc((m.ingredients || []).join(", "))}"></div>`}
    <div class="field"><label>When</label><input class="input" type="datetime-local" id="mAt" value="${localInput(m.at)}"></div>
    ${recipe ? `<div class="field"><label>How much did you eat?</label><div class="chips" id="portion">${PORTIONS.map(([v, t]) => `<button type="button" class="chip ${v === portion ? "on" : ""}" data-p="${v}">${t}</button>`).join("")}</div></div>` : ""}
    <div class="field" style="${showKcal() ? "" : "display:none"}"><label>Calories <span style="font-weight:600;color:var(--ink-3)">(${per ? (per.estimated ? "estimated — change it if you know better" : "from the label") : "optional"})</span></label>
      <input class="input" id="mKcal" inputmode="numeric" value="${kStart}" placeholder="${per ? "" : "e.g. 300 — leave blank if you don't know"}">${per ? `<div class="small-print" style="margin-top:4px">${per.estimated ? "≈ " : ""}${fmtKcal(per.kcal)} cal${per.p != null ? ` · ${per.p}g protein · ${per.f}g fat · ${per.c}g carbs` : ""} per ${recipe.servingLabel ? esc(recipe.servingLabel) : "serving"}</div>` : ""}
      ${per ? "" : `<div class="macro-in"><label>Protein<input class="input" id="mP" inputmode="decimal" value="${existing && m.p != null ? m.p : (opts.p ?? "")}" placeholder="g"></label><label>Fat<input class="input" id="mF" inputmode="decimal" value="${existing && m.f != null ? m.f : (opts.f ?? "")}" placeholder="g"></label><label>Carbs<input class="input" id="mC" inputmode="decimal" value="${existing && m.c != null ? m.c : (opts.c ?? "")}" placeholder="g"></label></div><div class="small-print" style="margin-top:4px">Optional — from the label, if you know them.</div>`}</div>
    <div class="field"><label>How was it?</label><div class="starpick" id="stars">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-s="${i}">★</button>`).join("")}</div></div>
    <div class="field"><label>How did it sit with you? <span style="font-weight:600;color:var(--ink-3)">(can answer later)</span></label>
      <div class="sitpick" id="sit">${[3, 2, 1].map(i => `<button type="button" data-v="${i}"><span>${SIT[i].e}</span>${SIT[i].t}</button>`).join("")}</div></div>
    <div class="field"><label>Notes</label><textarea class="input" id="mNote" placeholder="wish I added more garlic…">${esc(m.note || "")}</textarea></div>
    <div class="field"><label>Photo (optional)</label><label class="photo-pick" id="pp">${m.photoId && S.photoURL[m.photoId] ? `<img src="${S.photoURL[m.photoId]}">` : "📸 Snap or pick a photo"}<input type="file" accept="image/*" id="mPhoto"></label></div>
    ${recipe && !existing ? `<div class="field"><label class="chip" style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" id="usePhoto" ${photoIdFor(recipe) ? "" : "checked"}> Use my photo as this recipe's picture</label></div>` : ""}
    <div class="field"><label>What was in it? <span style="font-weight:600;color:var(--ink-3)">(powers the Tracker)</span></label>${groupChips(m.groups || [])}</div>
    <div class="actions">${existing ? `<button class="btn danger" id="mDel">🗑 Delete</button>` : ""}<button class="btn primary" id="mSave">Save</button></div>`);
  const paintStars = () => $$("#stars button", w).forEach(b => b.classList.toggle("on", +b.dataset.s <= stars));
  const paintSit = () => $$("#sit button", w).forEach(b => b.classList.toggle("on", +b.dataset.v === sit));
  $$("#stars button", w).forEach(b => b.onclick = () => { stars = +b.dataset.s === stars ? 0 : +b.dataset.s; paintStars(); });
  $$("#sit button", w).forEach(b => b.onclick = () => { sit = +b.dataset.v === sit ? 0 : +b.dataset.v; paintSit(); });
  paintStars(); paintSit(); bindChips(w);
  $$("#portion .chip", w).forEach(b => b.onclick = () => {
    portion = +b.dataset.p; $$("#portion .chip", w).forEach(x => x.classList.toggle("on", x === b));
    if (per && (!kTouched || existing)) { $("#mKcal", w).value = Math.round(per.kcal * portion); }
  });
  $("#mKcal", w).oninput = () => { kTouched = true; };
  const ingBox = $("#mIngs", w);
  if (ingBox) ingBox.addEventListener("change", () => {   // auto-tick food groups from what was typed
    const gs = guessGroups(ingBox.value.split(",").map(x => x.trim()).filter(Boolean));
    $$("#groupChips .chip", w).forEach(c => { if (gs.includes(c.dataset.g)) c.classList.add("on"); });
  });
  $("#mPhoto", w).onchange = e => { photoFile = e.target.files[0]; if (photoFile) $("#pp", w).firstChild.replaceWith(Object.assign(document.createElement("img"), { src: URL.createObjectURL(photoFile) })); };
  if (existing) $("#mDel", w).onclick = async () => { if (!confirm("Delete this meal?")) return; await DB.del("meals", m.id); S.meals = S.meals.filter(x => x.id !== m.id); w.close(); render(); };
  $("#mSave", w).onclick = async () => {
    const name = recipe ? recipe.title : ($("#mName", w)?.value.trim() || m.name);
    if (!name) { toast("What did you eat? 🙂"); return; }
    const meal = { ...m, id: m.id || uid(), recipeId: recipe ? recipe.id : (m.recipeId || null), name, at: new Date($("#mAt", w).value).toISOString(), stars, sit: sit || null, note: $("#mNote", w).value.trim(), groups: chosenGroups(w) };
    const kv = parseInt(($("#mKcal", w).value || "").replace(/[^\d]/g, ""), 10);
    meal.kcal = kv > 0 && kv < 10000 ? kv : null;
    if (recipe) meal.portion = portion;
    if (per && per.p != null) {
      // macros follow the portion; if she typed her own calories, scale them to match
      const auto = per.kcal * portion, k = meal.kcal && auto ? meal.kcal / auto : 1;
      meal.p = Math.round(per.p * portion * k); meal.f = Math.round(per.f * portion * k); meal.c = Math.round(per.c * portion * k);
    } else if ($("#mP", w)) {
      const g = id => { const v = parseFloat(($("#" + id, w).value || "").replace(",", ".")); return v >= 0 && v < 1000 ? Math.round(v) : null; };
      meal.p = g("mP"); meal.f = g("mF"); meal.c = g("mC");
    }
    if (ingBox) meal.ingredients = ingBox.value.split(",").map(x => x.trim()).filter(Boolean);
    if (photoFile) {
      meal.photoId = await savePhoto(photoFile);
      if (recipe && $("#usePhoto", w)?.checked) { S.photoOverrides[recipe.id] = meal.photoId; await DB.setKV("photoOverrides", S.photoOverrides); }
    }
    const before = platesToday();
    await DB.put("meals", meal);
    S.meals = [...S.meals.filter(x => x.id !== meal.id), meal];
    $$(".sheet-wrap").forEach(x => x.remove()); document.body.style.overflow = "";
    render();
    if (existing) toast("Updated");
    else if (dayKey(meal.at) === todayKey()) celebrateMeal(before);
    else toast(pick(WORDS.logged));
    if (meal.sit === 1 && !(existing && existing.sit === 1)) openSuspect(meal);
  };
}
function openSitLater(meal) {
  if (!meal) return;
  const w = openSheet(`<h2>How did ${esc(meal.name)} sit?</h2>
    <div class="sitpick" id="sit">${[3, 2, 1].map(i => `<button data-v="${i}"><span>${SIT[i].e}</span>${SIT[i].t}</button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" id="moreBtn">Edit everything</button></div>`);
  $$("#sit button", w).forEach(b => b.onclick = async () => {
    meal.sit = +b.dataset.v; await DB.put("meals", meal); w.close(); render(); toast("Got it — thanks!");
    if (meal.sit === 1) openSuspect(meal);
  });
  $("#moreBtn", w).onclick = () => { w.close(); openAte(meal.recipeId ? findRecipe(meal.recipeId) : null, meal); };
}

/* ---------------- CHECK-IN ---------------- */
function openCheckin(existing) {
  const date = existing ? existing.date : todayKey();
  const c = existing || S.checkins.find(x => x.date === date) || { date, feel: 0, pain: 0, energy: 0, bathroom: null, note: "" };
  let feel = c.feel, energy = c.energy, bath = c.bathroom;
  const w = openSheet(`
    <h2>Daily check-in</h2>
    <div class="field"><label>Day</label><input class="input" type="date" id="cDate" value="${c.date}"></div>
    <div class="field"><label>How's your tummy overall?</label><div class="feelpick" id="feel">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-v="${i}"><span>${FEEL[i].e}</span>${FEEL[i].t}</button>`).join("")}</div></div>
    <div class="field"><label>🚽 Bathroom trips today</label><div class="stepper"><button type="button" id="bMinus">−</button><b id="bVal">${bath ?? "–"}</b><button type="button" id="bPlus">＋</button></div><div class="small-print" style="margin-top:4px">One of the main things GI doctors ask about.</div></div>
    <div class="field"><label>Pain level: <b id="painV">${c.pain}</b> / 10</label><input type="range" class="range" min="0" max="10" value="${c.pain}" id="cPain"><div class="range-row"><span>none</span><span>worst</span></div></div>
    <div class="field"><label>Energy</label><div class="feelpick" id="energy">${["🪫", "😴", "😐", "💪", "⚡"].map((e, i) => `<button type="button" data-v="${i + 1}"><span>${e}</span>${["Empty", "Low", "Okay", "Good", "Great"][i]}</button>`).join("")}</div></div>
    <div class="field"><label>Anything else?</label><textarea class="input" id="cNote" placeholder="stressful day, slept bad, started new med…">${esc(c.note)}</textarea></div>
    <div class="actions">${existing ? `<button class="btn danger" id="cDel">🗑 Delete</button>` : ""}<button class="btn primary" id="cSave">Save</button></div>`);
  const paint = (id, v) => $$(`#${id} button`, w).forEach(b => b.classList.toggle("on", +b.dataset.v === v));
  $$("#feel button", w).forEach(b => b.onclick = () => { feel = +b.dataset.v; paint("feel", feel); });
  $$("#energy button", w).forEach(b => b.onclick = () => { energy = +b.dataset.v; paint("energy", energy); });
  paint("feel", feel); paint("energy", energy);
  $("#cPain", w).oninput = e => $("#painV", w).textContent = e.target.value;
  $("#bMinus", w).onclick = () => { bath = Math.max(0, (bath ?? 1) - 1); $("#bVal", w).textContent = bath; };
  $("#bPlus", w).onclick = () => { bath = (bath ?? 0) + 1; $("#bVal", w).textContent = bath; };
  if (existing) $("#cDel", w).onclick = async () => { if (!confirm("Delete this check-in?")) return; await DB.del("checkins", c.id); S.checkins = S.checkins.filter(x => x.id !== c.id); w.close(); render(); };
  $("#cSave", w).onclick = async () => {
    if (!feel) { toast("Pick how your tummy feels 🙂"); return; }
    const d = $("#cDate", w).value || todayKey();
    const old = S.checkins.find(x => x.date === d);
    const rec = { id: old ? old.id : (c.id || uid()), date: d, feel, pain: +$("#cPain", w).value, energy: energy || null, bathroom: bath, note: $("#cNote", w).value.trim() };
    if (c.id && c.id !== rec.id) await DB.del("checkins", c.id);
    await DB.put("checkins", rec);
    S.checkins = [...S.checkins.filter(x => x.id !== rec.id && x.id !== c.id), rec];
    w.close(); render(); celebrateCheckin();
  };
}

/* ---------------- LABS ---------------- */
function openLab(existing) {
  const l = existing || { date: todayKey(), test: "CRP", value: "", unit: "mg/L", note: "" };
  const known = LAB_TESTS.some(t => t.id === l.test);
  const w = openSheet(`
    <h2>Lab result</h2>
    <div class="field"><label>Date of the test</label><input class="input" type="date" id="lDate" value="${l.date}"></div>
    <div class="field"><label>Test</label><select class="input" id="lTest">${LAB_TESTS.map(t => `<option ${(known ? l.test : "Other") === t.id ? "selected" : ""}>${t.id}</option>`).join("")}</select></div>
    <div class="field" id="otherWrap" style="${known && l.test !== "Other" ? "display:none" : ""}"><label>Test name</label><input class="input" id="lOther" value="${known ? "" : esc(l.test)}" placeholder="e.g. Vitamin D"></div>
    <div class="row"><div class="field"><label>Result</label><input class="input" id="lVal" inputmode="decimal" value="${esc(l.value)}" placeholder="e.g. 4.2"></div>
    <div class="field"><label>Unit</label><input class="input" id="lUnit" value="${esc(l.unit)}"></div></div>
    <div class="field"><label>Notes</label><input class="input" id="lNote" value="${esc(l.note)}" placeholder="what the doctor said…"></div>
    <div class="actions">${existing ? `<button class="btn danger" id="lDel">🗑 Delete</button>` : ""}<button class="btn primary" id="lSave">Save</button></div>`);
  $("#lTest", w).onchange = e => { const t = LAB_TESTS.find(x => x.id === e.target.value); $("#lUnit", w).value = t.unit; $("#otherWrap", w).style.display = t.id === "Other" ? "" : "none"; };
  if (existing) $("#lDel", w).onclick = async () => { if (!confirm("Delete this result?")) return; await DB.del("labs", l.id); S.labs = S.labs.filter(x => x.id !== l.id); w.close(); render(); };
  $("#lSave", w).onclick = async () => {
    const v = parseFloat($("#lVal", w).value.replace(",", "."));
    if (isNaN(v)) { toast("Enter the number from the result"); return; }
    let test = $("#lTest", w).value; if (test === "Other") test = $("#lOther", w).value.trim() || "Other";
    const rec = { id: l.id || uid(), date: $("#lDate", w).value || todayKey(), test, value: v, unit: $("#lUnit", w).value.trim(), note: $("#lNote", w).value.trim() };
    await DB.put("labs", rec);
    S.labs = [...S.labs.filter(x => x.id !== rec.id), rec];
    w.close(); render(); toast("Saved 🧪");
  };
}

/* ---------------- RECIPE EDITOR ---------------- */
function openRecipeEditor(existing, opts = {}) {
  const r = existing || opts.prefill && { title: "", emoji: "🍽️", moods: [], effort: "easy", time: "", servings: "", groups: [], ingredients: [], steps: [], tip: "", hue: 25, ...opts.prefill } || { title: "", emoji: "🍽️", moods: [], effort: "easy", time: "", servings: "", groups: [], ingredients: [], steps: [], tip: "", hue: Math.floor(Math.random() * 50) + 5 };
  const rest = !!(opts.restaurant || r.restaurant);
  let effort = rest ? "order" : r.effort, photoFile = opts.photoBlob || null;
  const w = openSheet(`
    <h2>${existing ? (r.restaurant ? "Edit order" : "Edit recipe") : opts.prefill ? "Imported! Check it over" : rest ? "Restaurant order 🚗" : "New recipe"}</h2>
    ${rest ? `<div class="small-print" style="margin:-6px 0 14px">Save something you order out, so you can log it in one tap and the Tracker knows what was in it. Tip: most chains post ingredient lists on their website — they can change, so double-check now and then.</div>` : ""}
    ${opts.notice ? `<div class="warnbox">${opts.notice}</div>` : ""}
    <div class="field"><label class="photo-pick" id="pp">${r.photoId && S.photoURL[r.photoId] ? `<img src="${S.photoURL[r.photoId]}">` : photoFile ? `<img src="${URL.createObjectURL(photoFile)}">` : r.image ? `<img src="${esc(r.image)}">` : "📸 Add a photo of it"}<input type="file" accept="image/*" id="rPhoto"></label></div>
    <div class="row"><div class="field" style="flex:0 0 80px"><label>Emoji</label><input class="input" id="rEmoji" value="${esc(r.emoji)}" style="text-align:center;font-size:24px;padding:9px"></div>
    <div class="field"><label>${rest ? "What you order" : "Name"}</label><input class="input" id="rTitle" value="${esc(r.title)}" placeholder="${rest ? "8-count nuggets" : "Mom's chicken & dumplings"}"></div></div>
    ${rest ? `<div class="field"><label>Restaurant</label><input class="input" id="rRest" value="${esc(r.restaurant || "")}" placeholder="Chick-fil-A"></div>` : ""}
    ${rest ? "" : `<button type="button" class="btn small" id="rPasteTxt" style="margin:0 0 14px">📋 Paste recipe text</button>`}
    <div class="field"><label>Vibe</label><div class="chips" id="moodChips">${MOODS.map(m => `<button type="button" class="chip ${r.moods.includes(m.id) ? "on" : ""}" data-m="${m.id}">${m.emoji} ${m.label}</button>`).join("")}</div></div>
    <div class="field" style="${rest ? "display:none" : ""}"><label>Effort</label><div class="seg" id="effSeg">${Object.entries(EFFORT).filter(([k]) => k !== "order" || effort === "order").map(([k, v]) => `<button type="button" data-e="${k}" class="${effort === k ? "on" : ""}">${v}</button>`).join("")}</div></div>
    <div class="row"><div class="field"><label>Time</label><input class="input" id="rTime" value="${esc(r.time)}" placeholder="20 min"></div>
    <div class="field"><label>Serves</label><input class="input" id="rServ" inputmode="numeric" value="${esc(r.servings)}" placeholder="2"></div></div>
    <div class="field"><label>Calories per serving <span style="font-weight:600;color:var(--ink-3)">(optional — blank = estimate it)</span></label><input class="input" id="rKcal" inputmode="numeric" value="${r.kcal && !r.kcalEstimated ? r.kcal : ""}" placeholder="${(() => { const k = r.ingredients.length && kcalPerServing({ ...r, kcal: null }); return k ? "≈ " + k.kcal + " estimated" : "e.g. 450"; })()}"></div>
    <div id="warns"></div>
    <div class="field"><label>${rest ? "What's in it — one per line" : "Ingredients — one per line"}</label><textarea class="input" id="rIng" rows="6" placeholder="2 cups white rice&#10;1 chicken breast">${esc(r.ingredients.join("\n"))}</textarea>
      ${rest ? "" : `<button type="button" class="btn small" id="rScan" style="margin-top:8px">📷 Scan an ingredient</button> <span class="small-print" id="rScanN">${Object.keys(r.linked || {}).length ? Object.keys(r.linked).length + " scanned" : ""}</span>`}</div>
    <div class="field"><label>${rest ? "How you order it / tips (optional)" : "Steps — one per line"}</label><textarea class="input" id="rSteps" rows="6">${esc(r.steps.join("\n"))}</textarea></div>
    <div class="field"><label>Tip (optional)</label><input class="input" id="rTip" value="${esc(r.tip)}"></div>
    <div class="field"><label>Good for</label><div class="chips" id="mtPick">${(mt => MEALTIMES.map(m => `<button type="button" class="chip ${mt.includes(m.id) ? "on" : ""}" data-mtp="${m.id}">${m.emoji} ${m.short || m.label}</button>`).join(""))(r.title ? mealTypesOf(r) : [])}</div></div>
    <div class="field"><label>Food groups in it</label>${groupChips(r.groups)}</div>
    <div class="actions"><button class="btn primary" id="rSave">Save recipe</button></div>`);
  const edLinks = { ...(r.linked || {}) };
  if ($("#rPasteTxt", w)) $("#rPasteTxt", w).onclick = () => openPasteRecipe(p => {
    if (p.ingredients.length) $("#rIng", w).value = p.ingredients.join("\n");
    if (p.steps.length) $("#rSteps", w).value = p.steps.join("\n");
    if (p.servings && !$("#rServ", w).value.trim()) $("#rServ", w).value = p.servings;
    if (p.time && !$("#rTime", w).value.trim()) $("#rTime", w).value = p.time;
    if (p.title && !$("#rTitle", w).value.trim()) $("#rTitle", w).value = p.title;
    $("#rIng", w).dispatchEvent(new Event("input"));
    toast("Filled in ✨ give it a quick look");
  });
  if ($("#rScan", w)) $("#rScan", w).onclick = () => scanIntoEditor($("#rIng", w), edLinks, () => { $("#rScanN", w).textContent = Object.keys(edLinks).length + " scanned"; $("#rIng", w).dispatchEvent(new Event("input")); });
  bindChips(w); bindChips(w, "#moodChips"); bindChips(w, "#mtPick");
  $$("#effSeg button", w).forEach(b => b.onclick = () => { effort = b.dataset.e; $$("#effSeg button", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#rPhoto", w).onchange = e => { photoFile = e.target.files[0]; if (photoFile) $("#pp", w).firstChild.replaceWith(Object.assign(document.createElement("img"), { src: URL.createObjectURL(photoFile) })); };
  const lines = id => $(id, w).value.split("\n").map(s => s.trim()).filter(Boolean);
  const checkWarn = () => {
    const ws = warningsFor({ title: $("#rTitle", w).value, ingredients: lines("#rIng"), groups: chosenGroups(w) }, S.rules);
    const tierName = Object.fromEntries(RULE_TIERS.map(t => [t.id, t.label.toLowerCase()]));
    $("#warns", w).innerHTML = ws.length ? `<div class="warnbox">⚠️ Heads up — this has ${ws.map(x => `<b>${esc(x.term)}</b> (${tierName[x.tier]})`).join(", ")}</div>` : "";
  };
  ["#rIng", "#rTitle"].forEach(id => $(id, w).addEventListener("input", checkWarn));
  $("#groupChips", w).addEventListener("click", () => setTimeout(checkWarn));
  checkWarn();
  $("#rSave", w).onclick = async () => {
    const title = $("#rTitle", w).value.trim();
    if (!title) { toast("Give it a name 🙂"); return; }
    const rec = { ...r, id: r.id || "u_" + uid(), title, emoji: $("#rEmoji", w).value.trim() || "🍽️",
      moods: $$("#moodChips .chip.on", w).map(c => c.dataset.m), effort, time: $("#rTime", w).value.trim(), servings: $("#rServ", w).value.trim(), kcal: (k => k > 0 && k < 10000 ? k : null)(parseInt(($("#rKcal", w).value || "").replace(/[^\d]/g, ""), 10)), kcalEstimated: false,
      ingredients: lines("#rIng"), linked: Object.fromEntries(Object.entries(edLinks).filter(([l]) => lines("#rIng").includes(l))), steps: lines("#rSteps"), tip: $("#rTip", w).value.trim(), groups: chosenGroups(w), createdAt: r.createdAt || new Date().toISOString() };
    const mtSel = $$("#mtPick .chip.on", w).map(c => c.dataset.mtp);
    if (mtSel.length) rec.mealTypes = mtSel; else delete rec.mealTypes;
    if (!rec.storeBought) delete rec.matchExtra;   // rule-check text from linked products is rebuilt on the fly
    delete rec.builtIn;
    if (rest) { rec.restaurant = ($("#rRest", w)?.value || "").trim() || "Restaurant"; rec.effort = "order"; rec.time = ""; rec.emoji = rec.emoji === "🍽️" ? "🚗" : rec.emoji; }
    if (photoFile) rec.photoId = await savePhoto(photoFile);
    await DB.put("recipes", rec);
    S.userRecipes = [...S.userRecipes.filter(x => x.id !== rec.id), rec];
    w.close(); render(); toast(rest ? "Order saved 🚗" : "Recipe saved 👩‍🍳"); openRecipe(rec.id);
  };
}

/* ---------------- ADD MENU ---------------- */
function openAddMenu() {
  const w = openSheet(`<h2>Add</h2><div class="addmenu">
    <button data-a="ate"><span class="ae">🍽️</span><b>I ate something</b><small>Search your recipes, or log anything</small></button>
    <button data-a="checkin"><span class="ae">🫶</span><b>Daily check-in</b><small>Tummy, pain, energy</small></button>
    <button data-a="recipe"><span class="ae">👩‍🍳</span><b>New recipe</b><small>Save your own + a photo</small></button>
    <button data-a="lab"><span class="ae">🧪</span><b>Lab result</b><small>CRP, calprotectin…</small></button>
    <button data-a="import"><span class="ae">📌</span><b>Import from a link</b><small>Pinterest pin or any recipe website</small></button>
    <button data-a="snack"><span class="ae">🛒</span><b>Check a store snack</b><small>Read a label against your rules</small></button>
    <button data-a="build" style="grid-column:1 / -1"><span class="ae">🎲</span><b>Build me a meal</b><small>Can't think of anything? One tap.</small></button>
    <button data-a="med"><span class="ae">💊</span><b>Took a med</b><small>Pill, shot or infusion</small></button>
    <button data-a="order"><span class="ae">🚗</span><b>Restaurant order</b><small>Save what you get when you eat out</small></button>
    <button data-a="drink"><span class="ae">💧</span><b>Drink</b><small>Water, rehydration, other</small></button>
    <button data-a="weight"><span class="ae">⚖️</span><b>Weight</b><small>For your doctor's trend chart</small></button>
    <button data-a="shared" style="grid-column:1 / -1"><span class="ae">📥</span><b>Add a shared recipe</b><small>Someone sent you a recipe link</small></button></div>`);
  $$("[data-a]", w).forEach(b => b.onclick = () => {
    w.close();
    ({ ate: () => openFind({ log: true }), checkin: () => openCheckin(), recipe: () => openRecipeEditor(), lab: () => openLab(), import: () => openImport(), order: () => openRecipeEditor(null, { restaurant: true }), build: () => openBuilder(), med: () => openTookPicker(), snack: () => openSnackFinder(), drink: () => openAddDrink(), weight: () => openWeight(), shared: () => openAddShared() })[b.dataset.a]();
  });
}

/* ---------------- IMPORT FROM LINK ---------------- */
function openImport(prefillUrl = "") {
  const proxy = (window.APP_CONFIG && window.APP_CONFIG.importProxy || "").replace(/\/$/, "");
  const w = openSheet(`<h2>Import from a link 📌</h2>
    ${proxy ? "" : `<div class="warnbox">The link importer isn't set up on this copy of the app yet (see the Cloudflare step in the README).</div>`}
    <div class="small-print" style="margin:-6px 0 14px">In Pinterest: open the pin → Share → <b>Copy link</b>. Then paste it here. Recipe-site links work too.</div>
    <div class="field"><div class="row" style="gap:8px"><input class="input" id="iUrl" placeholder="https://pin.it/…" value="${esc(prefillUrl)}" inputmode="url" autocapitalize="off" autocorrect="off" style="flex:1">
    <button class="btn small" id="iPaste" style="flex:0 0 auto">Paste</button></div></div>
    <div id="iMsg"></div>
    <div class="actions"><button class="btn primary" id="iGo">Grab the recipe</button></div>
    <div class="small-print" style="text-align:center;margin-top:14px">Site won't share it? <button class="btn small" id="iText" style="margin-left:6px">📋 Paste recipe text instead</button></div>`);
  $("#iText", w).onclick = () => { w.close(); openPasteRecipe(p => {
    const groups = guessGroups(p.ingredients, p.steps.join(" "));
    openRecipeEditor(null, { prefill: { title: p.title, ingredients: p.ingredients, steps: p.steps, time: p.time, servings: p.servings, groups,
      moods: guessMoods(p.title, p.ingredients, "", groups), effort: guessEffort(p.ingredients, p.steps), from: "paste" },
      notice: "Sorted from your pasted text. Give the name, ingredients and food groups a quick check." });
  }); };
  $("#iPaste", w).onclick = async () => { try { $("#iUrl", w).value = (await navigator.clipboard.readText()).trim(); } catch (e) { toast("Long-press the box and tap Paste"); } };
  $("#iGo", w).onclick = async () => {
    const url = ($("#iUrl", w).value.match(/https?:\/\/\S+/) || [""])[0];
    if (!url) { toast("Paste a link first"); return; }
    if (!proxy) { toast("Importer not set up yet"); return; }
    const btn = $("#iGo", w); btn.textContent = "Grabbing… 🍳"; btn.disabled = true;
    $("#iMsg", w).innerHTML = "";
    try {
      const res = await fetch(proxy + "/?url=" + encodeURIComponent(url));
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "couldn't read that page");
      let photoBlob = null;
      if (data.image) { try { const ir = await fetch(proxy + "/?img=" + encodeURIComponent(data.image)); if (ir.ok) photoBlob = await ir.blob(); } catch (e) {} }
      const groups = guessGroups(data.ingredients || [], (data.steps || []).join(" "));
      const prefill = {
        title: data.title || "", ingredients: data.ingredients || [], steps: data.steps || [],
        time: data.time || "", servings: data.servings || "", source: data.source || url,
        groups, moods: guessMoods(data.title || "", data.ingredients || [], "", groups),
        effort: guessEffort(data.ingredients || [], data.steps || []), from: data.site || "link"
      };
      w.close();
      openRecipeEditor(null, { prefill, photoBlob, notice: data.partial
        ? `Got the name and photo, but that page didn't share the full recipe. ${data.source || url ? `<a href="${esc(data.source || url)}" target="_blank" rel="noopener">Open the original</a>, copy the recipe text, then tap <b>📋 Paste recipe text</b> below.` : "Copy the recipe text from the page, then tap <b>📋 Paste recipe text</b> below."}`
        : `Pulled from <b>${esc(data.site || "the web")}</b>. Food groups were auto-guessed. Give them a quick check.` });
    } catch (e) {
      btn.textContent = "Grab the recipe"; btn.disabled = false;
      $("#iMsg", w).innerHTML = `<div class="warnbox">Couldn't grab that one (${esc(e.message)}). Tip: on the pin, tap through to the actual website and copy <i>that</i> link instead.</div>`;
    }
  };
}

/* ---------------- TRACKER ---------------- */
function rangeDays(n) { const out = []; for (let i = n - 1; i >= 0; i--) out.push(addDays(todayKey(), -i)); return out; }
function renderTrack() {
  const n = S.trackRange, days = rangeDays(n), from = days[0];
  const cis = S.checkins.filter(c => c.date >= from);
  const meals = S.meals.filter(m => dayKey(m.at) >= from);
  const rated = meals.filter(m => m.stars);
  const avgFeel = cis.length ? cis.reduce((a, c) => a + c.feel, 0) / cis.length : null;
  const ins = computeInsights(S.meals, S.checkins, n);
  const rows = ins.groups.map(g => ({ ...g, label: GROUP_BY_ID[g.id]?.label || g.id, emoji: GROUP_BY_ID[g.id]?.emoji || "•" }));
  // heads-up: something trending rough in the last 2 weeks
  const recent = computeInsights(S.meals, S.checkins, 14).groups.filter(g => g.diff <= -0.75).sort((a, b) => a.diff - b.diff)[0];
  const tests = [...new Set(S.labs.map(l => l.test))];

  $("#view").innerHTML = `
    <div class="top"><div><h1>Tracker</h1><div class="sub">How food and feeling line up</div></div></div>
    <div class="seg" id="rangeSeg">${[14, 30, 90].map(d => `<button data-r="${d}" class="${n === d ? "on" : ""}">${d} days</button>`).join("")}</div>
    <div class="kpis">
      <div class="kpi"><b>${avgFeel ? FEEL[Math.round(avgFeel)].e + " " + avgFeel.toFixed(1) : "–"}</b><span>Avg tummy</span></div>
      <div class="kpi"><b>${meals.length}</b><span>Meals logged</span></div>
      <div class="kpi"><b>${rated.length ? (rated.reduce((a, m) => a + m.stars, 0) / rated.length).toFixed(1) + "★" : "–"}</b><span>Avg rating</span></div>
    </div>
    ${recent ? `<div class="heads">👀 <b>Heads-up:</b> the last 2 weeks, days with <b>${GROUP_BY_ID[recent.id]?.emoji} ${GROUP_BY_ID[recent.id]?.label}</b> have been rougher than usual (${recent.n} meals). Might be worth watching — or mentioning to your doctor.</div>` : ""}
    <div class="panel"><h3>How I've been feeling</h3><div class="ps">Daily tummy check-in · 1 = rough, 5 = great · tap the chart</div><div id="feelChart"></div>
      ${tableHTML(cis.sort((a, b) => a.date.localeCompare(b.date)).map(c => [Charts.fmtDay(c.date), FEEL[c.feel].e + " " + c.feel, c.pain + "/10", c.bathroom ?? "–"]), ["Day", "Tummy", "Pain", "Bathroom"])}</div>
    <div class="panel"><h3>Pain</h3><div class="ps">0 = none, 10 = worst</div><div id="painChart"></div></div>
    <div class="panel"><h3>🚽 Bathroom trips</h3><div class="ps">Per day, from your check-ins</div><div id="bathChart"></div></div>
    ${showKcal() && meals.some(m => m.p != null) ? macroPanelHTML(meals, days) : ""}
    ${showKcal() && meals.some(m => m.kcal) ? `<div class="panel"><h3>🔥 Calories</h3><div class="ps">Per day, from meals with a calorie number${S.kcalGoal ? ` · goal ${fmtKcal(S.kcalGoal)}` : ""}</div><div id="kcalChart"></div></div>` : ""}
    <div class="panel"><h3>💧 Drinks</h3><div class="ps">Fluid oz a day (1 cup = 8 oz) · goal ${hydGoalNorm().oz} oz</div><div id="waterChart"></div></div>
    <div class="panel"><h3>⚖️ Weight</h3><div class="ps">${S.weights.length ? `All weigh-ins · ${wtUnit()}` : "Optional — log weigh-ins to see the trend"}</div><div id="wtChart"></div>
      ${S.weights.length ? `<div class="wt-list">${S.weights.slice(-4).reverse().map(x => `<button class="chip" data-wt="${x.id}">${Charts.fmtDay(x.date)} · ${x.value} ${x.unit}</button>`).join("")}</div>` : ""}
      <div class="actions" style="margin-bottom:0"><button class="btn ghost" id="addWt">⚖️ Add weight</button></div></div>
    <div class="panel"><h3>Food groups vs. how you felt</h3><div class="ps">Compared to your usual (${ins.baseline ? ins.baseline.toFixed(1) + " of 5" : "not enough data yet"}). Tap a bar.</div>
      <div id="groupChart"></div>
      ${ins.pending.length ? `<div class="small-print">Still learning (need 3+ meals): ${ins.pending.map(p => `${GROUP_BY_ID[p.id]?.emoji || ""} ${GROUP_BY_ID[p.id]?.label || p.id} (${p.n})`).join(", ")}</div>` : ""}
      <div class="small-print">How it works: each logged meal gets scored by how it sat plus your tummy check-in that day and the next (Crohn's reactions can lag). These are patterns, not a diagnosis — great to bring to your GI appointments.</div></div>
    <div class="panel"><h3>Inflammation & labs</h3><div class="ps">Each test gets its own chart</div>
      ${tests.length ? tests.map((t, i) => `<div style="margin-top:12px"><b style="font-size:14px">${esc(t)}</b> <span style="color:var(--ink-3);font-size:12px">${esc(S.labs.find(l => l.test === t).unit)}</span><div id="lab${i}"></div></div>`).join("") : `<div class="chart-empty">No lab results yet.</div>`}
      <div class="actions" style="margin-bottom:0"><button class="btn ghost" id="addLab">🧪 Add lab result</button></div></div>
    ${labFoodHTML(tests)}
    <div class="panel"><h3>History</h3>${historyHTML()}</div>`;

  $$("#rangeSeg button").forEach(b => b.onclick = () => { S.trackRange = +b.dataset.r; renderTrack(); });
  Charts.line($("#feelChart"), { points: cis.map(c => ({ x: c.date, y: c.feel, c })), days, yMin: 1, yMax: 5, yTicks: [1, 2, 3, 4, 5], color: "var(--accent)", empty: "Do a daily check-in to start the graph 🫶",
    tipFmt: p => `${FEEL[p.y].e} ${FEEL[p.y].t} · pain ${p.c.pain}/10${p.c.note ? "<br>" + esc(p.c.note).slice(0, 40) : ""}`, aria: "Tummy score by day", markers: medMarkers() });
  const hydPts = days.filter(d => S.hyd[d]).map(d => { const h = hydDay(d); return { x: d, y: Math.round(h.oz), h }; });
  Charts.line($("#waterChart"), { points: hydPts, days, yMin: 0, yMax: Math.max(hydGoalNorm().oz + 16, ...hydPts.map(p => p.y)), color: "var(--water)", height: 140, empty: "Tap 💧 on the feed to start tracking drinks",
    tipFmt: p => `💧 ${p.y} oz (${cupsTxt(p.y)})${p.h.ors ? ` · ⚡ ${p.h.ors} rehydration` : ""}` });
  const bathPts = cis.filter(c => c.bathroom != null).map(c => ({ x: c.date, y: c.bathroom }));
  Charts.line($("#bathChart"), { points: bathPts, days, yMin: 0, yMax: Math.max(6, ...bathPts.map(p => p.y)), color: "#b48cd9", height: 130, empty: "Add bathroom trips in your daily check-in", tipFmt: p => `🚽 ${p.y} trip${p.y === 1 ? "" : "s"}` });
  if ($("#kcalChart")) {
    const byDay = {}; meals.forEach(m => { if (m.kcal) byDay[dayKey(m.at)] = (byDay[dayKey(m.at)] || 0) + m.kcal; });
    const kp = days.filter(d => byDay[d]).map(d => ({ x: d, y: Math.round(byDay[d]) }));
    Charts.line($("#kcalChart"), { points: kp, days, yMin: 0, yMax: Math.max(S.kcalGoal || 0, ...kp.map(p => p.y)) * 1.1, color: "var(--accent)", height: 140, tipFmt: p => `🔥 ${fmtKcal(p.y)} cal` });
  }
  if ($("#protChart")) {
    const pd = {}; meals.forEach(m => { if (m.p != null) pd[dayKey(m.at)] = (pd[dayKey(m.at)] || 0) + m.p; });
    const pp = days.filter(d => pd[d] != null).map(d => ({ x: d, y: Math.round(pd[d]) }));
    Charts.line($("#protChart"), { points: pp, days, yMin: 0, yMax: Math.max(S.proteinGoal || 0, ...pp.map(p => p.y), 20) * 1.15, color: "#e0795a", height: 130, tipFmt: p => `💪 ${p.y}g protein` });
  }
  const wp = weightPoints();
  Charts.line($("#wtChart"), { points: wp, connectGaps: true, color: "#7bc4a8", height: 140, empty: "No weigh-ins yet", yMin: wp.length ? Math.floor(Math.min(...wp.map(p => p.y)) - 3) : 0, yMax: wp.length ? Math.ceil(Math.max(...wp.map(p => p.y)) + 3) : 10, tipFmt: p => `⚖️ ${p.y} ${wtUnit()}${p.wt.note ? "<br>" + esc(p.wt.note).slice(0, 40) : ""}` });
  $("#addWt").onclick = () => openWeight();
  $$("[data-wt]").forEach(b => b.onclick = () => openWeight(S.weights.find(x => x.id === b.dataset.wt)));
  Charts.line($("#painChart"), { points: cis.map(c => ({ x: c.date, y: c.pain })), days, yMin: 0, yMax: 10, yTicks: [0, 5, 10], color: "var(--bad)", empty: "Pain shows up here after check-ins", tipFmt: p => `Pain ${p.y}/10`, height: 140 });
  Charts.diverging($("#groupChart"), rows);
  tests.forEach((t, i) => {
    const ls = S.labs.filter(l => l.test === t).sort((a, b) => a.date.localeCompare(b.date));
    Charts.line($("#lab" + i), { points: ls.map(l => ({ x: l.date, y: l.value, l })), connectGaps: true, color: "var(--warn)", height: 150, markers: medMarkers(), tipFmt: p => `${p.y} ${esc(p.l.unit)}${p.l.note ? "<br>" + esc(p.l.note).slice(0, 40) : ""}` });
  });
  $("#addLab").onclick = () => openLab();
  $$("[data-look]").forEach(b => b.onclick = () => { S.labLook = +b.dataset.look; renderTrack(); });
  $$("[data-lft]").forEach(b => b.onclick = () => { S.labFoodTest = b.dataset.lft; renderTrack(); });
  $$("[data-win]").forEach(b => b.onclick = () => { S.openWin = S.openWin === b.dataset.win ? null : b.dataset.win; renderTrack(); });
  const hm = $("#histMore"); if (hm) hm.onclick = () => { S.histAll = !S.histAll; renderTrack(); };
  $$("[data-h]").forEach(b => b.onclick = () => {
    const [kind, id] = b.dataset.h.split(":");
    if (kind === "m") { const m = S.meals.find(x => x.id === id); openAte(m.recipeId ? findRecipe(m.recipeId) : null, m); }
    if (kind === "c") openCheckin(S.checkins.find(x => x.id === id));
    if (kind === "l") openLab(S.labs.find(x => x.id === id));
  });
}
/* ---- Labs vs. food ---- */
const DIR = { up: { e: "⬆️", t: "went up", c: "var(--bad)" }, down: { e: "⬇️", t: "went down", c: "var(--good)" }, steady: { e: "➡️", t: "held steady", c: "var(--ink-3)" } };
function barsHTML(rows, max, color, label) {
  return `<div class="ing-bars">${rows.map(r => `<div class="ib-row"><span class="ib-l">${esc(r.x)}</span><span class="ib-t"><span class="ib-b" style="width:${Math.max(4, r.n / max * 100)}%;background:${color}"></span></span><span class="ib-n">${label(r)}</span></div>`).join("")}</div>`;
}
function windowDetailHTML(w) {
  return `<div class="win-detail">
    <div class="small-print" style="margin-top:0">${w.mealCount} meals logged over ${w.days} days${w.mealCount / w.days < 1.5 ? " · <b>light logging</b> — the more you log, the sharper this gets" : ""}</div>
    ${w.top.length ? `<div class="sec" style="margin-top:12px">Ate most</div>${barsHTML(w.top, w.top[0].n, "var(--accent)", r => r.n + "×")}` : ""}
    ${w.newOnes.length ? `<div class="sec">🆕 New this time</div><div class="chips">${w.newOnes.slice(0, 12).map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>` : ""}
    ${w.more.length ? `<div class="sec">More than usual</div><div class="chips">${w.more.map(d => `<span class="chip">${esc(d.x)} <b style="color:var(--ink)">+${Math.round(d.diff * 100)}%</b></span>`).join("")}</div>` : ""}
  </div>`;
}
function labFoodHTML(tests) {
  if (!tests.length) return "";
  const test = tests.includes(S.labFoodTest) ? S.labFoodTest : (tests.find(t => /calprotectin|crp/i.test(t)) || tests[0]);
  const look = S.labLook || 0;
  const r = computeLabFood(S.meals, S.labs, findRecipe, test, look);
  const lookSeg = `<div class="small-print" style="margin:4px 0 6px">Look at food from:</div><div class="seg">${[[0, "Whole gap"], [28, "Last 4 wks"], [56, "Last 8 wks"]].map(([d, t]) => `<button data-look="${d}" class="${look === d ? "on" : ""}">${t}</button>`).join("")}</div>`;
  const seg = tests.length > 1 ? `<div class="seg">${tests.map(t => `<button data-lft="${esc(t)}" class="${t === test ? "on" : ""}">${esc(t)}</button>`).join("")}</div>` : "";
  if (r.readings < 2) return `<div class="panel"><h3>🔎 Labs vs. food</h3>${seg}<div class="chart-empty">Add at least 2 ${esc(test)} results and this lines them up against what you ate in between.</div></div>`;
  const ws = r.windows.slice().reverse();
  const latest = ws[0], unit = esc(latest.to.unit || "");
  const fmt = d => Charts.fmtDay(d);
  const maxS = r.suspects.length ? r.suspects[0].score : 1;
  return `<div class="panel"><h3>🔎 Labs vs. food</h3><div class="ps">What you ate between each ${esc(test)} test. Salt, pepper, oils and dried herbs are skipped. Tests months apart? Try “Last 4 wks” to focus on the stretch right before each test.</div>${seg}${lookSeg}
    <div class="lf-latest" style="border-color:${DIR[latest.dir].c}">
      <div class="lf-head">${DIR[latest.dir].e} <b>${esc(test)} ${DIR[latest.dir].t}</b></div>
      <div class="lf-nums">${latest.from.value} → <b>${latest.to.value}</b> ${unit} <span>${fmt(latest.from.date)} → ${fmt(latest.to.date)}${latest.startDay !== latest.from.date ? ` · food from ${fmt(latest.startDay)} on` : ""}</span></div>
      ${windowDetailHTML(latest)}
    </div>
    ${r.suspects.length ? `<div class="sec">Showed up more before rises <span class="conf">${r.confidence}</span></div>
      ${barsHTML(r.suspects.map(s => ({ x: s.x, n: s.score })), maxS, "var(--bad)", s => { const q = r.suspects.find(z => z.x === s.x); return `${q.inUps}/${q.ups} ⬆️ · ${q.inRest}/${q.rest} other`; })}
      <div class="small-print">"2/2 ⬆️ · 1/4 other" = it was eaten in both windows before a rise, but only 1 of the 4 windows where levels dropped or held. Bars show how much more often.</div>`
      : `<div class="small-print">Once there's at least one rise <i>and</i> one drop/steady stretch, it'll rank which ingredients show up more before rises.</div>`}
    ${ws.length > 1 ? `<div class="sec">Every stretch</div>${ws.map((w, i) => `<button class="log-item" data-win="${i}"><span class="le">${DIR[w.dir].e}</span><span class="lt"><b>${w.from.value} → ${w.to.value} ${esc(w.to.unit || "")}</b><span>${fmt(w.from.date)} → ${fmt(w.to.date)} · ${w.mealCount} meals</span></span><span class="lr">${S.openWin === String(i) ? "▾" : "›"}</span></button>${S.openWin === String(i) ? windowDetailHTML(w) : ""}`).join("")}` : ""}
    <div class="small-print">Lots besides food moves these numbers: stress, sleep, infections, missed meds, NSAIDs like ibuprofen, and timing. Treat suspects as things to <b>ask your GI doctor about</b> — e.g. trying a few weeks without one and seeing if the next result drops.</div>
  </div>`;
}

function tableHTML(rows, head) {
  if (!rows.length) return "";
  return `<details class="tbl"><summary>Show as a list</summary><table><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></details>`;
}
function historyHTML() {
  const items = [
    ...S.meals.map(m => ({ t: m.at, html: `<button class="log-item" data-h="m:${m.id}"><span class="le">${esc(findRecipe(m.recipeId)?.emoji || "🍽️")}</span><span class="lt"><b>${esc(m.name)}</b><span>${new Date(m.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}${m.sit ? " · sat " + SIT[m.sit].e : ""}${m.note ? " · “" + esc(m.note.slice(0, 30)) + "”" : ""}</span></span><span class="lr">${m.stars ? "★".repeat(m.stars) : ""}</span></button>` })),
    ...S.checkins.map(c => ({ t: c.date + "T23:59", html: `<button class="log-item" data-h="c:${c.id}"><span class="le">${FEEL[c.feel].e}</span><span class="lt"><b>Check-in · ${FEEL[c.feel].t}</b><span>${Charts.fmtDay(c.date)} · pain ${c.pain}/10</span></span></button>` })),
    ...S.labs.map(l => ({ t: l.date + "T12:00", html: `<button class="log-item" data-h="l:${l.id}"><span class="le">🧪</span><span class="lt"><b>${esc(l.test)}: ${l.value} ${esc(l.unit)}</b><span>${Charts.fmtDay(l.date)}</span></span></button>` }))
  ].sort((a, b) => b.t.localeCompare(a.t));
  if (!items.length) return `<div class="chart-empty">Nothing logged yet. Tap ＋ to start.</div>`;
  const shown = S.histAll ? items : items.slice(0, 15);
  return shown.map(i => i.html).join("") + (items.length > 15 ? `<div class="actions" style="margin-bottom:0"><button class="btn ghost" id="histMore">${S.histAll ? "Show less" : "Show all " + items.length}</button></div>` : "");
}

/* ---------------- ME ---------------- */
function renderMe() {
  const ruleCount = Object.values(S.rules).reduce((a, l) => a + l.length, 0);
  const orders = S.userRecipes.filter(r => r.restaurant), snacks = S.userRecipes.filter(r => r.storeBought), mine = S.userRecipes.filter(r => !r.restaurant && !r.storeBought);
  $("#view").innerHTML = `
    <div class="top"><div><h1>${S.name ? esc(S.name) + "'s" : "My"} kitchen</h1><div class="sub">Saved stuff, your recipes, your rules</div></div>${flareChip()}</div>
    ${listsHTML()}
    <div class="sec">Settings & tools</div>
    <div class="menu-list">
      <button id="mReport"><span class="mi">🩺</span>Doctor report<span class="ma">›</span></button>
      <button id="mPlates"><span class="mi">🍽️</span>Plates & calories<span class="ma">${S.mealGoal ? S.mealGoal + " a day" + (S.kcalGoal ? " · " + fmtKcal(S.kcalGoal) + " cal" : "") : "hidden"} ›</span></button>
      <button id="mDrinks"><span class="mi">💧</span>Drinks<span class="ma">${hydGoalNorm().oz} oz goal ›</span></button>
      <button id="mMeds"><span class="mi">💊</span>Meds & infusions<span class="ma">${activeMeds().length} active ›</span></button>
      <button id="mIngs"><span class="mi">📒</span>My ingredients<span class="ma">${Object.keys(S.ing).length} rated ›</span></button>
      <button id="mRules"><span class="mi">📝</span>My food rules<span class="ma">${ruleCount} items ›</span></button>
      <button id="mTheme"><span class="mi">🎨</span>Look<span class="ma">${{ cafe: "☕ Café", night: "🌙 Night", auto: "📱 Auto" }[lookPref()]} ›</span></button>
      <button id="mName"><span class="mi">👋</span>My name<span class="ma">${esc(S.name || "—")} ›</span></button>
      <button id="mAbout"><span class="mi">📄</span>About, terms & privacy<span class="ma">›</span></button>
      <button id="mBackup"><span class="mi">💾</span>Back up my stuff<span class="ma">${S.lastBackup ? "last: " + new Date(S.lastBackup).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "never"} ›</span></button>
      <button id="mRestore"><span class="mi">♻️</span>Restore from backup<span class="ma">›</span></button>
      <button id="mBug"><span class="mi">🐞</span>Report a problem<span class="ma">›</span></button>
    </div>
    <div class="sec">👩‍🍳 My recipes (${mine.length})</div>
    ${mine.length ? `<div class="grid">${mine.map(tileHTML).join("")}</div>` : ""}
    <div class="actions"><button class="btn" id="mNew">＋ Add a recipe</button></div>
    <div class="sec">🛒 My snacks (${snacks.length})</div>
    ${snacks.length ? `<div class="grid">${snacks.map(tileHTML).join("")}</div>` : ""}
    <div class="actions"><button class="btn" id="mSnack">🛒 Check a store snack</button></div>
    <div class="sec">🚗 My restaurant orders (${orders.length})</div>
    ${orders.length ? `<div class="grid">${orders.map(tileHTML).join("")}</div>` : `<div class="small-print" style="margin-top:0">Save your usual orders (like nuggets + fries) to log them in one tap.</div>`}
    <div class="actions"><button class="btn" id="mOrder">＋ Add a restaurant order</button></div>
    <input type="file" id="restoreFile" accept="application/json,.json" style="display:none">`;
  bindFlare(); bindTiles();
  $("#mRules").onclick = openRules;
  $("#mIngs").onclick = () => openNotebook();
  $("#mMeds").onclick = openMeds;
  $("#mPlates").onclick = async () => { if (!S.mealGoal) { S.mealGoal = 5; await DB.setKV("mealGoal", 5); } openMealGoal(); };
  $("#mDrinks").onclick = async () => { if (!hydGoalNorm().on) { S.hydGoal.on = true; await DB.setKV("hydGoal", S.hydGoal); } openDrinks(); };
  $("#mReport").onclick = openReportPicker;
  $("#mNew").onclick = () => openRecipeEditor();
  $("#mBug").onclick = openReportProblem;
  $("#mTheme").onclick = openLook;
  bindLists($("#view"));
  $("#mSnack").onclick = openSnackFinder;
  $("#mOrder").onclick = () => openRecipeEditor(null, { restaurant: true });
  $("#mName").onclick = async () => { const n = prompt("What should the app call you?", S.name); if (n === null) return; S.name = n.trim(); await DB.setKV("name", S.name); render(); };
  $("#mBackup").onclick = backup;
  $("#mAbout").onclick = openAbout;
  $("#mRestore").onclick = () => $("#restoreFile").click();
  $("#restoreFile").onchange = e => restore(e.target.files[0]);
}

function openRules() {
  RULE_TIERS.forEach(t => { S.rules[t.id] = S.rules[t.id] || []; });
  const w = openSheet(`<h2>My food rules</h2>
    <div class="small-print" style="margin:-6px 0 14px">Type a food or a group (e.g. “dairy” also catches milk, cheese, butter, whey…). The feed updates instantly.</div>
    <button class="btn ghost" id="pasteRules" style="width:100%;margin-bottom:14px">📋 Paste a whole rules list</button>
    ${RULE_TIERS.map(t => `<div class="tier" data-tier="${t.id}"><div class="th"><b>${t.icon} ${t.label}</b><span>${t.hint}</span></div>
      <div class="tags"></div>
      <div class="addrow"><input class="input" placeholder="add…" enterkeyhint="done"><button class="btn small">Add</button></div></div>`).join("")}`);
  const paint = tier => {
    const box = $(`[data-tier="${tier}"] .tags`, w);
    box.innerHTML = S.rules[tier].map((t, i) => `<span class="tag">${esc(t)}<button data-i="${i}">✕</button></span>`).join("");
    $$("button", box).forEach(b => b.onclick = async () => { S.rules[tier].splice(+b.dataset.i, 1); await DB.setKV("rules", S.rules); paint(tier); render(); });
  };
  $("#pasteRules", w).onclick = () => { w.close(); openPasteRules(); };
  RULE_TIERS.forEach(t => {
    paint(t.id);
    const box = $(`[data-tier="${t.id}"]`, w), inp = $("input", box);
    const add = async () => {
      const vals = inp.value.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
      if (!vals.length) return;
      vals.forEach(v => { if (!S.rules[t.id].includes(v)) S.rules[t.id].push(v); });
      inp.value = ""; await DB.setKV("rules", S.rules); paint(t.id); render();
    };
    $("button.btn", box).onclick = add;
    inp.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
  });
}

/* Paste a block like:
   ALLERGIES: shellfish, wild rice
   CAN'T EAT: nuts, popcorn
   FLARES: red sauce
   SMALL AMOUNTS: bacon, cheese
   HATES: chicken thighs
   LOVES: pasta, carrots
   EXCEPTIONS: chick-fil-a                                  */
const PASTE_KEYS = [[/allerg/i, "allergies"], [/can.?t|never|no.?go|off.?limit/i, "nogo"], [/flare/i, "flare"], [/small|little|okay|ok in/i, "small"], [/hate/i, "hates"], [/love|favorite/i, "loves"], [/exception|always show/i, "exceptions"]];
function parseRules(text) {
  const out = {};
  text.split(/\n+/).forEach(line => {
    const m = line.match(/^\s*([^:]{2,40}):\s*(.*)$/); if (!m) return;
    const key = (PASTE_KEYS.find(([re]) => re.test(m[1])) || [])[1]; if (!key) return;
    out[key] = [...new Set([...(out[key] || []), ...m[2].split(/[,;]+/).map(x => x.trim().toLowerCase().replace(/\.$/, "")).filter(Boolean)])];
  });
  return out;
}
function openPasteRules() {
  const w = openSheet(`<h2>Paste rules 📋</h2>
    <div class="small-print" style="margin:-6px 0 12px">One list per line, like <b>ALLERGIES: shellfish, wild rice</b>. This <b>replaces</b> the lists it includes.</div>
    <textarea class="input" id="rulesText" rows="10" placeholder="ALLERGIES: …&#10;CAN'T EAT: …&#10;FLARES: …&#10;SMALL AMOUNTS: …&#10;HATES: …&#10;LOVES: …&#10;EXCEPTIONS: …"></textarea>
    <div id="rulesPreview"></div>
    <div class="actions"><button class="btn primary" id="rulesGo">Use these rules</button></div>`);
  const ta = $("#rulesText", w);
  const preview = () => {
    const r = parseRules(ta.value);
    $("#rulesPreview", w).innerHTML = Object.keys(r).length ? `<div class="small-print">${RULE_TIERS.filter(t => r[t.id]).map(t => `${t.icon} <b>${t.label}</b>: ${r[t.id].length}`).join(" · ")}</div>` : "";
  };
  ta.oninput = preview;
  $("#rulesGo", w).onclick = async () => {
    const r = parseRules(ta.value);
    if (!Object.keys(r).length) { toast("Couldn't read any lists — check the format"); return; }
    Object.assign(S.rules, r);
    await DB.setKV("rules", S.rules);
    w.close(); render(); toast("Rules saved ✅"); openRules();
  };
}

/* ---------------- WELCOME + ABOUT / TERMS / PRIVACY ---------------- */
const APP = () => (window.APP_CONFIG && window.APP_CONFIG.appName) || "this app";
const DISCLAIMER = () => `
  <p><b>${esc(APP())} is a helper, not medical advice.</b> It helps you keep track of food, symptoms and lab results and notice patterns. It doesn't diagnose, treat, or tell you what to eat or avoid.</p>
  <p><b>Food filters can miss things.</b> They match words in ingredient lists, which can be incomplete, wrong or out of date. Always read labels, and if you have an allergy, double-check before you eat.</p>
  <p><b>Talk to your care team</b> — your GI doctor or a dietitian — before changing your diet, and get medical help right away for severe symptoms.</p>`;

function openWelcome() {
  const w = openSheet(`
    <div style="text-align:center;margin-top:8px">${mascot("happy", 120, "bounce")}</div>
    <h2 style="text-align:center;margin:6px 0 4px">Welcome to ${esc(APP())}</h2>
    <div class="small-print" style="text-align:center;margin:0 0 16px">Food that sounds good — and fits your rules.</div>
    <div class="welcome-list">
      <div>📸 <b>A feed of food you can actually eat</b>, filtered by your own food rules</div>
      <div>✨ <b>Cravings</b> for when nothing sounds good</div>
      <div>✅ <b>Log what you eat</b> with stars, notes and how it sat</div>
      <div>📈 <b>See patterns</b> between food, how you feel and your labs</div>
      <div>🔒 <b>Private:</b> everything stays on this phone. No account, no tracking.</div>
    </div>
    <div class="disclaimer">${DISCLAIMER()}</div>
    <label class="agree"><input type="checkbox" id="wAgree"> I understand, and I agree to the <a href="#" id="wTerms">terms</a>.</label>
    <div class="field" style="margin-top:14px"><label>What should we call you? <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label><input class="input" id="wName" placeholder="First name or nickname"></div>
    <div class="actions"><button class="btn primary" id="wGo" disabled style="opacity:.5">Set up my food rules →</button></div>
    <div style="text-align:center"><button class="small-print" id="wSkip" style="text-decoration:underline">Skip rules for now</button></div>`, { full: false });
  w.querySelector(".close-x").remove(); w.querySelector(".sheet-bg").onclick = null;
  const agree = $("#wAgree", w), go = $("#wGo", w);
  agree.onchange = () => { go.disabled = !agree.checked; go.style.opacity = agree.checked ? 1 : .5; };
  $("#wTerms", w).onclick = e => { e.preventDefault(); openAbout(); };
  const finish = async next => {
    if (!agree.checked) { toast("Please check the box first"); return; }
    await DB.setKV("welcomed", new Date().toISOString());
    const n = $("#wName", w).value.trim(); if (n) { S.name = n; await DB.setKV("name", n); }
    w.close(); render(); if (next) next();
  };
  go.onclick = () => finish(openRules);
  $("#wSkip", w).onclick = () => finish(() => toast("You can add food rules anytime in Me → My food rules"));
}

function openAbout() {
  const c = window.APP_CONFIG && window.APP_CONFIG.contact;
  openSheet(`<h2>About ${esc(APP())}</h2>
    <div class="legal">
      <p>${esc(APP())} is a free tool made for people living with Crohn's disease. No ads, nothing to buy, no account.</p>
      <h3>Not medical advice</h3>${DISCLAIMER()}
      <h3>Terms of use</h3>
      <p>By using ${esc(APP())} you agree that:</p>
      <ul>
        <li>It's provided free and <b>“as is,”</b> without warranties of any kind. It may have bugs, and recipes, ingredient lists and food filters may be incomplete or wrong.</li>
        <li>It is not a medical device and isn't a substitute for professional medical advice, diagnosis or treatment. You're responsible for your own food and health decisions.</li>
        <li>To the fullest extent allowed by law, the people who make ${esc(APP())} aren't liable for any harm or loss from using it — including reactions to foods, missed allergens, or lost data.</li>
        <li>Your data lives only on your device. Back it up yourself (Me → Back up my stuff); if the app or your phone's storage is deleted, it can't be recovered.</li>
        <li>Recipes you import from other websites belong to their creators. Save them for your own personal use.</li>
        <li>These terms may be updated; continuing to use the app means you accept the current version.</li>
      </ul>
      <h3>Privacy</h3>
      <ul>
        <li><b>We don't collect your data.</b> Your food rules, meals, check-ins, lab results, notes and photos are stored only on this phone. There are no accounts, analytics, ads or trackers.</li>
        <li><b>Nothing is sold or shared</b> — we never receive it in the first place.</li>
        <li><b>Discover tab:</b> loads recipes and photos from TheMealDB. Their servers see an ordinary web request, like visiting any site. Your rules and health info are never sent.</li>
        <li><b>Import from a link:</b> the link you paste goes through a small helper that fetches the recipe page. It doesn't store links or anything about you.</li>
        <li><b>Backups</b> are files you save yourself, wherever you choose.</li>
      </ul>
      <h3>Credits</h3>
      <p>Discover recipes & photos: TheMealDB. Library photos: Foodiesfeed (CC0) and original images. Built-in recipes are written fresh; ones adapted from other cooks link to the originals.</p>
      <p>Community recipes: <a href="https://openstove.org" target="_blank" rel="noopener">OpenStove</a> contributors, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>, reformatted for this app (each one links to its original). Classic recipes adapted from <i>The Boston Cooking-School Cook Book</i> (Fannie Farmer, 1896, public domain).</p>
      <p>Calorie estimates: USDA National Nutrient Database (SR28, public domain). Store products & barcodes: <a href="https://openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL; photos CC BY-SA). Barcode scanner: ZXing (Apache 2.0).</p>
      ${c ? `<h3>Contact</h3><p>${esc(c)}</p>` : ""}
    </div>`);
}

/* ---------------- BACKUP / RESTORE ---------------- */
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
async function backup() {
  toast("Packing up…");
  const photos = await DB.all("photos");
  const data = {
    app: "food-app", version: 1, exportedAt: new Date().toISOString(),
    kv: await DB.all("kv"), recipes: await DB.all("recipes"), meals: await DB.all("meals"), checkins: await DB.all("checkins"), labs: await DB.all("labs"), meds: await DB.all("meds"), medlogs: await DB.all("medlogs"),
    photos: await Promise.all(photos.map(async p => ({ id: p.id, data: await blobToDataURL(p.blob) })))
  };
  const name = `food-app-backup-${todayKey()}.json`;
  const file = new File([JSON.stringify(data)], name, { type: "application/json" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Food app backup" }); await markBackedUp(); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; a.click();
  await markBackedUp(); toast("Backup saved 💾");
}
async function markBackedUp() {
  S.lastBackup = new Date().toISOString(); await DB.setKV("lastBackup", S.lastBackup);
  if (S.tab === "me") render();
}
async function restore(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.meals) || !Array.isArray(data.kv)) throw new Error("not a backup from this app");
    if (!confirm(`Restore backup from ${new Date(data.exportedAt).toLocaleDateString()}? This replaces what's on this phone now.`)) return;
    for (const s of ["kv", "recipes", "meals", "checkins", "labs", "meds", "medlogs", "photos"]) await DB.clear(s);
    for (const s of ["kv", "recipes", "meals", "checkins", "labs", "meds", "medlogs"]) for (const o of data[s] || []) await DB.put(s, o);
    for (const p of data.photos || []) await DB.put("photos", { id: p.id, blob: await (await fetch(p.data)).blob() });
    toast("Restored ♻️"); setTimeout(() => location.reload(), 700);
  } catch (e) { alert("Couldn't read that file: " + e.message); }
}

init();
