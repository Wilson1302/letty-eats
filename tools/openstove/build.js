global.window = global; const fs = require('fs');
eval.call(global, fs.readFileSync('js/rules.js', 'utf8'));
eval.call(global, fs.readFileSync('data/foods.js', 'utf8'));
eval.call(global, fs.readFileSync('js/kcal.js', 'utf8'));
const src = JSON.parse(fs.readFileSync('/tmp/openstove.json', 'utf8'));
const EMO = [[/soup|borscht|minestrone|ramen|tom yum|lagman|kharcho|khao soi/, '🍲'], [/salad|tabbouleh/, '🥗'], [/pasta|linguine|fusilli|tagliatelle|rocchetti|noodle|bolognese/, '🍝'], [/pizza/, '🍕'], [/cake|pie|tart|lamington|pavlova|cookie|halwa|laddoo|balls|mousse/, '🍰'], [/pancake/, '🥞'], [/rice|biryani|risotto/, '🍚'], [/potato/, '🥔'], [/chicken|duck/, '🍗'], [/beef|steak|pork|lamb|meatball/, '🥩'], [/salmon|tuna|mussels|kung/, '🐟'], [/egg|omelette|shakshuka/, '🍳'], [/oat|porridge/, '🥣'], [/sandwich|toast|bruschetta|damper|tostada/, '🥪'], [/curry|tagine|dal|stew|ragout|chili/, '🍛'], [/hummus|dolma|dim sum|jiaozi/, '🥟']];
const fmtQty = q => String(q ?? '').trim();
const recipes = src.map(d => {
  const ingredients = [];
  (d.ingredients || []).forEach(g => (g.items || []).forEach(it => {
    const q = fmtQty(it.quantity), u = String(it.unit || '').trim(), n = String(it.name || '').trim();
    let line = [q, q || u ? u.toLowerCase() : u, n].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    if (!q && u && /^pinch$/i.test(u)) line = 'pinch ' + n.replace(/^of\s+/, '');
    if (line) ingredients.push(line.charAt(0).toUpperCase() === line.charAt(0) && /^[A-Z][a-z]/.test(line) ? line : line);
  }));
  const steps = [];
  (d.steps || []).forEach(s => (s.actions || []).forEach(a => { a = String(a).trim(); if (a) steps.push(a); }));
  const notes = (d.recipeNotes || []).map(String).filter(Boolean);
  const title = String(d.title).trim();
  const groups = guessGroups(ingredients, steps.join(' '), /cake|pie|tart|lamington|pavlova|cookie|halwa|laddoo|mousse|sweet/i.test(title) ? 'Dessert' : '');
  const lt = title.toLowerCase();
  const emoji = (EMO.find(([re]) => re.test(lt)) || [, '🍽️'])[1];
  let h = 0; for (const c of d.slug) h = (h * 31 + c.charCodeAt(0)) % 360;
  return {
    id: 'os-' + d.slug, title, emoji, hue: h % 60,
    moods: guessMoods(title, ingredients, /cake|pie|tart|lamington|pavlova|cookie|halwa|laddoo|mousse/i.test(title) ? 'Dessert' : '', groups),
    effort: guessEffort(ingredients, steps), time: d.cookingTime ? `${d.cookingTime} min` : '', servings: d.servings || 1,
    groups, ingredients, steps,
    tip: notes[0] || '', notes: notes.slice(1, 4),
    blurb: String(d.description || '').trim(),
    source: 'https://openstove.org/recipes/' + d.slug,
    credit: `From OpenStove (openstove.org)${d.author && d.author !== 'anonymous' ? ', by ' + d.author : ''} · CC BY-NC-SA 4.0 · reformatted for this app`,
    tags: d.tags || []
  };
});
// Many older OpenStove recipes leave out "servings" even when they clearly feed a family.
// If none is given and the whole recipe is well over one plate, estimate servings (~550 cal each) and say so.
recipes.forEach(r => { if (r.moods.includes('warm') && r.moods.includes('comfort')) r.moods = r.moods.filter(m => m !== 'fresh' && m !== 'light'); });
recipes.forEach(r => {
  if (src.find(d => 'os-' + d.slug === r.id).servings) return;
  const tot = r.ingredients.reduce((a, l) => a + kcalForLine(l).kcal, 0);
  if (tot > 1100) r.servings = `about ${Math.min(8, Math.max(2, Math.round(tot / 550)))}`;
});
const header = `/*
  ${recipes.length} community recipes from OpenStove — https://openstove.org  (source: github.com/mearashadowfax/OpenStove)
  License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 (CC BY-NC-SA 4.0)
           https://creativecommons.org/licenses/by-nc-sa/4.0/
  Changes: converted from OpenStove's Markdown into this app's recipe format (ingredient lines flattened,
           steps flattened, food groups / moods / effort auto-guessed; where a recipe
           gave no servings but clearly feeds several, servings were estimated and shown as "about N"). Recipe text otherwise unchanged.
  This file stays under CC BY-NC-SA 4.0 (not the app's code license): credit OpenStove, no commercial use,
  and share any changes to it under the same license. OpenStove's photos are NOT included.
*/
`;
const body = `(function () {
  const os = ${JSON.stringify(recipes, null, 0)};
  const have = new Set(window.BUILTIN_RECIPES.map(r => r.id));
  os.forEach(r => { if (!have.has(r.id)) window.BUILTIN_RECIPES.push(r); });
})();
`;
fs.writeFileSync('data/openstove-recipes.js', header + body);
console.log('wrote', recipes.length, Math.round((header + body).length / 1024) + 'KB');
