/* 📤 Share a recipe by link, and 🐞 report a problem.

   Sharing: the recipe itself rides inside the link (after "#r="), compressed — no server, no account.
   Opening the link shows a preview with a Save button. On iPhone, a link tapped in Messages opens in
   Safari, which keeps its own storage separate from the home-screen app — so there we offer
   "Copy for my app", and the app's "Add a shared recipe" picks it up from the clipboard.
   Photos aren't included (too big for a link). Everything coming in through a link is treated as
   untrusted: only known fields, trimmed and size-limited, and always shown escaped. */

const b64u = {
  enc: bytes => { let s = ""; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  dec: str => { const s = atob(str.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); }
};
async function pipeBytes(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

const SHARE_FIELDS = ["title", "emoji", "hue", "moods", "effort", "time", "servings", "groups", "ingredients", "steps", "tip", "restaurant", "source", "credit", "kcal", "p", "f", "c"];
async function encodeRecipe(r) {
  const o = {};
  SHARE_FIELDS.forEach(k => { if (r[k] != null && r[k] !== "" && !(Array.isArray(r[k]) && !r[k].length)) o[k] = r[k]; });
  if (r.kcal && r.kcalEstimated) { delete o.kcal; delete o.p; delete o.f; delete o.c; }   // estimates get recomputed on her phone
  const json = new TextEncoder().encode(JSON.stringify(o));
  if ("CompressionStream" in window) { try { return "z" + b64u.enc(await pipeBytes(json, new CompressionStream("deflate-raw"))); } catch (e) {} }
  return "j" + b64u.enc(json);
}
async function decodeRecipe(code) {
  code = String(code || "").trim();
  let bytes = b64u.dec(code.slice(1));
  if (code[0] === "z") {
    if (!("DecompressionStream" in window)) throw new Error("This phone's browser is too old to open shared recipes — update iOS and try again.");
    bytes = await pipeBytes(bytes, new DecompressionStream("deflate-raw"));
  } else if (code[0] !== "j") throw new Error("That doesn't look like a shared recipe link.");
  return cleanShared(JSON.parse(new TextDecoder().decode(bytes)));
}
function cleanShared(o) {
  const str = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "";
  const list = (v, n, each) => Array.isArray(v) ? v.map(x => str(x, each)).filter(Boolean).slice(0, n) : [];
  const num = v => (typeof v === "number" && isFinite(v) && v >= 0 && v < 10000) ? Math.round(v) : null;
  const r = {
    title: str(o.title, 120) || "Shared recipe", emoji: str(o.emoji, 8) || "🍽️", hue: num(o.hue) ?? 25,
    moods: list(o.moods, 8, 20).filter(m => MOODS.some(x => x.id === m)), groups: list(o.groups, 20, 20).filter(g => GROUP_BY_ID[g]),
    effort: EFFORT[o.effort] ? o.effort : "easy", time: str(o.time, 40), servings: typeof o.servings === "number" ? num(o.servings) : str(o.servings, 20),
    ingredients: list(o.ingredients, 80, 200), steps: list(o.steps, 60, 800), tip: str(o.tip, 500), restaurant: str(o.restaurant, 80),
    credit: str(o.credit, 300), source: /^https?:\/\//i.test(str(o.source, 500)) ? str(o.source, 500) : ""
  };
  const k = num(o.kcal); if (k) { r.kcal = k; r.kcalEstimated = false; ["p", "f", "c"].forEach(x => { const v = num(o[x]); if (v != null) r[x] = v; }); }
  if (!r.restaurant) delete r.restaurant;
  return r;
}
const shareCodeFrom = text => (String(text || "").match(/#r=([A-Za-z0-9_-]+)/) || String(text || "").match(/^\s*([zj][A-Za-z0-9_-]{20,})\s*$/) || [])[1];
const appBase = () => location.origin + location.pathname.replace(/index\.html$/, "");
const isIOSBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone;

async function shareRecipe(r) {
  const url = appBase() + "#r=" + await encodeRecipe(r);
  const text = `${r.title} — a recipe for ${appName()}`;
  try {
    if (navigator.share) { await navigator.share({ title: r.title, text, url }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied 📋"); }
  catch (e) { prompt("Copy this link:", url); }
}
const appName = () => (window.APP_CONFIG && window.APP_CONFIG.appName) || "the app";

/* Opened with a #r= link */
async function checkSharedRecipe() {
  const code = shareCodeFrom(location.hash);
  if (!code) return;
  history.replaceState(null, "", location.pathname + location.search);
  try { openSharedPreview(await decodeRecipe(code), code); }
  catch (e) { alert(e.message || "Couldn't open that shared recipe."); }
}
function openSharedPreview(r, code) {
  const ws = warningsFor(r, S.rules);
  const tierName = { allergies: "allergy", nogo: "can't eat", flare: "flare food", small: "small amounts", hates: "not a fan" };
  const k = kcalPerServing(r);
  const w = openSheet(`
    <h2>📥 A recipe was shared with you</h2>
    <div class="share-card"><span class="share-e" style="background:linear-gradient(150deg,hsl(${r.hue} 70% 46%),hsl(${r.hue + 25} 55% 20%))">${esc(r.emoji)}</span>
      <div><b>${esc(r.title)}</b><small>${r.ingredients.length} ingredient${r.ingredients.length === 1 ? "" : "s"} · ${r.steps.length} step${r.steps.length === 1 ? "" : "s"}${r.time ? " · " + esc(r.time) : ""}${k && showKcal() ? ` · ${k.estimated ? "≈ " : ""}${fmtKcal(k.kcal)} cal` : ""}</small></div></div>
    ${ws.length ? `<div class="warnbox">⚠️ Heads up — this has ${ws.map(x => `<b>${esc(x.term)}</b> (${tierName[x.tier]})`).join(", ")}</div>` : ""}
    <div class="sec">Ingredients</div><ul class="ing">${r.ingredients.slice(0, 40).map(i => `<li>${esc(i)}</li>`).join("")}</ul>
    ${isIOSBrowser() ? `<div class="small-print" style="margin-top:12px">📱 <b>Opened in Safari?</b> Your home-screen app keeps its own data. Tap <b>Copy for my app</b>, open ${esc(appName())}, then tap <b>＋ → Add a shared recipe</b>.</div>` : ""}
    <div class="actions">${isIOSBrowser() ? `<button class="btn" id="shCopy">📋 Copy for my app</button>` : ""}<button class="btn primary" id="shSave">💛 Save to my recipes</button></div>`, { full: true });
  if ($("#shCopy", w)) $("#shCopy", w).onclick = async () => { try { await navigator.clipboard.writeText(appBase() + "#r=" + code); toast("Copied — now open the app 📋"); } catch (e) { prompt("Copy this:", appBase() + "#r=" + code); } };
  $("#shSave", w).onclick = async () => {
    const rec = { ...r, id: "u_" + uid(), createdAt: new Date().toISOString(), shared: true };
    await DB.put("recipes", rec);
    S.userRecipes.push(rec);
    w.close(); render(); toast("Saved to your recipes 💛"); openRecipe(rec.id);
  };
}
/* "+ → Add a shared recipe" — paste the link (or tap Paste) */
function openAddShared() {
  const w = openSheet(`<h2>📥 Add a shared recipe</h2>
    <div class="small-print" style="margin:-8px 0 12px">Someone sent you a recipe link? Tap <b>Paste</b>, or paste it in the box.</div>
    <div class="actions" style="margin-top:0"><button class="btn primary" id="asPaste">📋 Paste</button></div>
    <textarea class="input" id="asText" rows="3" placeholder="Paste the link here"></textarea>
    <div class="actions"><button class="btn" id="asGo">Open it</button></div>`);
  const go = async text => {
    const code = shareCodeFrom(text);
    if (!code) { toast("That doesn't look like a recipe link"); return; }
    try { const r = await decodeRecipe(code); w.close(); openSharedPreview(r, code); } catch (e) { toast(e.message || "Couldn't open it"); }
  };
  $("#asPaste", w).onclick = async () => { try { const t = await navigator.clipboard.readText(); $("#asText", w).value = t; go(t); } catch (e) { toast("Long-press the box and choose Paste"); $("#asText", w).focus(); } };
  $("#asGo", w).onclick = () => go($("#asText", w).value);
}

/* ---------- 🐞 Report a problem ----------
   Sends what happened + app version, device and recent error messages. No meals, labs, notes or
   other health info — only counts. She picks who to send it to from the share sheet. */
async function openReportProblem() {
  let ver = "?"; try { ver = (await caches.keys()).find(k => k.startsWith("food-app-")) || "?"; } catch (e) {}
  const errs = (await DB.getKV("errlog", [])) || [];
  let persisted = "?"; try { persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : "?"; } catch (e) {}
  const info = [
    `App: ${appName()} ${ver}`,
    `Device: ${navigator.userAgent.replace(/\s*\([^)]*\)\s*/, " ").slice(0, 120)} · ${/iPhone|iPad/.test(navigator.userAgent) ? "iOS" : navigator.platform || ""}`,
    `Home-screen app: ${navigator.standalone || matchMedia("(display-mode: standalone)").matches ? "yes" : "no"} · screen ${screen.width}×${screen.height} · online: ${navigator.onLine ? "yes" : "no"} · storage kept: ${persisted}`,
    `Counts: ${S.userRecipes.length} own recipes · ${S.meals.length} meals · ${S.checkins.length} check-ins`,
    errs.length ? "Recent errors:\n" + errs.slice(-8).map(e => `- ${e.at.slice(5, 16).replace("T", " ")} ${e.msg} (${e.where})`).join("\n") : "Recent errors: none"
  ].join("\n");
  const w = openSheet(`<h2>🐞 Report a problem</h2>
    <div class="field"><label>What happened?</label><textarea class="input" id="rpWhat" rows="4" placeholder="e.g. I tapped Save on a recipe and nothing happened"></textarea></div>
    <div class="lbl">Sent along with it</div>
    <pre class="rp-info">${esc(info)}</pre>
    <div class="small-print">No meals, labs, notes or other health info is included.</div>
    <div class="actions"><button class="btn" id="rpCopy">📋 Copy</button><button class="btn primary" id="rpSend">📤 Send</button></div>`);
  const text = () => `Problem report\n\n${$("#rpWhat", w).value.trim() || "(no description)"}\n\n${info}`;
  $("#rpSend", w).onclick = async () => {
    try { if (navigator.share) { await navigator.share({ title: "Problem report", text: text() }); w.close(); toast("Thanks — sent 🙏"); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text()); toast("Copied — paste it in a text 📋"); } catch (e) { prompt("Copy this:", text()); }
  };
  $("#rpCopy", w).onclick = async () => { try { await navigator.clipboard.writeText(text()); toast("Copied 📋"); } catch (e) { prompt("Copy this:", text()); } };
}
