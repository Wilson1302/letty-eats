/* 💧 Drinks, ⚖️ weight, and 💊 meds & infusions */

/* ---------------- Drinks ----------------
   Logged in fluid ounces (1 cup = 8 oz). Every drink counts toward the fluid total;
   oral rehydration drinks (Pedialyte, Liquid I.V., DripDrop, homemade ORS…) are also counted on their own.
   Default goal 74 oz ≈ 9 cups: the US National Academies' reference intake from drinks for adult women.
   It's a starting point, not a rule — diarrhea, heat and exercise raise needs, so the care team has the final say.
   S.hyd = { "YYYY-MM-DD": { oz, ors, log: [{ t, k, oz }] } }  (older entries { w: cups, e: count } are read too)
   S.hydGoal = { oz: 74, ors: 0, on: true } */
const DRINKS = {
  water: { e: "💧", t: "Water" },
  ors: { e: "⚡", t: "Rehydration drink", hint: "Pedialyte, Liquid I.V., DripDrop, homemade ORS" },
  sports: { e: "🏃", t: "Sports drink", hint: "Gatorade, Powerade…" },
  other: { e: "🥤", t: "Other drink", hint: "juice, tea, milk, broth…" }
};
const DEFAULT_OZ_GOAL = 74;
function hydDay(d) {
  const h = S.hyd[d]; if (!h) return { oz: 0, ors: 0, log: [] };
  if (h.oz == null) return { oz: (h.w || 0) * 8, ors: h.e || 0, log: [] };   // older cup-based entries
  return { oz: h.oz || 0, ors: h.ors || 0, log: h.log || [] };
}
const hydToday = () => hydDay(todayKey());
function hydGoalNorm() {
  const g = S.hydGoal || {};
  if (g.oz == null) { g.oz = g.w && g.w !== 8 ? g.w * 8 : DEFAULT_OZ_GOAL; g.ors = 0; delete g.w; delete g.e; }
  if (g.on == null) g.on = true;
  S.hydGoal = g; return g;
}
const cupsTxt = oz => { const c = Math.round(oz / 8 * 10) / 10; return `${c} cup${c === 1 ? "" : "s"}`; };

