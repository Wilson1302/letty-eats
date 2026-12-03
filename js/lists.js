/* ❤️ Want to try · ⭐ Keepers · ✅ Tried · 👎 Not for me

   ❤️ Heart (S.favs)      = "I want to make this." Shows in Want to try until she logs it once.
   ⭐ Keeper (S.keepers)   = "Made it, love it." Saved by hand, OR automatic when her average rating is 4★+.
   ✅ Tried               = anything she's logged at least once (from her meal history).
   👎 Not for me (S.nope) = hidden from Feed and Cravings. Not a food rule — one tap brings it back. */

function mealStatsById() {
  // short-lived cache: rebuilt on every new tap/render, so edited star ratings show up right away
  if (mealStatsById._c && Date.now() - mealStatsById._t < 40 && mealStatsById._n === S.meals.length) return mealStatsById._c;
  const by = {};
  S.meals.forEach(m => {
    if (!m.recipeId) return;
    const s = by[m.recipeId] || (by[m.recipeId] = { n: 0, stars: [], last: "" });
    s.n++; if (m.stars) s.stars.push(m.stars); if (m.at > s.last) s.last = m.at;
  });
  Object.values(by).forEach(s => { s.avg = s.stars.length ? s.stars.reduce((a, b) => a + b, 0) / s.stars.length : null; });
  mealStatsById._n = S.meals.length; mealStatsById._c = by; mealStatsById._t = Date.now();
  return by;
}
const tried = id => !!mealStatsById()[id];
const avgStars = id => (mealStatsById()[id] || {}).avg ?? null;
const keeperByRating = id => (avgStars(id) || 0) >= 4;
const isKeeper = id => S.keepers.has(id) || keeperByRating(id);
const isNope = id => S.nope.has(id);

async function toggleFav(id) {
  S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id);
  if (S.favs.has(id) && S.nope.delete(id)) await DB.setKV("nope", [...S.nope]);
  await DB.setKV("favs", [...S.favs]);
  toast(S.favs.has(id) ? (tried(id) ? "❤️ Hearted" : "❤️ Added to Want to try") : "Removed from Want to try");
}
async function toggleKeeper(id) {
  S.keepers.has(id) ? S.keepers.delete(id) : S.keepers.add(id);
  if (S.keepers.has(id) && S.nope.delete(id)) await DB.setKV("nope", [...S.nope]);
  await DB.setKV("keepers", [...S.keepers]);
  toast(S.keepers.has(id) ? "⭐ Saved to Keepers" : keeperByRating(id) ? "Still a Keeper — you rated it 4★+" : "Removed from Keepers");
}
async function toggleNope(id) {
  if (S.nope.has(id)) { S.nope.delete(id); toast("Back in your feed 👍"); }
  else {
    S.nope.add(id); S.favs.delete(id); S.keepers.delete(id);
    await DB.setKV("favs", [...S.favs]); await DB.setKV("keepers", [...S.keepers]);
    toast("👎 Hidden — undo any time in Me → Not for me");
  }
  await DB.setKV("nope", [...S.nope]);
}

/* ---- the lists ---- */
const idsToRecipes = ids => [...ids].map(id => findRecipe(id)).filter(Boolean);
function listWant() { return idsToRecipes(S.favs).filter(r => !tried(r.id) && !isNope(r.id)); }
function listKeepers() {
  const ids = new Set([...S.keepers, ...Object.keys(mealStatsById()).filter(keeperByRating)]);
  return idsToRecipes(ids).filter(r => !isNope(r.id))
    .sort((a, b) => (avgStars(b.id) || 0) - (avgStars(a.id) || 0) || ((mealStatsById()[b.id] || {}).last || "").localeCompare((mealStatsById()[a.id] || {}).last || ""));
}
function listTried() {
  const st = mealStatsById();
  return idsToRecipes(Object.keys(st)).sort((a, b) => st[b.id].last.localeCompare(st[a.id].last));
}
function listNope() { return idsToRecipes(S.nope); }

function triedSub(r) {
  const s = mealStatsById()[r.id]; if (!s) return "";
  const a = s.avg ? `${"★".repeat(Math.round(s.avg))}${"☆".repeat(5 - Math.round(s.avg))}` : "not rated";
  return `${a} · ${s.n > 1 ? s.n + "× · " : ""}${new Date(s.last).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}
function listTileHTML(r, sub) {
  return `<button class="tile" data-open="${esc(r.id)}">${media(r)}<div class="shade"></div>${isKeeper(r.id) ? `<span class="keep-badge">⭐</span>` : ""}<div class="t">${esc(r.title)}<small>${sub != null ? sub : (EFFORT[r.effort] || "") + (r.time ? " · " + esc(r.time) : "")}</small></div></button>`;
}
const LISTS = {
  want: { t: "❤️ Want to try", get: listWant, sub: () => null, empty: "Tap 🤍 on anything you'd like to make — or double-tap its photo." },
  keepers: { t: "⭐ Keepers", get: listKeepers, sub: triedSub, empty: "Recipes you rate 4★ or more land here automatically. You can also tap ⭐ Keeper on a recipe." },
  tried: { t: "✅ Tried", get: listTried, sub: triedSub, empty: "Everything you've made shows up here, with your stars." }
};
function listsHTML() {
  return Object.entries(LISTS).map(([k, L]) => {
    const items = L.get();
    return `<div class="list-head"><span>${L.t} <b>${items.length}</b></span>${items.length > 6 ? `<button class="see-all" data-list="${k}">See all ›</button>` : ""}</div>
      ${items.length ? `<div class="hrow">${items.slice(0, 12).map(r => listTileHTML(r, L.sub(r))).join("")}</div>` : `<div class="small-print list-empty">${L.empty}</div>`}`;
  }).join("") + `<button class="nope-link" id="nopeLink">👎 Not for me (${listNope().length}) ›</button>`;
}
function bindLists(root = document) {
  $$("[data-list]", root).forEach(b => b.onclick = () => openList(b.dataset.list));
  const n = $("#nopeLink", root); if (n) n.onclick = openNopeList;
}
function openList(k) {
  const L = LISTS[k], items = L.get();
  const w = openSheet(`<h2>${L.t} (${items.length})</h2><div class="grid">${items.map(r => listTileHTML(r, L.sub(r))).join("")}</div>`, { full: true });
  $$("[data-open]", w).forEach(t => t.onclick = () => { w.close(); openRecipe(t.dataset.open); });
}
function openNopeList() {
  const w = openSheet(`<div id="npBody"></div>`);
  const paint = () => {
    const items = listNope();
    $("#npBody", w).innerHTML = `<h2>👎 Not for me</h2>
      <div class="small-print" style="margin:-8px 0 12px">Hidden from your feed and Cravings. They still show in 🔎 Find. Tap <b>Bring back</b> if you change your mind.</div>
      ${items.length ? items.map(r => `<div class="f-row"><button class="f-main" data-np-open="${esc(r.id)}"><span class="f-img">${media(r)}</span><span class="f-txt"><b>${esc(r.title)}</b></span></button><button class="btn small" data-np-back="${esc(r.id)}">Bring back</button></div>`).join("") : `<div class="empty" style="padding:24px 10px"><span class="big">👍</span>Nothing hidden.</div>`}`;
    $$("[data-np-back]", w).forEach(b => b.onclick = async () => { await toggleNope(b.dataset.npBack); paint(); render(); });
    $$("[data-np-open]", w).forEach(b => b.onclick = () => { w.close(); openRecipe(b.dataset.npOpen); });
  };
  paint();
}
