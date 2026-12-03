/* 📷 Barcode scanning + "my brand" ingredients.
   Camera scanning uses the phone's built-in BarcodeDetector when it has one, otherwise the
   bundled open-source ZXing library (vendor/zxing.min.js, Apache-2.0, loaded only when needed).
   Products come from Open Food Facts (see snacks.js).

   Any recipe line can be linked to a real product she buys ("2 cups chicken broth" → the
   broth in her pantry). A linked product's label calories replace the USDA estimate, and
   its ingredient list + allergens are checked against her food rules.
   Links are keyed by the ingredient line's text:
     • her own recipes keep them on the recipe (r.linked)
     • built-in recipes keep them in S.links[recipeId] (saved as "brandLinks") */

/* ---------- product shape ---------- */
function productFromOFF(p) {
  const s = snackFromProduct(p), n = p.nutriments || {};
  const k100 = Number(n["energy-kcal_100g"]);
  return {
    code: s.barcode, name: s.title, brand: s.brand, image: s.thumb || s.image || "",
    kcal100: k100 > 0 ? Math.round(k100) : null,
    p100: Number(n.proteins_100g) || 0, f100: Number(n.fat_100g) || 0, c100: Number(n.carbohydrates_100g) || 0,
    servingG: Number(p.serving_quantity) > 0 ? Number(p.serving_quantity) : null, servingLabel: p.serving_size || "",
    ingredients: s.ingredients.slice(0, 40), allergens: s.allergens, traces: s.traces,
    cats: (p.categories_tags || []).filter(t => t.startsWith("en:")).map(t => t.slice(3).replace(/-/g, " ")).slice(-6)
  };
}
const productLabel = p => [p.brand, p.name].filter(Boolean).join(" ");
const linkExtra = p => [productLabel(p), ...(p.ingredients || []), ...(p.allergens || []).map(a => "contains " + a), ...(p.cats || [])];

/* Recipe + any products linked to its lines (used everywhere a recipe is judged or counted). */
function withLinks(r) {
  if (!r || r.storeBought) return r;
  const extra = S.links && S.links[r.id];
  if (!extra && !r.linked) return r;
  const linked = { ...(r.linked || {}), ...(extra || {}) };
  const live = Object.entries(linked).filter(([line]) => (r.ingredients || []).includes(line));
  if (!live.length) return r;
  return { ...r, linked: Object.fromEntries(live), matchExtra: [...(r.matchExtra || []), ...live.flatMap(([, p]) => linkExtra(p))] };
}
async function saveLink(r, line, product) {
  if (!r.builtIn && !r.fromMealDB && S.userRecipes.find(x => x.id === r.id)) {
    const rec = S.userRecipes.find(x => x.id === r.id);
    rec.linked = { ...(rec.linked || {}) };
    if (product) rec.linked[line] = product; else delete rec.linked[line];
    await DB.put("recipes", rec);
  } else {
    S.links[r.id] = { ...(S.links[r.id] || {}) };
    if (product) S.links[r.id][line] = product; else delete S.links[r.id][line];
    if (!Object.keys(S.links[r.id]).length) delete S.links[r.id];
    await DB.setKV("brandLinks", S.links);
  }
}

/* Grams for a line when it's linked to a product: weights as written, USDA cup/tbsp weights when we
   know the food, otherwise "servings" of the product. */
function linkedGrams(line, p) {
  const x = kcalForLine(line);
  const s = String(line).toLowerCase();
  const { qty } = parseAmount(s.replace(/^(an?|one)\s+/, "1 "));
  const q = qty == null ? 1 : qty;
  if (/\bservings?\b/.test(s)) return q * (p.servingG || 30);
  // "3 spears" when the label says "1 spear (28 g)" → use the label's own serving
  const su = (String(p.servingLabel || "").toLowerCase().match(/^\s*[\d.\/ ]+\s*([a-z]+)/) || [])[1];
  if (su && p.servingG && su.length > 2 && new RegExp("^\\s*[\\d.\\/ ]*\\s*" + su.replace(/s$/, "") + "s?\\b").test(s)) return q * p.servingG;
  if (x.grams) return x.grams;
  const pm = s.match(/\b(\d+(?:\.\d+)?)\s*(oz|g|grams?|lbs?)\b/);
  if (pm) return +pm[1] * ({ oz: 28.35, g: 1, gram: 1, grams: 1, lb: 453.6, lbs: 453.6 }[pm[2]] || 1);
  if (/\bcups?\b/.test(s)) return q * 240;
  if (/\b(tbsp|tablespoons?)\b/.test(s)) return q * 15;
  if (/\b(tsp|teaspoons?)\b/.test(s)) return q * 5;
  return q * (p.servingG || 100);
}

/* ---------- camera scanner ---------- */
let _zx = null;
function loadZXing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  return _zx || (_zx = new Promise((ok, bad) => {
    const sc = document.createElement("script"); sc.src = "vendor/zxing.min.js";
    sc.onload = () => ok(window.ZXing); sc.onerror = () => { _zx = null; bad(new Error("scanner didn't load")); };
    document.head.appendChild(sc);
  }));
}
const normCode = c => String(c || "").replace(/\D/g, "");

