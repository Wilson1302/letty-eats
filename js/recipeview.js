/* Makes recipes easier to follow:
   - "Sauce: 1/4 cup honey" lines are grouped under a "For the sauce" heading
   - each ingredient shows which step it's first used in
   - "Sauce: …" steps get a bold label
   - if a sauce/dressing/glaze has its own ingredients but no step says how to make it, a gentle how-to is shown */
(function () {
  const SEC = /^([A-Za-z][A-Za-z ]{1,25}):\s+(.+)$/;
  const UNITS = /\b(\d+([./]\d+)?|[¼½¾⅓⅔⅛]|cups?|c|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|l|liters?|cloves?|cans?|jars?|packages?|pkg|sticks?|slices?|pieces?|pinch(es)?|dash(es)?|handful|bunch(es)?|sprigs?|heads?|large|medium|small|whole|fresh(ly)?|dried|ground|chopped|minced|diced|sliced|grated|shredded|peeled|cooked|uncooked|raw|frozen|canned|boneless|skinless|lean|low[- ]sodium|unsalted|salted|plain|extra[- ]virgin|ripe|softened|melted|beaten|packed|light|dark|finely|roughly|thinly|about|plus|more|to taste|for serving|for garnish|optional|a|an|of|and|or)\b/gi;
  // too vague to match on their own ("garlic powder" shouldn't match "baking powder")
  const WEAK = new Set(["sauce", "powder", "seeds", "seed", "leaves", "leaf", "paste", "flakes", "extract", "mix", "seasoning", "pieces"]);
  const MAKEABLE = /^(sauce|dressing|glaze|marinade|gravy|topping|streusel|filling|frosting|icing|syrup|crust|batter|dough|seasoning|spice mix|rub|slurry)$/i;

  function splitSection(line) {
    const m = String(line).match(SEC);
    if (!m || /^(optional|note|tip)/i.test(m[1])) return { section: "", text: line };
    return { section: m[1].trim(), text: m[2] };
  }

  const stem = w => w.replace(/(ies)$/, "y").replace(/(oes|ses|ches|shes)$/, m => m.slice(0, -2)).replace(/s$/, "");
  function words(line) {
    return String(line).toLowerCase().replace(/\([^)]*\)/g, " ").split(/,| for | to | mixed with | with /)[0]
      .replace(UNITS, " ").replace(/[^a-z' -]/g, " ").split(/\s+/).filter(w => w.length > 2);
  }
  // First step (1-based) that uses this ingredient, or 0.
  function stepFor(line, stepsLow, from = 0) {
    const w = words(splitSection(line).text);
    if (!w.length) return 0;
    const tries = [];
    if (w.length >= 2) tries.push(w.slice(-2).join(" "));
    const head = w[w.length - 1];
    if (!WEAK.has(head) || w.length === 1) tries.push(head);
    if (w.length >= 2 && !WEAK.has(w[0])) tries.push(w[0]);
    for (const t of tries) {
      const re = new RegExp("\\b" + stem(t).replace(/[^a-z' ]/g, "").replace(/ /g, "\\s+") + "(e?s|ies)?\\b");
      let i = stepsLow.findIndex((s, k) => k >= from && re.test(s));
      if (i < 0 && from) i = stepsLow.findIndex(s => re.test(s));
      if (i >= 0) return i + 1;
    }
    return 0;
  }

  function prettySection(sec) { return /^for /i.test(sec) ? sec : "For the " + sec.toLowerCase(); }

  // [{section, items:[{line, idx, text, step}]}]
  function ingredientGroups(r) {
    const stepsLow = (r.steps || []).map(s => s.toLowerCase());
    const out = [];
    (r.ingredients || []).forEach((line, idx) => {
      const { section, text } = splitSection(line);
      let g = out[out.length - 1];
      if (!g || g.section !== section) out.push(g = { section, items: [] });
      g.items.push({ line, idx, text, step: r.restaurant || r.storeBought ? 0 : stepFor(line, stepsLow) });
    });
    // A "Sauce:" group is usually made in one step: look from the step most of its ingredients point at.
    out.filter(g => g.section && g.items.length > 1).forEach(g => {
      const cnt = {}; g.items.forEach(it => { if (it.step) cnt[it.step] = (cnt[it.step] || 0) + 1; });
      const mode = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a - b)[0];
      if (mode) g.items.forEach(it => { it.step = stepFor(it.line, stepsLow, mode - 1) || it.step; });
    });
    return out;
  }

  // Sections like "Sauce" that have ingredients but no step that mentions them.
  function missingHowTo(r) {
    const steps = (r.steps || []).join(" ").toLowerCase();
    const secs = [...new Set((r.ingredients || []).map(l => splitSection(l).section).filter(Boolean))];
    return secs.filter(s => MAKEABLE.test(s) && !new RegExp("\\b" + stem(s.toLowerCase()) + "s?\\b").test(steps));
  }
  function howToHTML(sec) {
    const s = sec.toLowerCase();
    const how = /glaze|sauce|dressing|marinade|syrup|slurry/.test(s)
      ? `stir or whisk the ${s} ingredients together in a small bowl until smooth, then use it where the steps say`
      : `mix the ${s} ingredients together in a bowl first, then use it where the steps say`;
    return `<div class="tipbox">🥣 <b>Making the ${esc(s)}:</b> the recipe doesn't give it its own step. Just ${how}.</div>`;
  }

  function stepHTML(s) {
    const m = String(s).match(SEC);
    if (m && !/^(optional|note|tip)/i.test(m[1]) && m[1].split(" ").length <= 3) return `<b class="step-sec">${esc(m[1])}:</b> ${esc(m[2])}`;
    return esc(s);
  }

  window.ingredientGroups = ingredientGroups;
  window.prettySection = prettySection;
  window.missingHowTo = missingHowTo;
  window.howToHTML = howToHTML;
  window.stepHTML = stepHTML;
  window._stepFor = stepFor;
})();
