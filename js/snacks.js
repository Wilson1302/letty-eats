/* Store-bought snack checker — powered by Open Food Facts (openfoodfacts.org).
   Product data © Open Food Facts contributors, Open Database License (ODbL).
   Product photos: Creative Commons Attribution-ShareAlike.
   Search only runs when you tap Search (their limit is ~10 searches a minute), and results are cached on the phone. */
const OFF = (() => {
  const FIELDS = "code,product_name,product_name_en,brands,quantity,image_front_small_url,image_front_url,ingredients_text_en,ingredients_text,allergens_tags,traces_tags,categories_tags,nutriments,nova_group,serving_size,serving_quantity";
  const TTL = 7 * 864e5;
  let cache = null;
  async function loadCache() { if (!cache) cache = await DB.getKV("snackCache", {}); return cache; }
  async function remember(key, val) {
    const c = await loadCache();
    c[key] = { at: Date.now(), val };
    const keys = Object.keys(c).sort((a, b) => c[b].at - c[a].at);
    keys.slice(40).forEach(k => delete c[k]);
    await DB.setKV("snackCache", c);
  }
  async function getJSON(url) {
    try {
      const r = await fetch(url, { headers: { Accept: "application/json" } });
      if (r.status === 429 || r.status === 503) throw new Error("busy");
      if (!r.ok && r.status !== 404) throw new Error("http " + r.status);
      return await r.json();
    } catch (e) {
      if (e.message === "busy") throw e;
      // Backup route through the importer worker, in case the phone can't reach Open Food Facts directly.
      const proxy = (window.APP_CONFIG && window.APP_CONFIG.importProxy || "").replace(/\/$/, "");
      if (!proxy) throw e;
      const r = await fetch(proxy + "/?off=" + encodeURIComponent(url));
      if (!r.ok) throw new Error("http " + r.status);
      return await r.json();
    }
  }
  async function search(q) {
    q = q.trim(); if (!q) return [];
    const key = "s:" + q.toLowerCase();
    const c = await loadCache();
    if (c[key] && Date.now() - c[key].at < TTL) return c[key].val;
    let products;
    if (/^\d{8,14}$/.test(q)) {
      const d = await getJSON(`https://world.openfoodfacts.org/api/v2/product/${q}.json?fields=${FIELDS}`);
      products = d && d.product ? [{ ...d.product, code: d.product.code || q }] : [];
    } else {
      const u = (host) => `https://${host}.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&sort_by=unique_scans_n&fields=${FIELDS}`;
      let d = await getJSON(u("us")); // products sold in the US first
      products = (d && d.products) || [];
      if (!products.length) { d = await getJSON(u("world")); products = (d && d.products) || []; }
    }
    products = products.filter(p => p.product_name || p.product_name_en);
    await remember(key, products);
    return products;
  }
  return { search };
})();

/* ---- turn an Open Food Facts product into something the rules engine understands ---- */
const ALLERGEN_WORDS = {
  "en:crustaceans": "shellfish", "en:molluscs": "shellfish", "en:fish": "fish", "en:milk": "milk", "en:eggs": "egg",
  "en:nuts": "nuts", "en:peanuts": "peanut", "en:gluten": "wheat", "en:soybeans": "soy", "en:sesame-seeds": "sesame",
  "en:celery": "celery", "en:mustard": "mustard", "en:sulphur-dioxide-and-sulphites": "sulfites", "en:lupin": "lupin"
};
const tagWords = tags => [...new Set((tags || []).map(t => ALLERGEN_WORDS[t] || t.replace(/^\w\w:/, "").replace(/-/g, " ")))];

function splitLabel(text) {
  if (!text) return [];
  let t = String(text).replace(/_/g, "").replace(/\*/g, "").replace(/^\s*ingredients?\s*:\s*/i, "")
    .replace(/contains (2|two) ?% or less of( each of)?( the following)?:?/gi, ",").replace(/less than (2|two) ?% of:?/gi, ",");
  const out = []; let depth = 0, cur = "";
  for (const ch of t) {
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === "," || ch === ";" || (ch === "." && depth === 0)) && depth === 0) { if (cur.trim()) out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.map(s => s.replace(/^(and|&)\s+/i, "").replace(/\s+/g, " ")).filter(s => s.length > 1 && s.length < 200).slice(0, 50);
}

