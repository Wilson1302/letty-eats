/* 📒 My ingredients — a personal notebook of what sits well and what doesn't.
   Everyone with Crohn's is different (one vinegar fine, another not), so this is
   theirs to fill in. The app only suggests — it never labels a food on its own. */

const ING_STATUS = {
  good: { e: "✅", t: "Good", hint: "Sits well" },
  ok: { e: "👌", t: "OK", hint: "Fine sometimes / small amounts" },
  bad: { e: "❌", t: "Bad", hint: "Hide recipes with it" },
  unsure: { e: "❓", t: "Not sure", hint: "Keep an eye on it" }
};
const ING_ORDER = ["bad", "unsure", "ok", "good"];

async function saveIng(name, status, note) {
  name = name.trim().toLowerCase();
  if (!name) return;
  if (!status) delete S.ing[name];
  else S.ing[name] = { status, note: note || "", at: new Date().toISOString() };
  await DB.setKV("ingredients", S.ing);
}

/* Small sheet: rate one ingredient */
function openRateIngredient(name, after) {
  const cur = S.ing[name] || {};
  let status = cur.status || null;
  const w = openSheet(`<h2 style="text-transform:capitalize">${esc(name)}</h2>
    <div class="small-print" style="margin:-8px 0 14px">How does it sit with you?</div>
    <div class="ratepick">${Object.entries(ING_STATUS).map(([k, v]) => `<button data-st="${k}" class="${status === k ? "on" : ""}"><span>${v.e}</span><b>${v.t}</b><small>${v.hint}</small></button>`).join("")}</div>
    <div class="field" style="margin-top:14px"><label>Note <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label>
      <input class="input" id="ingNote" value="${esc(cur.note || "")}" placeholder="e.g. fine cooked, not raw · cramps within an hour"></div>
    <div class="actions">${cur.status ? `<button class="btn ghost" id="ingDel">Remove</button>` : ""}<button class="btn primary" id="ingSave">Save</button></div>`);
  $$("[data-st]", w).forEach(b => b.onclick = () => { status = b.dataset.st; $$("[data-st]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#ingSave", w).onclick = async () => {
    if (!status) { toast("Pick one 🙂"); return; }
    await saveIng(name, status, $("#ingNote", w).value.trim());
    w.close(); toast(`${ING_STATUS[status].e} saved`); if (after) after(); else render();
  };
  if (cur.status) $("#ingDel", w).onclick = async () => { await saveIng(name, null); w.close(); if (after) after(); else render(); };
}

/* What do her food rules say about a word? (for "Can I have ___?") */
function rulesSay(q) {
  const hits = [];
  for (const t of RULE_TIERS) {
    for (const term of S.rules[t.id] || []) {
      const words = expandTerm(term);
      if (term === q || words.includes(q) || q.includes(term) || (term.length > 3 && term.includes(q))) { hits.push(`${t.icon} ${t.label}: <b>${esc(term)}</b>`); break; }
    }
  }
  return hits;
}

/* Full notebook */
function openNotebook(startQuery = "") {
  const w = openSheet(`<h2>📒 My ingredients</h2>
    <div class="small-print" style="margin:-8px 0 12px">Your own list of what sits well — down to the exact vinegar or sugar. ❌ Bad ones get hidden from your feed.</div>
    <input class="input" id="nbQ" placeholder="🔎 Can I have… (e.g. balsamic vinegar)" value="${esc(startQuery)}" autocapitalize="off">
    <div id="nbBody"></div>`, { full: false });
  const body = $("#nbBody", w), q = $("#nbQ", w);
  const paint = () => {
    const query = q.value.trim().toLowerCase();
    const entries = Object.entries(S.ing);
    let html = "";
    if (query) {
      const mine = entries.filter(([n]) => n.includes(query) || query.includes(n));
      const rules = rulesSay(query);
      html += `<div class="canihave">`;
      if (mine.length) html += mine.map(([n, e]) => rowHTML(n, e)).join("");
      if (rules.length) html += `<div class="small-print" style="margin-top:8px">Your food rules: ${rules.join(" · ")}</div>`;
      if (!mine.find(([n]) => n === query)) html += `<div class="small-print" style="margin:10px 0 6px">${mine.length || rules.length ? "Add it exactly as typed:" : "Not on your list yet — how does it sit?"}</div>
        <div class="ratepick small">${Object.entries(ING_STATUS).map(([k, v]) => `<button data-quick="${k}"><span>${v.e}</span><b>${v.t}</b></button>`).join("")}</div>`;
      html += `</div>`;
    } else {
      // suggestions from the tracker
      const ins = computeIngredientInsights(S.meals, S.checkins, findRecipe);
      const rough = ins.rough.filter(r => !S.ing[r.x]).slice(0, 6);
      const gentle = ins.gentle.filter(r => !S.ing[r.x]).slice(0, 6);
      const unrated = Object.entries(ins.freq).filter(([x]) => !S.ing[x]).sort((a, b) => b[1] - a[1]).slice(0, 10);
      if (rough.length || gentle.length) {
        html += `<div class="sec">💡 Worth a look</div><div class="small-print" style="margin-top:-4px">From your log — just hints, you decide.</div>`;
        html += rough.map(r => `<button class="sug" data-open="${esc(r.x)}"><span>😣</span><span class="sug-t"><b>${esc(r.x)}</b><small>Meals with it went rougher than usual (${r.n} meals)</small></span><span class="go">›</span></button>`).join("");
        html += gentle.map(r => `<button class="sug" data-open="${esc(r.x)}"><span>😊</span><span class="sug-t"><b>${esc(r.x)}</b><small>Meals with it went better than usual (${r.n} meals)</small></span><span class="go">›</span></button>`).join("");
      }
      for (const st of ING_ORDER) {
        const list = entries.filter(([, e]) => e.status === st).sort((a, b) => a[0].localeCompare(b[0]));
        if (list.length) html += `<div class="sec">${ING_STATUS[st].e} ${ING_STATUS[st].t} (${list.length})</div>` + list.map(([n, e]) => rowHTML(n, e)).join("");
      }
      if (unrated.length) html += `<div class="sec">Eaten often, not rated yet</div><div class="chips">${unrated.map(([x, n]) => `<button class="chip" data-open="${esc(x)}">${esc(x)} <span style="color:var(--ink-3)">${n}×</span></button>`).join("")}</div>`;
      if (!entries.length && !unrated.length) html += `<div class="empty" style="padding:24px 10px"><span class="big">📒</span>Type an ingredient above to add it — or tap any ingredient on a recipe to rate it.</div>`;
    }
    body.innerHTML = html;
    $$("[data-open]", body).forEach(b => b.onclick = () => openRateIngredient(b.dataset.open, paint));
    $$("[data-quick]", body).forEach(b => b.onclick = async () => { await saveIng(query, b.dataset.quick, ""); toast(`${ING_STATUS[b.dataset.quick].e} ${query} saved`); paint(); render(); });
  };
  const rowHTML = (n, e) => `<button class="ing-row" data-open="${esc(n)}"><span class="ing-dot">${ING_STATUS[e.status].e}</span><span class="ing-t"><b>${esc(n)}</b>${e.note ? `<small>${esc(e.note)}</small>` : ""}</span><span class="go">›</span></button>`;
  let t; q.oninput = () => { clearTimeout(t); t = setTimeout(paint, 150); };
  paint();
}

/* After a rough meal: "anything you suspect?" — marks picks as ❓ Not sure */
function openSuspect(meal) {
  const r = meal.recipeId ? findRecipe(meal.recipeId) : null;
  const ings = [...(r ? ingredientsOf(r.ingredients) : ingredientsOf(meal.ingredients || []))].filter(x => !S.ing[x] || S.ing[x].status !== "bad");
  if (!ings.length) return;
  const picked = new Set();
  const w = openSheet(`<h2>Sorry it was rough 💛</h2>
    <div class="small-print" style="margin:-8px 0 14px">Anything in <b>${esc(meal.name)}</b> you suspect? Tapped ones go on your list as ❓ Not sure, so you can keep an eye on them.</div>
    <div class="chips">${ings.map(x => `<button class="chip" data-x="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" id="sSkip">Not sure / skip</button><button class="btn primary" id="sSave">Save</button></div>`);
  $$("[data-x]", w).forEach(b => b.onclick = () => { const x = b.dataset.x; picked.has(x) ? picked.delete(x) : picked.add(x); b.classList.toggle("on"); });
  $("#sSkip", w).onclick = () => w.close();
  $("#sSave", w).onclick = async () => {
    const d = new Date(meal.at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    for (const x of picked) if (!S.ing[x]) await saveIng(x, "unsure", `suspected after ${meal.name} (${d})`);
    w.close(); render(); if (picked.size) toast(`❓ ${picked.size} added to My ingredients`);
  };
}