/* Opens the camera; calls onCode(digits) once, then closes. Typing the number works too. */
function openScanner(onCode, title = "Scan a barcode") {
  const w = openSheet(`<h2>${esc(title)}</h2>
    <div class="scan-box"><video id="scVid" playsinline muted autoplay></video><div class="scan-frame"></div><div class="scan-msg" id="scMsg">Starting camera…</div></div>
    <div class="small-print" style="margin:8px 0 12px">Hold the barcode inside the box, about a hand's width away. Good light helps.</div>
    <form id="scForm" style="display:flex;gap:8px"><input class="input" id="scCode" inputmode="numeric" placeholder="…or type the numbers under the barcode" style="flex:1"><button class="btn" type="submit" style="flex:0 0 auto">Go</button></form>`, { full: true });
  const vid = $("#scVid", w), msg = $("#scMsg", w);
  let stream = null, done = false, reader = null, timer = null;
  const stop = () => {
    done = true; clearInterval(timer);
    try { reader && reader.reset && reader.reset(); } catch (e) {}
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
  };
  const finish = code => { if (done) return; stop(); if (navigator.vibrate) navigator.vibrate(60); w.close(); onCode(normCode(code)); };
  const closeX = w.querySelector(".close-x"), bg = w.querySelector(".sheet-bg");
  [closeX, bg].forEach(el => el.addEventListener("click", stop));
  $("#scForm", w).onsubmit = e => { e.preventDefault(); const c = normCode($("#scCode", w).value); if (c.length >= 8) finish(c); else toast("Type all the numbers under the barcode"); };

  (async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = "This phone can't open the camera here — type the number instead."; return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (done) { stop(); return; }
      vid.srcObject = stream; await vid.play().catch(() => {});
      msg.textContent = "Looking for a barcode…";
      // 1) built-in detector (Android Chrome, some newer browsers)
      if ("BarcodeDetector" in window) {
        try {
          const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
          timer = setInterval(async () => {
            if (done || vid.readyState < 2) return;
            try { const r = await det.detect(vid); if (r && r[0]) finish(r[0].rawValue); } catch (e) {}
          }, 250);
          return;
        } catch (e) { /* fall through to ZXing */ }
      }
      // 2) ZXing (iPhone Safari and everything else)
      const ZX = await loadZXing();
      if (done) return;
      const hints = new Map();
      hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [ZX.BarcodeFormat.EAN_13, ZX.BarcodeFormat.EAN_8, ZX.BarcodeFormat.UPC_A, ZX.BarcodeFormat.UPC_E]);
      hints.set(ZX.DecodeHintType.TRY_HARDER, true);
      const multi = new ZX.MultiFormatReader(); multi.setHints(hints);
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      timer = setInterval(() => {
        if (done || vid.readyState < 2 || !vid.videoWidth) return;
        // read the middle band of the picture, where the box is
        const vw = vid.videoWidth, vh = vid.videoHeight, bw = Math.round(vw * 0.8), bh = Math.round(vh * 0.45);
        cv.width = bw; cv.height = bh;
        cx.drawImage(vid, (vw - bw) / 2, (vh - bh) / 2, bw, bh, 0, 0, bw, bh);
        try {
          const src = new ZX.HTMLCanvasElementLuminanceSource(cv);
          const res = multi.decodeWithState(new ZX.BinaryBitmap(new ZX.HybridBinarizer(src)));
          if (res) finish(res.getText());
        } catch (e) { /* no barcode in this frame */ }
      }, 220);
    } catch (e) {
      msg.textContent = e && e.name === "NotAllowedError"
        ? "Camera is blocked. On iPhone: Settings → Apps → Safari → Camera → Allow (or allow it when asked), then try again. You can also type the number below."
        : "Couldn't start the camera — type the number below instead.";
    }
  })();
  return w;
}

/* Scan → look up → product (or null). Tries the 13-digit form of 12-digit US codes too. */
async function lookupBarcode(code) {
  const tries = [code]; if (code.length === 12) tries.push("0" + code); if (code.length === 13 && code.startsWith("0")) tries.push(code.slice(1));
  for (const c of tries) {
    try { const list = await OFF.search(c); if (list.length) return list[0]; } catch (e) { if (e.message === "busy") throw e; }
  }
  return null;
}
function scanToProduct(then, title) {
  openScanner(async code => {
    toast("Looking it up…");
    try {
      const p = await lookupBarcode(code);
      if (!p) { openNotFound(code); return; }
      then(p, code);
    } catch (e) { toast(e.message === "busy" ? "Snack database is busy — try again in a minute" : "Couldn't reach the snack database"); }
  }, title);
}
function openNotFound(code) {
  openSheet(`<h2>Not in the database yet</h2>
    <div class="small-print" style="margin:-8px 0 12px">Barcode <b>${esc(code)}</b> isn't in Open Food Facts. It's a free database anyone can add to — adding it with their app takes about a minute (photos of the front, ingredients and nutrition label), and then it works here too.</div>
    <div class="actions"><a class="btn" href="https://world.openfoodfacts.org/product/${esc(code)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">Open Food Facts ›</a></div>`);
}

