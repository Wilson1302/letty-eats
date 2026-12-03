/* Hand-rolled SVG charts (no libraries, works offline). Tap/drag to see values. */
const Charts = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const fmtDay = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" }); };

  /*
    Line chart.
    opts: { points:[{x:'YYYY-MM-DD', y:number, label?}], days:[keys in order] | null,
            yMin, yMax, yTicks:[...], yFmt, color, connectGaps, tipFmt(p) }
  */
  function line(container, opts) {
    container.innerHTML = "";
    container.classList.add("chart");
    const W = container.clientWidth || 340, H = opts.height || 190;
    const pad = { l: 34, r: 12, t: 14, b: 26 };
    const pts = opts.points.slice().sort((a, b) => a.x < b.x ? -1 : 1);
    const days = opts.days || pts.map(p => p.x);
    if (!pts.length) { container.innerHTML = `<div class="chart-empty">${opts.empty || "No data yet"}</div>`; return; }
    let yMin = opts.yMin, yMax = opts.yMax;
    if (yMin == null || yMax == null) {
      const ys = pts.map(p => p.y); const lo = Math.min(...ys), hi = Math.max(...ys);
      const span = (hi - lo) || Math.abs(hi) || 1;
      yMin = Math.max(0, lo - span * 0.2); yMax = hi + span * 0.2;
    }
    const idx = Object.fromEntries(days.map((d, i) => [d, i]));
    const n = Math.max(days.length - 1, 1);
    const X = i => pad.l + (days.length === 1 ? (W - pad.l - pad.r) / 2 : (i / n) * (W - pad.l - pad.r));
    const Y = v => pad.t + (1 - (v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": opts.aria || "line chart" });

    // grid + y labels
    const ticks = opts.yTicks || [yMin, (yMin + yMax) / 2, yMax];
    ticks.forEach(t => {
      svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: Y(t), y2: Y(t), class: "grid" }));
      const tx = el("text", { x: pad.l - 8, y: Y(t) + 4, class: "axis", "text-anchor": "end" });
      tx.textContent = opts.yFmt ? opts.yFmt(t) : Math.round(t * 10) / 10;
      svg.appendChild(tx);
    });
    // x labels: first / middle / last
    const xl = days.length > 2 ? [0, Math.floor(days.length / 2), days.length - 1] : days.map((_, i) => i);
    [...new Set(xl)].forEach((i, j, a) => {
      const tx = el("text", { x: X(i), y: H - 6, class: "axis", "text-anchor": j === 0 && a.length > 1 ? "start" : j === a.length - 1 && a.length > 1 ? "end" : "middle" });
      tx.textContent = fmtDay(days[i]);
      svg.appendChild(tx);
    });

    // line segments (break on missing days unless connectGaps)
    const color = opts.color || "var(--accent)";
    let seg = [];
    const flush = () => { if (seg.length > 1) svg.appendChild(el("path", { d: "M" + seg.map(p => `${p[0]},${p[1]}`).join("L"), fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" })); seg = []; };
    let prevI = null;
    pts.forEach(p => {
      const i = idx[p.x]; if (i == null) return;
      if (!opts.connectGaps && prevI != null && i - prevI > 1) flush();
      seg.push([X(i), Y(p.y)]); prevI = i;
    });
    flush();
    // Dots only when there's room for them; long ranges read better as a clean line.
    const dotR = days.length > 45 ? 0 : days.length > 20 ? 2.5 : 4;
    if (dotR) pts.forEach(p => { const i = idx[p.x]; if (i == null) return; svg.appendChild(el("circle", { cx: X(i), cy: Y(p.y), r: dotR, fill: color, stroke: "var(--surface)", "stroke-width": dotR > 3 ? 2 : 1 })); });

    // markers: dashed vertical lines with a small emoji (e.g. 💉 infusion, 💊 started a med)
    (opts.markers || []).forEach(mk => {
      let i = idx[mk.x];
      if (i == null) { const after = days.findIndex(d => d >= mk.x); if (after < 0 || mk.x < days[0]) return; i = after; }
      const x = X(i);
      svg.appendChild(el("line", { x1: x, x2: x, y1: pad.t, y2: H - pad.b, stroke: "var(--ink-3)", "stroke-width": 1, "stroke-dasharray": "2 3" }));
      const t = el("text", { x, y: pad.t - 2, "text-anchor": "middle", "font-size": 11 }); t.textContent = mk.e || "•"; svg.appendChild(t);
    });

    // hover / tap layer
    const cross = el("line", { y1: pad.t, y2: H - pad.b, class: "cross", visibility: "hidden" });
    const dot = el("circle", { r: 6, fill: color, stroke: "var(--surface)", "stroke-width": 2, visibility: "hidden" });
    svg.appendChild(cross); svg.appendChild(dot);
    const hit = el("rect", { x: 0, y: 0, width: W, height: H, fill: "transparent" });
    svg.appendChild(hit);
    container.appendChild(svg);
    const tip = document.createElement("div"); tip.className = "tip"; container.appendChild(tip);
    const show = ev => {
      const r = svg.getBoundingClientRect();
      const mx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      let best = null, bd = 1e9;
      pts.forEach(p => { const i = idx[p.x]; if (i == null) return; const d = Math.abs(X(i) - mx); if (d < bd) { bd = d; best = p; } });
      if (!best) return;
      const x = X(idx[best.x]), y = Y(best.y);
      cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible");
      dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("visibility", "visible");
      tip.innerHTML = `<b>${fmtDay(best.x)}</b><br>${opts.tipFmt ? opts.tipFmt(best) : best.y}`;
      tip.style.display = "block";
      const tw = tip.offsetWidth;
      tip.style.left = Math.min(Math.max(x - tw / 2, 0), W - tw) + "px";
      tip.style.top = Math.max(y - tip.offsetHeight - 12, 0) + "px";
    };
    const hide = () => { tip.style.display = "none"; cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); };
    hit.addEventListener("pointerdown", show); hit.addEventListener("pointermove", show);
    hit.addEventListener("pointerleave", hide);
    hit.addEventListener("touchmove", e => { show(e); }, { passive: true });
  }

  /*
    Diverging horizontal bars, centered on your average.
    rows: [{label, emoji, diff, n, avg}]  — positive = better than usual, negative = worse.
  */
  function diverging(container, rows) {
    container.innerHTML = "";
    container.classList.add("chart");
    if (!rows.length) { container.innerHTML = `<div class="chart-empty">Log a few meals + check-ins and patterns show up here.</div>`; return; }
    const max = Math.max(1, ...rows.map(r => Math.abs(r.diff)));
    const wrap = document.createElement("div"); wrap.className = "div-bars";
    rows.forEach(r => {
      const pct = Math.abs(r.diff) / max * 50;
      const good = r.diff >= 0;
      const row = document.createElement("button");
      row.className = "div-row";
      row.innerHTML = `
        <span class="div-label">${r.emoji} ${r.label}</span>
        <span class="div-track">
          <span class="div-mid"></span>
          <span class="div-bar ${good ? "good" : "bad"}" style="${good ? "left:50%" : "right:50%"};width:${Math.max(pct, 1.5)}%"></span>
        </span>`;
      row.addEventListener("click", () => {
        const t = container.querySelector(".div-tip");
        t.innerHTML = `<b>${r.emoji} ${r.label}</b> · ${r.n} meals<br>Felt <b>${Math.abs(r.diff).toFixed(1)} ${good ? "better" : "worse"}</b> than your usual (avg ${r.avg.toFixed(1)} of 5)`;
        t.style.display = "block";
      });
      wrap.appendChild(row);
    });
    const legend = document.createElement("div");
    legend.className = "div-legend";
    legend.innerHTML = `<span><i class="sw bad"></i>Worse than usual</span><span><i class="sw good"></i>Better than usual</span>`;
    container.appendChild(legend);
    container.appendChild(wrap);
    const tip = document.createElement("div"); tip.className = "div-tip"; container.appendChild(tip);
  }

  return { line, diverging, fmtDay };
})();