function snackFromProduct(p) {
  const name = (p.product_name_en || p.product_name || "").trim();
  const brand = (p.brands || "").split(",")[0].trim();
  const labelText = p.ingredients_text_en || p.ingredients_text || "";
  const ingredients = splitLabel(labelText);
  const allergens = tagWords(p.allergens_tags), traces = tagWords(p.traces_tags);
  const cats = (p.categories_tags || []).join(" ");
  const sugar = p.nutriments ? Number(p.nutriments.sugars_100g) : NaN;
  let groups = new Set(guessGroups([name, ...ingredients]));
  // Use the label's own facts where they're better than keyword guessing.
  groups.delete("sugary"); if (sugar >= 15 || /candies|confectioner|chocolates|cookies|biscuits|cakes|sweet-snacks/.test(cats)) groups.add("sugary");
  if (allergens.includes("milk")) groups.add("dairy");
  if (allergens.includes("nuts") || allergens.includes("peanut")) groups.add("nuts");
  if (allergens.includes("wheat")) groups.add("gluten");
  if (allergens.includes("shellfish") || allergens.includes("fish")) groups.add("fish");
  const nm = name.toLowerCase();
  const isPickle = /pickle/.test(cats + " " + nm);
  if (!isPickle && (/crisps|chips-and-fries|potato-chips|tortilla-chips|corn-chips|fried/.test(cats) || /potato chips|tortilla chips|corn chips|kettle chips|\bfries\b/.test(nm)) && !/baked|popped/.test(cats + " " + nm)) groups.add("fried");
  groups.delete("raw-veg"); groups.delete("cooked-veg"); // a pickle or a veggie straw isn't a salad
  groups = [...groups];
  const hasLabel = ingredients.length > 0;
  const nm2 = p.nutriments || {};
  let kcal = Number(nm2["energy-kcal_serving"]), servingLabel = p.serving_size || "";
  if (!(kcal > 0) && Number(nm2["energy-kcal_100g"]) > 0) {
    const q = Number(p.serving_quantity);
    if (q > 0) kcal = nm2["energy-kcal_100g"] * q / 100;
    else { kcal = Number(nm2["energy-kcal_100g"]); servingLabel = "100 g"; }
  }
  const r = {
    id: "off-" + (p.code || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
    title: name, brand, quantity: p.quantity || "", barcode: p.code || "",
    storeBought: true, snack: true, kcal: kcal > 0 ? Math.round(kcal) : null, kcalEstimated: false, servingLabel: kcal > 0 ? servingLabel : "",
    ...macrosFromLabel(nm2, p.serving_quantity, servingLabel), effort: "quick", time: "", emoji: "🛒", hue: 30,
    image: p.image_front_url || p.image_front_small_url || "", thumb: p.image_front_small_url || p.image_front_url || "",
    ingredients: hasLabel ? ingredients : [],
    // allergen tags are added to the hidden match text so the rules catch them even when the label text is missing or worded oddly
    // plus the product's category names (so "Kosher Dill Spears" still counts as pickles)
    matchExtra: [...allergens.map(a => "contains " + a), ...(p.categories_tags || []).filter(t => t.startsWith("en:")).map(t => t.slice(3).replace(/-/g, " "))],
    traces, allergens, nova: p.nova_group || null, hasLabel,
    groups, steps: [],
    moods: [...new Set(["snack", ...guessMoods(name, ingredients, "", groups).filter(m => !["warm", "comfort", "fresh", "light"].includes(m))])],
    source: p.code ? `https://world.openfoodfacts.org/product/${p.code}` : "",
    credit: "Product info from Open Food Facts (openfoodfacts.org), shared under the Open Database License. Photos CC BY-SA."
  };
  return r;
}

/* Protein / fat / carbs (grams) for one serving, from the label */
function macrosFromLabel(n, servingQty, servingLabel) {
  const per = k => { const s = Number(n[k + "_serving"]); if (s >= 0 && n[k + "_serving"] != null) return s; const h = Number(n[k + "_100g"]); if (!(h >= 0) || n[k + "_100g"] == null) return null; const q = Number(servingQty); return servingLabel === "100 g" || !(q > 0) ? h : h * q / 100; };
  const p = per("proteins"), f = per("fat"), c = per("carbohydrates");
  return p == null && f == null && c == null ? {} : { p: Math.round(p || 0), f: Math.round(f || 0), c: Math.round(c || 0) };
}

/* Judge a snack: the normal rules + its allergen tags + "may contain" warnings. */
function judgeSnack(s) {
  const j = judge(s, S.rules, S.flare, S.ing);
  const watch = [...(S.rules.allergies || []), ...(S.rules.nogo || []), ...(S.rules.flare || [])];
  j.traceHits = [];
  for (const t of s.traces || []) for (const term of watch) if (recipeMatches({ title: "", ingredients: [t], groups: [] }, term) || t === term) { j.traceHits.push(t); break; }
  j.verdict = j.blocked ? "skip" : (!s.hasLabel || j.cautions.length || (j.unsure || []).length || j.traceHits.length) ? "heads" : "ok";
  return j;
}
const VERDICT = {
  ok: { e: "✅", t: "Looks okay", c: "var(--good, #7bc47f)" },
  heads: { e: "⚠️", t: "Heads up", c: "var(--warn, #ffcf5c)" },
  skip: { e: "⛔", t: "Skip", c: "var(--bad, #ff6b6b)" }
};

/* ---------------- screens ---------------- */
let snackLast = { q: "", items: [] };

function openSnackFinder() {
  const w = openSheet(`
    <h2>Check a store snack 🛒</h2>
    <div class="sub" style="color:var(--ink-3);font-size:14px;margin:-4px 44px 12px 0">Search a brand or product. I'll read the label against your food rules.</div>
    <form id="snkForm" style="display:flex;gap:8px;margin-bottom:6px">
      <input class="input" id="snkQ" placeholder="e.g. Vlasic dill pickles, Ritz, Goldfish" value="${esc(snackLast.q)}" autocomplete="off" enterkeyhint="search" style="flex:1">
      <button class="btn primary" style="flex:0 0 auto;padding:0 18px" type="submit">Search</button>
    </form>
    <div class="actions" style="margin:8px 0 12px"><button class="btn" id="snkScan" type="button">📷 Scan a barcode</button></div>
    <div id="snkOut"></div>
    ${mySnacksHTML()}
    <div class="small-print" style="text-align:center;margin-top:18px">Product info from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener" style="color:var(--ink-3)">Open Food Facts</a>, a free database anyone can add to. Labels change, so always check the package too.</div>`, { full: true });
  const out = $("#snkOut", w);
  const show = items => {
    if (!items.length) { out.innerHTML = `<div class="empty" style="padding:30px 10px"><span class="big">🔎</span>Nothing found. Try fewer words, just the brand, or the barcode.</div>`; return; }
    const rows = items.map(p => { const s = snackFromProduct(p); return { s, j: judgeSnack(s) }; });
    rows.sort((a, b) => ({ ok: 0, heads: 1, skip: 2 }[a.j.verdict] - { ok: 0, heads: 1, skip: 2 }[b.j.verdict]) || (b.j.loved - a.j.loved));
    out.innerHTML = `<div class="snk-list">${rows.map(({ s, j }, i) => snackRowHTML(s, j, i)).join("")}</div>`;
    $$("[data-snk]", out).forEach(b => b.onclick = () => openSnack(rows[Number(b.dataset.snk)].s));
  };
  if (snackLast.items.length) show(snackLast.items);
  $("#snkScan", w).onclick = () => scanToProduct(p => openSnack(snackFromProduct(p)), "Scan a snack");
  bindMySnacks(w);
  $("#snkForm", w).onsubmit = async e => {
    e.preventDefault();
    const q = $("#snkQ", w).value.trim(); if (!q) return;
    $("#snkQ", w).blur();
    out.innerHTML = `<div class="empty" style="padding:30px 10px"><span class="big">🛒</span>Reading labels…</div>`;
    try {
      const items = await OFF.search(q);
      snackLast = { q, items };
      show(items);
    } catch (err) {
      out.innerHTML = `<div class="empty" style="padding:30px 10px"><span class="big">${err.message === "busy" ? "⏳" : "📡"}</span>${err.message === "busy" ? "The snack database is busy. Wait a minute and try again." : "Couldn't reach the snack database. Check the internet and try again."}</div>`;
    }
  };
}

function snackRowHTML(s, j, i) {
  const v = VERDICT[j.verdict];
  return `<button class="snk-row" data-snk="${i}">
    <span class="snk-img">${s.thumb ? `<img src="${esc(s.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}🛒</span>
    <span class="snk-txt"><b>${esc(s.title)}</b><small>${esc([s.brand, s.quantity, showKcal() && s.kcal ? `${s.kcal} cal per ${s.servingLabel || "serving"}` : ""].filter(Boolean).join(" · "))}</small>
      <span class="snk-v" style="color:${v.c}">${v.e} ${v.t}${j.blocked ? " — " + esc(j.reason) : ""}${j.loved ? ' <span style="color:var(--ink)">· 💛 you love these</span>' : ""}</span></span>
  </button>`;
}

function mySnacksHTML() {
  const mine = S.userRecipes.filter(r => r.storeBought);
  if (!mine.length) return "";
  return `<div class="sec">My snacks</div><div class="snk-list">${mine.map(s => {
    const j = judgeSnack(s), v = VERDICT[j.verdict];
    return `<button class="snk-row" data-mysnk="${esc(s.id)}"><span class="snk-img">${media(s)}</span><span class="snk-txt"><b>${esc(s.title)}</b><small>${esc(s.brand || "")}</small><span class="snk-v" style="color:${v.c}">${v.e} ${v.t}</span></span></button>`;
  }).join("")}</div>`;
}
function bindMySnacks(w) { $$("[data-mysnk]", w).forEach(b => b.onclick = () => openRecipe(b.dataset.mysnk)); }

function snackVerdictHTML(s, j) {
  const v = VERDICT[j.verdict];
  const why = [];
  if (j.blocked) why.push(esc(j.reason));
  if (j.cautions.length) why.push("small amounts: " + esc(j.cautions.join(", ")));
  if ((j.unsure || []).length) why.push("not sure about: " + esc(j.unsure.join(", ")));
  if (j.traceHits.length) why.push("label says it may contain: " + esc(j.traceHits.join(", ")));
  if (!s.hasLabel) why.push("no ingredient list in the database yet, so check the package");
  if (!why.length) why.push("nothing on the label matches your no-go, flare or allergy lists");
  return `<div class="snk-verdict" style="border-color:${v.c}"><b style="color:${v.c}">${v.e} ${v.t}</b><span>${why.join(" · ")}</span>
    ${s.nova === 4 ? `<span class="snk-nova">🏭 Ultra-processed (NOVA 4)</span>` : ""}</div>`;
}

function openSnack(s) {
  const saved = S.userRecipes.find(r => r.id === s.id);
  if (saved) return openRecipe(s.id);
  const j = judgeSnack(s);
  const ingHTML = s.ingredients.map(i => {
    const hit = [...j.cautions, j.blocked ? j.reason.replace(/^[^:]+:\s*/, "") : ""].filter(Boolean).some(t => recipeMatches({ title: "", ingredients: [i], groups: [] }, t));
    return `<li class="${hit ? "hit" : ""}">${hit ? "⚠️ " : ""}${esc(i)}</li>`;
  }).join("");
  const w = openSheet(`
    <div class="hero">${media(s)}</div>
    <div class="rd">
      <h1>${esc(s.title)}<span class="sample-tag">STORE-BOUGHT</span></h1>
      <div class="facts">${s.brand ? `<span>🏷 ${esc(s.brand)}</span>` : ""}${s.quantity ? `<span>📦 ${esc(s.quantity)}</span>` : ""}${showKcal() && s.kcal ? `<span>🔥 ${s.kcal} cal per ${esc(s.servingLabel || "serving")}</span>` : ""}</div>
      ${snackVerdictHTML(s, j)}
      <div class="actions">
        <button class="btn" id="snkSave">💛 Save to my snacks</button>
        <button class="btn primary" id="snkAte">✅ I ate this</button>
      </div>
      ${s.ingredients.length ? `<div class="sec">Ingredients (from the label)</div><ul class="ing">${ingHTML}</ul>` : ""}
      ${s.allergens.length ? `<div class="small-print">🏷 <b>Contains:</b> ${esc(s.allergens.join(", "))}</div>` : ""}
      ${s.traces.length ? `<div class="small-print">🏷 <b>May contain:</b> ${esc(s.traces.join(", "))}</div>` : ""}
      ${s.source ? `<div class="actions"><a class="btn ghost" href="${esc(s.source)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">🔗 See it on Open Food Facts</a></div>` : ""}
      <div class="small-print">📖 ${esc(s.credit)} Labels change, so always check the package.</div>
    </div>`, { full: true });
  const save = async () => {
    const rec = { ...s, createdAt: new Date().toISOString() };
    await DB.put("recipes", rec);
    S.userRecipes = [...S.userRecipes.filter(x => x.id !== rec.id), rec];
    S.keepers.add(rec.id); await DB.setKV("keepers", [...S.keepers]);   // a saved snack = one she likes
    return rec;
  };
  $("#snkSave", w).onclick = async () => { await save(); w.close(); render(); toast("Saved to your snacks 💛"); openRecipe(s.id); };
  $("#snkAte", w).onclick = async () => { const rec = await save(); w.close(); render(); openAte(rec); };
}

/* Little card for the Cravings tab */
function snackCardHTML() {
  const n = S.userRecipes.filter(r => r.storeBought).length;
  return `<button class="nudge" id="snackCard"><span class="n-emoji">🛒</span><div><b>Check a store snack</b><span>${n ? `${n} saved · ` : ""}search a brand and I'll read the label for you</span></div><span class="go">›</span></button>`;
}