/* ---------- "Use my brand" for one recipe line ---------- */
function openLinkIngredient(r, line, after) {
  const cur = withLinks(r).linked?.[line];
  const w = openSheet(`<h2>Use my brand</h2>
    <div class="small-print" style="margin:-8px 0 12px">Match <b>${esc(line)}</b> to the product you actually buy. Its label calories and ingredients will be used for this recipe.</div>
    ${cur ? `<div class="link-cur">${cur.image ? `<img src="${esc(cur.image)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : "<span>🏷</span>"}<div><b>${esc(productLabel(cur))}</b><small>${cur.kcal100 ? cur.kcal100 + " cal per 100 g" : "no calories on file"}${cur.code ? " · " + esc(cur.code) : ""}</small></div></div>` : ""}
    <div class="actions"><button class="btn primary" id="lkScan">📷 Scan barcode</button></div>
    <form id="lkForm" style="display:flex;gap:8px;margin-top:4px"><input class="input" id="lkQ" placeholder="…or search a brand" style="flex:1"><button class="btn" type="submit" style="flex:0 0 auto">Search</button></form>
    <div id="lkOut" style="margin-top:10px"></div>
    ${cur ? `<div class="actions"><button class="btn ghost" id="lkDel">Remove — go back to the estimate</button></div>` : ""}`, { full: true });
  const use = async p => { await saveLink(r, line, productFromOFF(p)); w.close(); toast("🏷 Using " + (p.brands || p.product_name || "it").split(",")[0]); if (after) after(); };
  $("#lkScan", w).onclick = () => scanToProduct(use, "Scan the package");
  $("#lkForm", w).onsubmit = async e => {
    e.preventDefault(); const q = $("#lkQ", w).value.trim(); if (!q) return;
    const out = $("#lkOut", w); out.innerHTML = `<div class="small-print">Searching…</div>`;
    try {
      const items = (await OFF.search(q)).slice(0, 12);
      out.innerHTML = items.length ? `<div class="snk-list">${items.map((p, i) => `<button class="snk-row" data-pk="${i}"><span class="snk-img">${p.image_front_small_url ? `<img src="${esc(p.image_front_small_url)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}🏷</span><span class="snk-txt"><b>${esc(p.product_name_en || p.product_name)}</b><small>${esc([String(p.brands || "").split(",")[0], p.quantity].filter(Boolean).join(" · "))}</small></span></button>`).join("")}</div>` : `<div class="small-print">Nothing found — try just the brand.</div>`;
      $$("[data-pk]", out).forEach(b => b.onclick = () => use(items[+b.dataset.pk]));
    } catch (err) { out.innerHTML = `<div class="small-print">Couldn't reach the database — check the internet.</div>`; }
  };
  if (cur) $("#lkDel", w).onclick = async () => { await saveLink(r, line, null); w.close(); toast("Back to the estimate"); if (after) after(); };
}

/* ---------- Recipe editor: build a recipe by scanning ingredients ---------- */
function scanIntoEditor(textarea, links, after) {
  scanToProduct(p => {
    const prod = productFromOFF(p);
    let amt = prod.servingLabel ? "1 serving" : "1 package";
    const w = openSheet(`<h2>How much goes in?</h2>
      <div class="small-print" style="margin:-8px 0 12px"><b>${esc(productLabel(prod))}</b>${prod.kcal100 ? ` · ${prod.kcal100} cal per 100 g` : ""}${prod.servingLabel ? ` · 1 serving = ${esc(prod.servingLabel)}` : ""}</div>
      <div class="chips">${[prod.servingLabel ? "1 serving" : null, "1/2 cup", "1 cup", "2 cups", "1 tbsp", "2 tbsp", "1 can", "1 package", "4 oz", "8 oz"].filter(Boolean).map(a => `<button class="chip ${a === amt ? "on" : ""}" data-amt="${a}">${a}</button>`).join("")}</div>
      <div class="field" style="margin-top:12px"><label>Or type it</label><input class="input" id="amtIn" placeholder="e.g. 3/4 cup, 2 slices, 1 (15 oz) can"></div>
      <div class="actions"><button class="btn primary" id="amtOk">Add to ingredients</button></div>`);
    $$("[data-amt]", w).forEach(b => b.onclick = () => { amt = b.dataset.amt; $("#amtIn", w).value = ""; $$("[data-amt]", w).forEach(x => x.classList.toggle("on", x === b)); });
    $("#amtOk", w).onclick = () => {
      const a = $("#amtIn", w).value.trim() || amt;
      const line = `${a} ${productLabel(prod)}`.trim();
      textarea.value = (textarea.value.trim() ? textarea.value.trim() + "\n" : "") + line;
      links[line] = prod;
      w.close(); toast("🏷 Added"); if (after) after();
    };
  }, "Scan an ingredient");
}
