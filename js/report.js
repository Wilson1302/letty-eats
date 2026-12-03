/* 🩺 Doctor report — a clean one-pager for GI appointments. Print or save as PDF. */

function openReportPicker() {
  const w = openSheet(`<h2>🩺 Doctor report</h2>
    <div class="small-print" style="margin:-8px 0 14px">A summary of your check-ins, labs, meds, drinks, weight and food patterns, to print or save as a PDF for appointments.</div>
    <div class="lbl">Cover the last…</div>
    <div class="chips">${[[30, "30 days"], [90, "3 months"], [180, "6 months"], [365, "1 year"]].map(([d, t]) => `<button class="chip ${d === 90 ? "on" : ""}" data-rd="${d}">${t}</button>`).join("")}</div>
    <div class="actions"><button class="btn primary" id="rGo">Make report</button></div>`);
  let days = 90;
  $$("[data-rd]", w).forEach(b => b.onclick = () => { days = +b.dataset.rd; $$("[data-rd]", w).forEach(x => x.classList.toggle("on", x === b)); });
  $("#rGo", w).onclick = () => { w.close(); openReport(days); };
}

const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const f1 = n => n == null ? "—" : (Math.round(n * 10) / 10).toString();
const fd = k => Charts.fmtDay(k);

function openReport(n) {
  const today = todayKey(), from = addDays(today, -(n - 1));
  const days = []; for (let i = 0; i < n; i++) days.push(addDays(from, i));
  const inR = k => k >= from && k <= today;
  const cis = S.checkins.filter(c => inR(c.date)).sort((a, b) => a.date.localeCompare(b.date));
  const meals = S.meals.filter(m => inR(dayKey(m.at)));
  const rated = meals.filter(m => m.sit);
  const hydDays = days.filter(d => hydDay(d).oz > 0);
  const orsDays = hydDays.filter(d => hydDay(d).ors > 0);
  const kByDay = {}; meals.forEach(m => { if (m.kcal) kByDay[dayKey(m.at)] = (kByDay[dayKey(m.at)] || 0) + m.kcal; });
  const kDays = Object.keys(kByDay);
  const mByDay = {}; meals.forEach(m => { if (m.p == null && m.f == null && m.c == null) return; const d = dayKey(m.at); mByDay[d] = mByDay[d] || { p: 0, f: 0, c: 0 }; mByDay[d].p += m.p || 0; mByDay[d].f += m.f || 0; mByDay[d].c += m.c || 0; });
  const pDays = Object.keys(mByDay);
  const wts = weightPoints().filter(p => inR(p.x));
  const wAll = weightPoints();
  const ins = computeInsights(S.meals, S.checkins, n);
  const better = ins.groups.filter(g => g.diff > 0.2).slice(0, 4), worse = ins.groups.filter(g => g.diff < -0.2).slice(-4).reverse();
  const tests = [...new Set(S.labs.map(l => l.test))];
  const mainTest = tests.find(t => /calprotectin|crp/i.test(t)) || tests[0];
  const lf = mainTest ? computeLabFood(S.meals, S.labs, findRecipe, mainTest, S.labLook || 0) : null;
  const medsInRange = S.meds.filter(m => (!m.stop || m.stop >= from) && (!m.start || m.start <= today));
  const ingBad = Object.entries(S.ing).filter(([, e]) => e.status === "bad"), ingUnsure = Object.entries(S.ing).filter(([, e]) => e.status === "unsure"), ingGood = Object.entries(S.ing).filter(([, e]) => e.status === "good");
  const notes = cis.filter(c => c.note).slice(-8).reverse();
  const bath = cis.filter(c => c.bathroom != null).map(c => c.bathroom);
  const rough = cis.filter(c => c.feel <= 2).length;
  const R = S.rules;

  const html = `
  <div class="paper" id="report">
    <div class="rp-head">
      <div><h1>Food & Symptom Summary</h1>
      <div class="rp-sub">${S.name ? `<b>${esc(S.name)}</b> · ` : ""}${fd(from)} – ${fd(today)}, ${new Date().getFullYear()} · ${n} days</div></div>
      <div class="rp-sub" style="text-align:right">Generated ${new Date().toLocaleDateString()}<br>Self-reported</div>
    </div>

    <div class="rp-kpis">
      <div><b>${f1(avg(cis.map(c => c.feel)))}</b><span>Avg tummy (1–5)</span></div>
      <div><b>${f1(avg(cis.map(c => c.pain)))}</b><span>Avg pain (0–10)</span></div>
      <div><b>${rough}</b><span>Rough days (of ${cis.length} logged)</span></div>
      <div><b>${f1(meals.length / n)}</b><span>Meals logged / day</span></div>
      <div><b>${bath.length ? f1(avg(bath)) : "—"}</b><span>Bathroom trips / day</span></div>
      <div><b>${hydDays.length ? Math.round(avg(hydDays.map(d => hydDay(d).oz))) + " oz" : "—"}</b><span>Fluids / day (${hydDays.length} day${hydDays.length === 1 ? "" : "s"} logged)${orsDays.length ? ` · rehydration drinks on ${orsDays.length} day${orsDays.length === 1 ? "" : "s"}` : ""}</span></div>
      ${kDays.length ? `<div><b>${fmtKcal(avg(kDays.map(d => kByDay[d])))}</b><span>Calories / day (≈, ${kDays.length} day${kDays.length === 1 ? "" : "s"} logged)</span></div>` : ""}
      ${pDays.length ? `<div><b>${Math.round(avg(pDays.map(d => mByDay[d].p)))}g</b><span>Protein / day (≈) · fat ${Math.round(avg(pDays.map(d => mByDay[d].f)))}g · carbs ${Math.round(avg(pDays.map(d => mByDay[d].c)))}g</span></div>` : ""}
      ${wts.length ? `<div><b>${wts[wts.length - 1].y} ${wtUnit()}</b><span>Latest weight${wts.length > 1 ? ` (${(wts[wts.length - 1].y - wts[0].y >= 0 ? "+" : "") + f1(wts[wts.length - 1].y - wts[0].y)} since ${fd(wts[0].x)})` : ""}</span></div>` : ""}
    </div>

    <h2>How I've felt</h2>
    <div class="rp-cap">Daily tummy score (1 = rough, 5 = great). Dashed lines: 💊 med started, ✋ stopped, 💉/🏥 shot or infusion.</div>
    <div id="rpFeel"></div>
    <div class="rp-cap">Pain (0–10)</div>
    <div id="rpPain"></div>
    ${bath.length ? `<div class="rp-cap">Bathroom trips per day</div><div id="rpBath"></div>` : ""}
    ${wAll.length > 1 ? `<h2>Weight</h2><div class="rp-cap">All weigh-ins (${wtUnit()})</div><div id="rpWt"></div>
      <table class="rp-table"><tr><th>Date</th>${wAll.slice(-8).map(p => `<td>${fd(p.x)} '${p.x.slice(2, 4)}</td>`).join("")}</tr><tr><th>${wtUnit()}</th>${wAll.slice(-8).map(p => `<td><b>${p.y}</b></td>`).join("")}</tr></table>` : ""}

    ${tests.length ? `<h2>Lab results</h2>
      ${tests.map((t, i) => { const ls = S.labs.filter(l => l.test === t).sort((a, b) => a.date.localeCompare(b.date)); return `
        <div class="rp-cap"><b>${esc(t)}</b> (${esc(ls[0].unit || "")}) — all results on file</div><div id="rpLab${i}"></div>
        <table class="rp-table"><tr><th>Date</th>${ls.slice(-8).map(l => `<td>${fd(l.date)} '${l.date.slice(2, 4)}</td>`).join("")}</tr><tr><th>Result</th>${ls.slice(-8).map(l => `<td><b>${l.value}</b></td>`).join("")}</tr></table>`; }).join("")}` : ""}

    <h2>Meds & infusions</h2>
    ${medsInRange.length ? `<table class="rp-table rows"><tr><th>Medication</th><th>Dose / schedule</th><th>Started</th><th>Logged in period</th></tr>
      ${medsInRange.map(m => { const ls = logsFor(m.id).filter(l => inR(dayKey(l.at))); return `<tr><td>${MED_TYPES[m.type]?.e || ""} ${esc(m.name)}${m.stop ? ` <i>(stopped ${fd(m.stop)})</i>` : ""}</td><td>${esc([m.dose, m.schedule].filter(Boolean).join(", ") || "—")}</td><td>${m.start ? fd(m.start) : "—"}</td><td>${ls.length ? `${ls.length}×${(m.type === "infusion" || m.type === "shot") ? ": " + ls.slice().reverse().map(l => fd(dayKey(l.at))).join(", ") : ""}` : "—"}</td></tr>`; }).join("")}</table>` : `<div class="rp-cap">None logged.</div>`}

    <h2>Food patterns</h2>
    <div class="rp-cap">Compares how meals sat (and that day's + next day's check-in) for each food group against the overall average. Correlations from self-tracking — not a diagnosis.</div>
    <div class="rp-cols">
      <div><b>Seemed to sit better</b>${better.length ? `<ul>${better.map(g => `<li>${GROUP_BY_ID[g.id]?.label || g.id} <span>(+${f1(g.diff)}, ${g.n} meals)</span></li>`).join("")}</ul>` : `<p>Not enough data yet</p>`}</div>
      <div><b>Seemed rougher</b>${worse.length ? `<ul>${worse.map(g => `<li>${GROUP_BY_ID[g.id]?.label || g.id} <span>(${f1(g.diff)}, ${g.n} meals)</span></li>`).join("")}</ul>` : `<p>Not enough data yet</p>`}</div>
    </div>
    ${lf && lf.suspects.length ? `<div class="rp-cap" style="margin-top:10px"><b>Ingredients eaten more often before ${esc(mainTest)} rose</b> (${lf.confidence.toLowerCase()}; ${lf.upCount} rise${lf.upCount === 1 ? "" : "s"} vs ${lf.restCount} other stretch${lf.restCount === 1 ? "" : "es"}):
      ${lf.suspects.slice(0, 6).map(s => `${esc(s.x)} (${s.inUps}/${s.ups} vs ${s.inRest}/${s.rest})`).join(" · ")}</div>` : ""}
    <div class="rp-cap">Meals logged: ${meals.length}${rated.length ? ` · sat rough: ${rated.filter(m => m.sit === 1).length} of ${rated.length} rated` : ""}</div>

    <h2>My food list</h2>
    ${!(R.allergies?.length || R.nogo?.length || R.flare?.length || R.small?.length || ingBad.length || ingUnsure.length || ingGood.length) ? `<div class="rp-cap">Nothing added yet.</div>` : ""}
    <div class="rp-cols">
      <div>${R.allergies?.length ? `<p><b>Allergies:</b> ${R.allergies.map(esc).join(", ")}</p>` : ""}
        ${R.nogo?.length ? `<p><b>Can't eat:</b> ${R.nogo.map(esc).join(", ")}</p>` : ""}
        ${R.flare?.length ? `<p><b>Avoid in flares:</b> ${R.flare.map(esc).join(", ")}</p>` : ""}
        ${R.small?.length ? `<p><b>Small amounts OK:</b> ${R.small.map(esc).join(", ")}</p>` : ""}</div>
      <div>${ingBad.length ? `<p><b>❌ Don't sit well:</b> ${ingBad.map(([x, e]) => esc(ingLabel(x)) + (e.note ? ` <span>(${esc(e.note)})</span>` : "")).join(", ")}</p>` : ""}
        ${ingUnsure.length ? `<p><b>❓ Watching:</b> ${ingUnsure.map(([x, e]) => esc(ingLabel(x)) + (e.note ? ` <span>(${esc(e.note)})</span>` : "")).join(", ")}</p>` : ""}
        ${ingGood.length ? `<p><b>✅ Sit well:</b> ${ingGood.map(([x]) => esc(ingLabel(x))).join(", ")}</p>` : ""}</div>
    </div>

    ${notes.length ? `<h2>Recent notes</h2><ul class="rp-notes">${notes.map(c => `<li><b>${fd(c.date)}</b> — ${FEEL[c.feel].t.toLowerCase()}, pain ${c.pain}/10: ${esc(c.note)}</li>`).join("")}</ul>` : ""}

    <div class="rp-foot">Self-reported data from a personal food & symptom tracking app. Patterns are correlations, not a diagnosis or medical advice.</div>
  </div>`;

  const w = openSheet(`<div class="rp-actions"><button class="btn primary" id="rpPrint">🖨️ Print / Save PDF</button></div>${html}`, { full: true });
  w.querySelector(".sheet").classList.add("report-sheet");
  Charts.line($("#rpFeel", w), { points: cis.map(c => ({ x: c.date, y: c.feel })), days, yMin: 1, yMax: 5, yTicks: [1, 3, 5], color: "#d9692b", height: 150, markers: medMarkers(), empty: "No check-ins in this period" });
  Charts.line($("#rpPain", w), { points: cis.map(c => ({ x: c.date, y: c.pain })), days, yMin: 0, yMax: 10, yTicks: [0, 5, 10], color: "#c43c4c", height: 120, empty: "No check-ins in this period" });
  if ($("#rpBath", w)) Charts.line($("#rpBath", w), { points: cis.filter(c => c.bathroom != null).map(c => ({ x: c.date, y: c.bathroom })), days, yMin: 0, yMax: Math.max(6, ...bath), color: "#7a4fa8", height: 110 });
  if ($("#rpWt", w)) Charts.line($("#rpWt", w), { points: wAll, connectGaps: true, color: "#2f8a68", height: 120, yMin: Math.floor(Math.min(...wAll.map(p => p.y)) - 3), yMax: Math.ceil(Math.max(...wAll.map(p => p.y)) + 3) });
  tests.forEach((t, i) => {
    const ls = S.labs.filter(l => l.test === t).sort((a, b) => a.date.localeCompare(b.date));
    Charts.line($("#rpLab" + i, w), { points: ls.map(l => ({ x: l.date, y: l.value })), connectGaps: true, color: "#b07800", height: 130, markers: medMarkers() });
  });
  $("#rpPrint", w).onclick = () => {
    // Print only the report: copy it to a top-level print area, print, then clean up.
    const area = document.createElement("div"); area.id = "printArea";
    area.appendChild($("#report", w).cloneNode(true));
    document.body.appendChild(area); document.body.classList.add("printing");
    const done = () => { area.remove(); document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(() => { window.print(); setTimeout(done, 1500); }, 50);
  };
}
