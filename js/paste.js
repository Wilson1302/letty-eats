/* Paste recipe text: turns text copied off any recipe page into ingredients, steps, servings and time. */
(function () {
  const JUNK = /^(print( recipe)?|pin( it| recipe)?|save( recipe)?|share|jump to (recipe|video)|rate (this )?recipe|\d(\.\d)? ?(stars?|from \d+ (votes|reviews|ratings))|★+|☆+|cook mode|prevent (your )?screen from going dark|video|advertisement|ad|\d+x|1x 2x 3x|us customary|metric|ingredients? checklist|scale|servings? ?[-+]?|[-+]|course:?.*|cuisine:?.*|keyword:?.*|author:?.*|equipment)$/i;
  const ING_H = /^(ingredients?|what you('ll)? need|you('ll)? need|shopping list)\s*:?$/i;
  const STEP_H = /^(instructions?|directions?|method|steps?|preparation|prep|how to make( it| this)?|to make( it)?)\s*:?$/i;
  const END_H = /^(notes?|recipe notes?|tips?|nutrition( facts| information| info)?|storage|did you make this.*|leave a (comment|review).*|more recipes.*|you (may|might) also like.*)\s*:?$/i;
  const QTY = /^(\d|[¼½¾⅓⅔⅛⅜⅝⅞]|a |an |one |two |three |four |five |six |half |pinch|dash|handful|salt|pepper|kosher|fresh(ly)? ground)/i;
  const UNIT = /\b(cups?|c\.|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|liters?|cloves?|cans?|pinch|dash|sticks?|slices?|large|medium|small|whole|packages?|bunch)\b/i;

  function clean(line) {
    return line
      .replace(/^[\s▢☐□☑✓✔•●◦▪▫·\-–—*]+/, "")
      .replace(/^(step\s*)?\d{1,2}\s*[.):\-]\s+/i, "")
      .replace(/^step\s*\d{1,2}\s*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseRecipeText(text) {
    const raw = String(text || "").replace(/\r/g, "").split("\n").map(s => s.trim());
    const out = { ingredients: [], steps: [], servings: "", time: "", title: "" };
    let mode = null, sawHeader = false, ended = false, sub = "";
    const loose = [];
    for (const l0 of raw) {
      if (!l0) continue;
      const sv = l0.match(/^(servings?|serves|yield|makes)\s*:?\s*(\d+)/i);
      if (sv) { out.servings = out.servings || sv[2]; continue; }
      const tm = l0.match(/^(total( time)?|ready in|time)\s*:?\s*(.+)$/i);
      if (tm && /\d/.test(tm[3])) { out.time = out.time || tm[3].replace(/\s+/g, " ").trim(); continue; }
      if (/^(prep|cook)( time)?\s*:?\s*\d/i.test(l0)) continue;
      if (ING_H.test(l0)) { sub = ""; mode = "ing"; sawHeader = true; ended = false; continue; }
      if (STEP_H.test(l0)) { mode = "step"; sawHeader = true; ended = false; continue; }
      if (END_H.test(l0)) { if (sawHeader) ended = true; mode = null; continue; }
      if (ended) continue;
      const l = clean(l0);
      if (!l || JUNK.test(l)) continue;
      // short sub-headers like "For the sauce:" become a section label on the lines under them ("Sauce: 1/4 cup honey")
      if (/:$/.test(l) && l.length < 40 && !/\d/.test(l)) {
        if (mode === "ing") { const n = l.replace(/:$/, "").replace(/^for (the )?/i, "").trim(); sub = n ? n[0].toUpperCase() + n.slice(1) : ""; }
        continue;
      }
      if (mode === "ing") out.ingredients.push(sub && !/^[A-Za-z ]{2,25}:\s/.test(l) ? sub + ": " + l : l);
      else if (mode === "step") out.steps.push(l);
      else loose.push(l);
    }
    if (!sawHeader) {
      // No headers: guess line by line. Quantity-led short lines are ingredients; sentences are steps.
      for (const l of loose) {
        const looksIng = (QTY.test(l) || UNIT.test(l)) && l.length < 80 && !/\.\s+\S/.test(l);
        if (looksIng && !out.steps.length) out.ingredients.push(l);
        else if (l.split(" ").length >= 4) out.steps.push(l);
        else if (!out.title && !out.ingredients.length) out.title = l;
      }
    } else if (loose.length && !out.title) {
      const t = loose.find(l => l.length > 3 && l.length < 70 && !/[.!?]$/.test(l));
      if (t) out.title = t;
    }
    return out;
  }

  function openPasteRecipe(onUse) {
    const w = openSheet(`<h2>📋 Paste recipe text</h2>
      <div class="small-print" style="margin:-6px 0 12px">On the recipe page, press and hold on the word <b>Ingredients</b>, drag to select through the last step, tap <b>Copy</b>, then paste it here. Extra stuff is fine, the app skips it.</div>
      <textarea class="input" id="ptText" rows="10" placeholder="Ingredients&#10;2 cups white rice&#10;1 chicken breast&#10;&#10;Instructions&#10;1. Rinse the rice…"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn" id="ptPaste">📋 Paste</button><button class="btn primary" id="ptGo">Sort it out</button></div>
      <div id="ptOut" style="margin-top:12px"></div>`);
    let parsed = null;
    $("#ptPaste", w).onclick = async () => {
      try { $("#ptText", w).value = await navigator.clipboard.readText(); $("#ptGo", w).click(); }
      catch (e) { toast("Long-press the box and tap Paste"); }
    };
    $("#ptGo", w).onclick = () => {
      parsed = parseRecipeText($("#ptText", w).value);
      const n1 = parsed.ingredients.length, n2 = parsed.steps.length;
      if (!n1 && !n2) { $("#ptOut", w).innerHTML = `<div class="warnbox">Couldn't find a recipe in that. Try copying from the word "Ingredients" down to the last step.</div>`; return; }
      $("#ptOut", w).innerHTML = `<div class="card" style="padding:12px 14px">
        <b>Found ${n1} ingredient${n1 === 1 ? "" : "s"} and ${n2} step${n2 === 1 ? "" : "s"}</b>${parsed.servings ? ` · serves ${esc(parsed.servings)}` : ""}${parsed.time ? ` · ${esc(parsed.time)}` : ""}
        <div class="small-print" style="margin-top:6px">${parsed.ingredients.slice(0, 4).map(esc).join("<br>")}${n1 > 4 ? "<br>…" : ""}</div></div>
        <div class="actions"><button class="btn primary" id="ptUse">Use it</button></div>`;
      $("#ptUse", w).onclick = () => { w.close(); onUse(parsed); };
    };
  }

  window.parseRecipeText = parseRecipeText;
  window.openPasteRecipe = openPasteRecipe;
})();