function hydrationHTML() {
  const g = hydGoalNorm(); if (!g.on) return "";
  const t = hydToday(), pct = Math.min(100, t.oz / g.oz * 100);
  return `<div class="drink-card ${t.oz >= g.oz ? "done" : ""}">
    <button class="dc-top" data-hydgoal="1"><span class="dc-e">💧</span><span class="dc-t"><b>${Math.round(t.oz)} <small>of ${g.oz} oz</small></b><small>${cupsTxt(t.oz)} so far · 1 cup = 8 oz${t.ors || g.ors ? ` · ⚡ ${t.ors}${g.ors ? "/" + g.ors : ""} rehydration` : ""}</small></span><span class="go">›</span></button>
    <div class="dc-bar"><span style="width:${pct}%"></span></div>
    <div class="dc-btns"><button class="btn small" data-drink="water" data-oz="8">＋ 1 cup (8 oz)</button><button class="btn small" data-drink="pick">＋ Other amount / drink</button></div>
  </div>`;
}
async function addDrink(k, oz, at) {
  const key = dayKey(at || new Date()), cur = hydDay(key);
  cur.log.push({ t: (at || new Date()).toISOString(), k, oz });
  cur.oz += oz; if (k === "ors") cur.ors += 1;
  S.hyd[key] = cur;
  await DB.setKV("hydration", S.hyd);
  const g = hydGoalNorm();
  if (key === todayKey() && cur.oz >= g.oz && cur.oz - oz < g.oz) toast("Fluid goal hit 💧💛"); else toast(`${DRINKS[k].e} +${oz} oz`);
}
async function removeDrink(key, i) {
  const cur = hydDay(key), d = cur.log[i]; if (!d) return;
  cur.log.splice(i, 1); cur.oz = Math.max(0, cur.oz - d.oz); if (d.k === "ors") cur.ors = Math.max(0, cur.ors - 1);
  S.hyd[key] = cur; await DB.setKV("hydration", S.hyd);
}
function bindHydration() {
  $$("[data-drink]").forEach(b => b.onclick = async e => {
    e.stopPropagation();
    if (b.dataset.drink === "pick") return openAddDrink();
    await addDrink(b.dataset.drink, +b.dataset.oz); render();
  });
  $$("[data-hydgoal]").forEach(b => b.onclick = openDrinks);
}
function openAddDrink(after) {
  let k = "water", oz = 8;
  const w = openSheet(`<h2>Add a drink</h2>
    <div class="lbl">What was it?</div>
    <div class="drink-kinds">${Object.entries(DRINKS).map(([id, d]) => `<button data-k="${id}" class="${id === k ? "on" : ""}"><span>${d.e}</span><b>${d.t}</b>${d.hint ? `<small>${d.hint}</small>` : ""}</button>`).join("")}</div>
    <div class="lbl" style="margin-top:14px">How much? <span style="font-weight:600;color:var(--ink-3)">(fluid oz)</span></div>
    <div class="chips">${[4, 8, 12, 16, 20, 24, 32, 40].map(n => `<button class="chip ${n === oz ? "on" : ""}" data-oz="${n}">${n} oz${n % 8 === 0 ? ` <span style="color:var(--ink-3)">· ${n / 8} cup${n === 8 ? "" : "s"}</span>` : ""}</button>`).join("")}</div>
    <div class="field" style="margin-top:12px"><label>Or type it</label><input class="input" id="dOz" inputmode="decimal" placeholder="oz" value=""></div>
    <div class="small-print">💡 Sports drinks usually have more sugar and less sodium than true rehydration drinks, so they're logged separately.</div>
    <div class="actions"><button class="btn primary" id="dAdd">Add</button></div>`);
  $$("[data-k]", w).forEach(b => b.onclick = () => { k = b.dataset.k; $$("[data-k]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $$("[data-oz]", w).forEach(b => b.onclick = () => { oz = +b.dataset.oz; $("#dOz", w).value = ""; $$("[data-oz]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#dOz", w).oninput = () => $$("[data-oz]", w).forEach(x => x.classList.remove("on"));
  $("#dAdd", w).onclick = async () => {
    const typed = parseFloat($("#dOz", w).value.replace(",", "."));
    const amt = typed > 0 ? typed : oz;
    if (!(amt > 0) || amt > 200) { toast("How many oz? 🙂"); return; }
    await addDrink(k, amt); w.close(); render(); if (after) after();
  };
}
function openDrinks() {
  const g = hydGoalNorm();
  const w = openSheet(`<div id="drBody"></div>`);
  const paint = () => {
    const key = todayKey(), t = hydToday();
    $("#drBody", w).innerHTML = `<h2>💧 Drinks today</h2>
      <div class="small-print" style="margin:-8px 0 12px"><b>${Math.round(t.oz)} oz</b> (${cupsTxt(t.oz)}) of your ${g.oz} oz goal${t.ors ? ` · ⚡ ${t.ors} rehydration drink${t.ors === 1 ? "" : "s"}` : ""}</div>
      ${t.log.length ? t.log.map((d, i) => `<div class="log-item"><span class="le">${DRINKS[d.k]?.e || "🥤"}</span><span class="lt"><b>${DRINKS[d.k]?.t || "Drink"} · ${d.oz} oz</b><span>${new Date(d.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span></span><button class="slot-b" data-rm="${i}" aria-label="remove">✕</button></div>`).join("") : `<div class="small-print">${t.oz ? "Added with the older counter." : "Nothing yet today."}</div>`}
      <div class="actions"><button class="btn" id="drAdd">＋ Add a drink</button></div>
      <div class="sec">Goals</div>
      <div class="field"><label>Daily fluid goal (oz)</label><input class="input" id="gOz" inputmode="decimal" value="${g.oz}"><div class="small-print" id="gCups">${cupsTxt(g.oz)}</div></div>
      <div class="small-print" style="margin-top:-6px">74 oz (about 9 cups) is the US National Academies' reference amount from drinks for adult women. Food adds roughly another 20%. Diarrhea, heat and exercise raise what you need, so ask your care team what's right for you.</div>
      <div class="lbl" style="margin-top:14px">Rehydration drinks goal</div>
      <div class="chips">${[0, 1, 2, 3, 4].map(n => `<button class="chip ${g.ors === n ? "on" : ""}" data-orsg="${n}">${n === 0 ? "No goal" : n + " a day"}</button>`).join("")}</div>
      <div class="small-print">Only set this if your doctor or dietitian gave you one.</div>
      <div class="actions"><button class="btn ghost" id="hydHide">${g.on ? "Hide from feed" : "Show on feed"}</button><button class="btn primary" id="hydOk">Done</button></div>`;
    $$("[data-rm]", w).forEach(b => b.onclick = async () => { await removeDrink(key, +b.dataset.rm); paint(); render(); });
    $("#drAdd", w).onclick = () => openAddDrink(paint);
    $("#gOz", w).oninput = e => { const v = parseFloat(e.target.value); $("#gCups", w).textContent = v > 0 ? cupsTxt(v) : ""; };
    $$("[data-orsg]", w).forEach(b => b.onclick = () => { g.ors = +b.dataset.orsg; $$("[data-orsg]", w).forEach(x => x.classList.toggle("on", x === b)); });
    $("#hydHide", w).onclick = async () => { g.on = !g.on; await DB.setKV("hydGoal", g); w.close(); render(); };
    $("#hydOk", w).onclick = async () => { const v = parseFloat($("#gOz", w).value); if (v > 0 && v < 400) g.oz = Math.round(v); await DB.setKV("hydGoal", g); w.close(); render(); };
  };
  paint();
}

/* ---------------- Weight ----------------
   Optional. Lives in the Tracker and the doctor report — never on the feed. */
const wtUnit = () => S.weightUnit || "lb";
const toUnit = (v, from, to) => from === to ? v : to === "kg" ? v / 2.20462 : v * 2.20462;
function openWeight(existing) {
  const e = existing || { date: todayKey(), value: "", unit: wtUnit(), note: "" };
  let unit = e.unit || wtUnit();
  const w = openSheet(`<h2>⚖️ Weight</h2>
    <div class="small-print" style="margin:-8px 0 12px">Weigh-ins help your doctor spot changes over time. Log as often or as rarely as you like.</div>
    <div class="field"><label>Date</label><input class="input" type="date" id="wDate" value="${e.date}"></div>
    <div class="row"><div class="field"><label>Weight</label><input class="input" id="wVal" inputmode="decimal" value="${esc(e.value)}" placeholder="0.0"></div>
    <div class="field"><label>Unit</label><div class="seg" id="wUnit" style="margin:0">${["lb", "kg"].map(u => `<button data-u="${u}" class="${u === unit ? "on" : ""}">${u}</button>`).join("")}</div></div></div>
    <div class="field"><label>Note <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label><input class="input" id="wNote" value="${esc(e.note || "")}" placeholder="doctor's scale, after a flare…"></div>
    <div class="actions">${existing ? `<button class="btn danger" id="wDel">🗑 Delete</button>` : ""}<button class="btn primary" id="wSave">Save</button></div>`);
  $$("[data-u]", w).forEach(b => b.onclick = () => { unit = b.dataset.u; $$("[data-u]", w).forEach(x => x.classList.toggle("on", x === b)); });
  if (existing) $("#wDel", w).onclick = async () => { if (!confirm("Delete this weigh-in?")) return; S.weights = S.weights.filter(x => x.id !== e.id); await DB.setKV("weights", S.weights); w.close(); render(); };
  $("#wSave", w).onclick = async () => {
    const v = parseFloat($("#wVal", w).value.replace(",", "."));
    if (!(v > 0)) { toast("Enter a number 🙂"); return; }
    const rec = { id: e.id || uid(), date: $("#wDate", w).value || todayKey(), value: v, unit, note: $("#wNote", w).value.trim() };
    S.weights = [...S.weights.filter(x => x.id !== rec.id), rec].sort((a, b) => a.date.localeCompare(b.date));
    S.weightUnit = unit; await DB.setKV("weights", S.weights); await DB.setKV("weightUnit", unit);
    w.close(); render(); toast("Saved ⚖️");
  };
}
const weightPoints = () => S.weights.slice().sort((a, b) => a.date.localeCompare(b.date)).map(x => ({ x: x.date, y: Math.round(toUnit(x.value, x.unit, wtUnit()) * 10) / 10, wt: x }));

/* ---------------- Meds & infusions ---------------- */
const MED_TYPES = {
  pill: { e: "💊", t: "Pill / capsule" }, shot: { e: "💉", t: "Shot / injection" },
  infusion: { e: "🏥", t: "Infusion" }, liquid: { e: "🥄", t: "Liquid" }, other: { e: "✨", t: "Other" }
};
const activeMeds = () => S.meds.filter(m => !m.stop || m.stop >= todayKey()).sort((a, b) => a.name.localeCompare(b.name));
const logsFor = id => S.medlogs.filter(l => l.medId === id).sort((a, b) => b.at.localeCompare(a.at));
function nextDue(m) {
  if (!m.everyDays) return null;
  const last = logsFor(m.id)[0];
  const from = last ? dayKey(last.at) : m.start;
  return from ? addDays(from, +m.everyDays) : null;
}
const daysUntil = d => Math.round((new Date(d + "T12:00") - new Date(todayKey() + "T12:00")) / 864e5);
function dueText(d) {
  const n = daysUntil(d);
  return n < 0 ? `overdue by ${-n} day${n === -1 ? "" : "s"}` : n === 0 ? "due today" : n === 1 ? "due tomorrow" : `in ${n} days`;
}

/* Feed nudge for shots/infusions coming up */
function medNudgeHTML() {
  const soon = activeMeds().map(m => ({ m, d: nextDue(m) })).filter(x => x.d && daysUntil(x.d) <= 3).sort((a, b) => a.d.localeCompare(b.d))[0];
  if (!soon) return "";
  return `<button class="nudge" data-medn="1"><span class="n-emoji">${MED_TYPES[soon.m.type]?.e || "💊"}</span><div><b>${esc(soon.m.name)} ${dueText(soon.d)}</b><span>${Charts.fmtDay(soon.d)} · tap when it's done</span></div><span class="go">›</span></button>`;
}

function openMeds() {
  const w = openSheet(`<div id="medBody"></div>`);
  const paint = () => {
    const act = activeMeds(), stopped = S.meds.filter(m => m.stop && m.stop < todayKey());
    const recent = S.medlogs.slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 25);
    $("#medBody", w).innerHTML = `<h2>💊 Meds & infusions</h2>
      <div class="small-print" style="margin:-8px 0 14px">Keep track of what you take and when. Infusion and shot dates show up on your lab charts and in the doctor report.</div>
      ${act.length ? act.map(m => {
        const last = logsFor(m.id)[0], nd = nextDue(m);
        return `<div class="med-card">
          <div class="med-top"><span class="med-e">${MED_TYPES[m.type]?.e || "💊"}</span>
            <div class="med-t"><b>${esc(m.name)}</b><small>${[m.dose, m.schedule].filter(Boolean).map(esc).join(" · ") || MED_TYPES[m.type]?.t}</small></div>
            <button class="slot-b" data-medit="${m.id}">✏️</button></div>
          <div class="med-meta">${last ? `Last: ${new Date(last.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : "Not logged yet"}${nd ? ` · <span class="${daysUntil(nd) < 0 ? "overdue" : ""}">Next: ${Charts.fmtDay(nd)} (${dueText(nd)})</span>` : ""}</div>
          <button class="btn primary small" data-took="${m.id}" style="width:100%;margin-top:10px">✓ Took it${m.type === "infusion" ? " / had it" : ""}</button>
        </div>`; }).join("") : `<div class="empty" style="padding:20px"><span class="big">💊</span>No meds added yet.</div>`}
      <div class="actions"><button class="btn" id="medAdd">＋ Add a med or infusion</button></div>
      ${stopped.length ? `<div class="sec">Stopped</div>${stopped.map(m => `<button class="ing-row" data-medit="${m.id}"><span class="ing-dot">${MED_TYPES[m.type]?.e || "💊"}</span><span class="ing-t"><b>${esc(m.name)}</b><small>${m.start ? Charts.fmtDay(m.start) : "?"} → ${Charts.fmtDay(m.stop)}</small></span><span class="go">›</span></button>`).join("")}` : ""}
      ${recent.length ? `<div class="sec">History</div>${recent.map(l => { const m = S.meds.find(x => x.id === l.medId); return `<button class="log-item" data-medlog="${l.id}"><span class="le">${MED_TYPES[m?.type]?.e || "💊"}</span><span class="lt"><b>${esc(m ? m.name : "Removed med")}</b><span>${new Date(l.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}${l.note ? " · " + esc(l.note) : ""}</span></span></button>`; }).join("")}` : ""}`;
    $("#medAdd", w).onclick = () => openMedEditor(null, paint);
    $$("[data-medit]", w).forEach(b => b.onclick = () => openMedEditor(S.meds.find(m => m.id === b.dataset.medit), paint));
    $$("[data-took]", w).forEach(b => b.onclick = () => openTook(S.meds.find(m => m.id === b.dataset.took), paint));
    $$("[data-medlog]", w).forEach(b => b.onclick = async () => {
      if (!confirm("Delete this entry?")) return;
      await DB.del("medlogs", b.dataset.medlog); S.medlogs = S.medlogs.filter(l => l.id !== b.dataset.medlog); paint(); render();
    });
  };
  paint();
}

function openTook(m, after) {
  const w = openSheet(`<h2>${MED_TYPES[m.type]?.e || "💊"} ${esc(m.name)}</h2>
    <div class="field"><label>When</label><input class="input" type="datetime-local" id="tkAt" value="${localInput(new Date())}"></div>
    <div class="field"><label>Note <span style="font-weight:600;color:var(--ink-3)">(optional)</span></label><input class="input" id="tkNote" placeholder="dose change, reaction, felt tired after…"></div>
    <div class="actions"><button class="btn primary" id="tkSave">Log it</button></div>`);
  $("#tkSave", w).onclick = async () => {
    const l = { id: uid(), medId: m.id, at: new Date($("#tkAt", w).value).toISOString(), note: $("#tkNote", w).value.trim() };
    await DB.put("medlogs", l); S.medlogs.push(l);
    w.close(); toast("Logged ✓"); if (after) after(); render();
  };
}

function openMedEditor(m, after) {
  const e = m || { name: "", type: "pill", dose: "", schedule: "", everyDays: "", start: todayKey(), stop: "", note: "" };
  let type = e.type;
  const w = openSheet(`<h2>${m ? "Edit" : "Add"} med</h2>
    <div class="field"><label>Name</label><input class="input" id="mdName" value="${esc(e.name)}" placeholder="e.g. Humira, Entyvio, budesonide"></div>
    <div class="field"><label>Type</label><div class="chips" id="mdType">${Object.entries(MED_TYPES).map(([k, v]) => `<button class="chip ${type === k ? "on" : ""}" data-t="${k}">${v.e} ${v.t}</button>`).join("")}</div></div>
    <div class="row"><div class="field"><label>Dose</label><input class="input" id="mdDose" value="${esc(e.dose)}" placeholder="40 mg"></div>
    <div class="field"><label>How often</label><input class="input" id="mdSched" value="${esc(e.schedule)}" placeholder="every other week"></div></div>
    <div class="field"><label>Remind me every ___ days <span style="font-weight:600;color:var(--ink-3)">(optional — for shots & infusions)</span></label>
      <input class="input" id="mdEvery" inputmode="numeric" value="${esc(e.everyDays || "")}" placeholder="e.g. 14 for every 2 weeks, 56 for every 8 weeks"></div>
    <div class="row"><div class="field"><label>Started</label><input class="input" type="date" id="mdStart" value="${esc(e.start || "")}"></div>
    <div class="field"><label>Stopped <span style="font-weight:600;color:var(--ink-3)">(if stopped)</span></label><input class="input" type="date" id="mdStop" value="${esc(e.stop || "")}"></div></div>
    <div class="field"><label>Notes</label><input class="input" id="mdNote" value="${esc(e.note || "")}" placeholder="prescribed by…, take with food…"></div>
    <div class="actions">${m ? `<button class="btn danger" id="mdDel">🗑 Delete</button>` : ""}<button class="btn primary" id="mdSave">Save</button></div>`);
  $$("#mdType .chip", w).forEach(b => b.onclick = () => { type = b.dataset.t; $$("#mdType .chip", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#mdSave", w).onclick = async () => {
    const name = $("#mdName", w).value.trim(); if (!name) { toast("Add a name"); return; }
    const every = parseInt($("#mdEvery", w).value, 10);
    const rec = { ...e, id: e.id || uid(), name, type, dose: $("#mdDose", w).value.trim(), schedule: $("#mdSched", w).value.trim(),
      everyDays: every > 0 ? every : null, start: $("#mdStart", w).value, stop: $("#mdStop", w).value, note: $("#mdNote", w).value.trim() };
    await DB.put("meds", rec); S.meds = [...S.meds.filter(x => x.id !== rec.id), rec];
    w.close(); toast("Saved 💊"); if (after) after(); render();
  };
  if (m) $("#mdDel", w).onclick = async () => {
    if (!confirm(`Delete ${m.name} and its history?`)) return;
    await DB.del("meds", m.id); for (const l of logsFor(m.id)) await DB.del("medlogs", l.id);
    S.meds = S.meds.filter(x => x.id !== m.id); S.medlogs = S.medlogs.filter(l => l.medId !== m.id);
    w.close(); if (after) after(); render();
  };
}

/* Quick "took a med" from the ＋ menu */
function openTookPicker() {
  const act = activeMeds();
  if (!act.length) { openMedEditor(null); return; }
  if (act.length === 1) { openTook(act[0]); return; }
  const w = openSheet(`<h2>Which one?</h2>${act.map(m => `<button class="ing-row" data-pick="${m.id}"><span class="ing-dot">${MED_TYPES[m.type]?.e || "💊"}</span><span class="ing-t"><b>${esc(m.name)}</b><small>${esc(m.dose || "")}</small></span><span class="go">›</span></button>`).join("")}`);
  $$("[data-pick]", w).forEach(b => b.onclick = () => { w.close(); openTook(S.meds.find(m => m.id === b.dataset.pick)); });
}

/* Markers for lab charts: 💊 started, ✋ stopped, 💉/🏥 each shot or infusion */
function medMarkers() {
  const out = [];
  S.meds.forEach(m => {
    if (m.start) out.push({ x: m.start, e: "💊", label: `Started ${m.name}` });
    if (m.stop) out.push({ x: m.stop, e: "✋", label: `Stopped ${m.name}` });
    if (m.type === "infusion" || m.type === "shot") logsFor(m.id).forEach(l => out.push({ x: dayKey(l.at), e: MED_TYPES[m.type].e, label: m.name }));
  });
  return out;
}
