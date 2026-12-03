/* 💧 Water + ⚡ electrolytes, and 💊 meds & infusions */

/* ---------------- Hydration ---------------- */
// S.hyd = { "YYYY-MM-DD": { w: cups, e: servings } }, S.hydGoal = { w: 8, e: 2, on: true }
const hydToday = () => S.hyd[todayKey()] || { w: 0, e: 0 };

function hydrationHTML() {
  if (!S.hydGoal.on) return "";
  const t = hydToday(), g = S.hydGoal;
  const cell = (k, emoji, label, unit, n, goal) => `
    <div class="hyd-cell ${goal && n >= goal ? "done" : ""}">
      <button class="hyd-btn" data-hyd="${k}" data-d="-1" aria-label="minus">−</button>
      <div class="hyd-mid" data-hydgoal="1"><span class="hyd-e">${emoji}</span><b>${n}${goal ? `<small>/${goal}</small>` : ""}</b><small>${label}${unit ? ` · ${unit}` : ""}</small></div>
      <button class="hyd-btn plus" data-hyd="${k}" data-d="1" aria-label="plus">＋</button>
    </div>`;
  return `<div class="hyd-row">${cell("w", "💧", "Water", "cups", t.w, g.w)}${g.e ? cell("e", "⚡", "Electrolytes", "", t.e, g.e) : ""}</div>`;
}
async function addHyd(k, d) {
  const key = todayKey(), cur = { w: 0, e: 0, ...(S.hyd[key] || {}) };
  cur[k] = Math.max(0, (cur[k] || 0) + d);
  S.hyd[key] = cur;
  await DB.setKV("hydration", S.hyd);
}
function bindHydration() {
  $$("[data-hyd]").forEach(b => b.onclick = async e => {
    e.stopPropagation();
    await addHyd(b.dataset.hyd, +b.dataset.d);
    const t = hydToday(), g = S.hydGoal;
    if (+b.dataset.d > 0 && b.dataset.hyd === "w" && t.w === g.w) toast("Water goal hit 💧💛");
    else if (+b.dataset.d > 0) toast(b.dataset.hyd === "w" ? "💧 +1 cup" : "⚡ +1 electrolyte");
    render();
  });
  $$("[data-hydgoal]").forEach(b => b.onclick = openHydGoal);
}
function openHydGoal() {
  const g = S.hydGoal;
  const w = openSheet(`<h2>Water & electrolytes</h2>
    <div class="small-print" style="margin:-8px 0 14px">Tap ＋ each time you finish a cup of water (about 8 oz) or an electrolyte drink/packet. Ask your care team what goal makes sense for you.</div>
    <div class="lbl">Water goal (cups a day)</div>
    <div class="chips" style="margin-bottom:16px">${[4, 6, 8, 10, 12].map(n => `<button class="chip ${g.w === n ? "on" : ""}" data-w="${n}">${n}</button>`).join("")}</div>
    <div class="lbl">Electrolyte goal (a day)</div>
    <div class="chips" style="margin-bottom:16px">${[0, 1, 2, 3, 4].map(n => `<button class="chip ${g.e === n ? "on" : ""}" data-e="${n}">${n === 0 ? "Don't track" : n}</button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" id="hydHide">${g.on ? "Hide from feed" : "Show on feed"}</button><button class="btn primary" id="hydOk">Done</button></div>`);
  $$("[data-w]", w).forEach(b => b.onclick = () => { g.w = +b.dataset.w; $$("[data-w]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $$("[data-e]", w).forEach(b => b.onclick = () => { g.e = +b.dataset.e; $$("[data-e]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#hydHide", w).onclick = async () => { g.on = !g.on; await DB.setKV("hydGoal", g); w.close(); render(); };
  $("#hydOk", w).onclick = async () => { await DB.setKV("hydGoal", g); w.close(); render(); };
}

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
