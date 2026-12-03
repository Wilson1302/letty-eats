/* 🔥 Calorie estimates for recipes — data-driven.
   Each ingredient line ("1 1/2 cups shredded cheddar") is read as amount + unit + food.
   The food is looked up in data/foods.js (USDA SR28: calories per 100 g plus USDA-measured
   weights for a cup, tablespoon, medium/large item, slice, clove…), turned into grams, and added up.
   Spices, salt and water count as zero. A recipe's own number (r.kcal) always wins, and an
   ingredient she's linked to a product (r.linked[line], see scan.js) uses that product's label instead. */
const KCAL_ZERO = /\b(salt|(black|white|ground|cracked|lemon) pepper|pepper$|peppercorns?|spices?|seasonings?|cumin|paprika|oregano|basil|thyme|rosemary|parsley|cilantro|dill|mint|sage|bay lea(f|ves)|chives|garam masala|chil(i|e) flakes|red pepper flakes|nutmeg|cinnamon|ginger(?! ale|snap)|turmeric|curry powder|garlic powder|onion powder|chili powder|vanilla|extract|baking (soda|powder)|yeast|cream of tartar|zest|food coloring|water|ice|cooking spray|vinegar|lemon juice|lime juice|hot sauce|mustard powder|celery salt|herbs?|allspice|cloves? \(ground\)|ground cloves|cardamom|cayenne|italian seasoning|old bay|liquid smoke|lemons?|limes?|coriander|star anise|saffron|cloves|lemongrass|galangal|capers|chili paste|curry paste|nam prik|bird's eye|chilies|chilis|chiles|dressing|fresh herbs|mixed green leaves|kaffir|fish sauce|sumac|za'atar|five[- ]spice)\b/;
const KCAL_UNITS = [
  [/^(cups?|c\.)\b/, "cup"], [/^(tablespoons?|tbsps?|tbs|tb)\b/, "tbsp"], [/^(teaspoons?|tsps?)\b/, "tsp"],
  [/^(fl\.? ?oz|fluid ounces?)\b/, "floz"], [/^(ounces?|oz)\b/, "oz"], [/^(pounds?|lbs?)\b/, "lb"],
  [/^(grams?|g)\b/, "g"], [/^(kilograms?|kg)\b/, "kg"], [/^(milliliters?|ml)\b/, "ml"], [/^(liters?|l)\b/, "l"],
  [/^(cans?|tins?)\b/, "can"], [/^(packages?|pkgs?|boxes|box|bags?|jars?|containers?|bottles?|pouch(es)?|envelopes?|packets?|cartons?)\b/, "pkg"],
  [/^sticks?\b/, "stick"], [/^slices?\b/, "slice"], [/^cloves?\b/, "clove"], [/^stalks?\b|^ribs?\b/, "stalk"],
  [/^(strips?)\b/, "strip"], [/^(pieces?|fillets?|links?|patties|patty|breasts?|thighs?|heads?|ears?)\b/, "piece"],
  [/^cubes?\b/, "cube"], [/^(pinch(es)?|dash(es)?|sprinkles?|drops?)\b/, "pinch"], [/^(scoops?)\b/, "scoop"], [/^(handfuls?)\b/, "handful"]
];
const FRAC = { "¼": .25, "½": .5, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": .125 };
const SIZE_RE = /\b(extra large|jumbo|large|medium|small)\b/;
const CUP_MODS = ["shredded", "grated", "chopped", "diced", "sliced", "mashed", "cubed", "crumbled", "packed", "melted", "florets", "strips", "pureed"];
let _foodRx = null;
const foodRx = () => _foodRx || (_foodRx = (window.FOOD_DB || []).map(f => ({ f, rx: new RegExp(f.r, "i") })));

function parseAmount(s) {
  s = s.replace(/[¼½¾⅓⅔⅛]/g, m => " " + FRAC[m] + " ").replace(/(\d)\s*[-–—]\s*(\d)/, "$1 to $2").trim();
  const num = "(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|\\.\\d+)";
  const m = s.match(new RegExp("^" + num + "(?:\\s*(?:to|or)\\s*" + num + ")?\\s*"));
  if (!m) return { qty: null, rest: s };
  const val = t => t.split(/\s+/).reduce((a, p) => a + (p.includes("/") ? +p.split("/")[0] / +p.split("/")[1] : +p), 0);
  let q = val(m[1]); if (m[2]) q = (q + val(m[2])) / 2;
  return { qty: q, rest: s.slice(m[0].length) };
}

/* Find the food a line is about. Returns the FOOD_DB entry, or "zero" for spices/water, or null. */
function foodFor(name, whole) {
  if (/(cooking|pasta|potato|boiling|warm|cold|hot|ice|tap|filtered) water\b|^water\b|\bwater\s*$/.test(name) && !/\b(in|packed in)\s+water\b/.test(name)) return "zero";
  if (/vinegar|extract|(lemon|lime) juice|food coloring|cream of tartar|baking (soda|powder)/.test(name)) return "zero";
  // A real food wins over a spice word ("tuna in water", "cinnamon sugar", "salt pork"); spices/water alone count as zero.
  const hit = foodRx().find(({ rx }) => rx.test(name));
  if (hit) return hit.f;
  if (KCAL_ZERO.test(name)) return "zero";
  const hit2 = foodRx().find(({ rx }) => rx.test(whole));
  return hit2 ? hit2.f : (KCAL_ZERO.test(whole) ? "zero" : null);
}
/* Grams for one ingredient line, using the food's USDA portion weights. */
function gramsFor(food, unit, q, line, pkgG) {
  const cups = food.cup || {}, each = food.each || {};
  const mod = CUP_MODS.find(m => line.includes(m) && cups[m]);
  const cup = cups[mod] || cups[""] || (food.tbsp ? food.tbsp * 16 : null) || 200;
  const size = (line.match(SIZE_RE) || [])[1];
  const one = (size && each[size]) || each[""] || each.whole || null;
  switch (unit) {
    case "cup": return q * cup;
    case "tbsp": return q * (food.tbsp || (food.tsp ? food.tsp * 3 : cup / 16));
    case "tsp": return q * (food.tsp || (food.tbsp ? food.tbsp / 3 : cup / 48));
    case "floz": return q * (food.floz || cup / 8);
    case "oz": return q * 28.35;
    case "lb": return q * 453.6;
    case "g": return q;
    case "ml": return q * (food.floz ? food.floz / 29.57 : 1);
    case "kg": return q * 1000;
    case "l": return q * 1000 * (food.floz ? food.floz / 29.57 : 1);
    case "can": return q * (pkgG || (/small|pouch|tuna|salmon|sardine|chicken/.test(line) ? 140 : 411));
    case "pkg": return q * (pkgG || each.package || 400);
    case "stick": return q * (each.stick || 113);
    case "slice": return q * (each.slice || 28);
    case "clove": return q * (each.clove || 3);
    case "stalk": return q * (each.stalk || one || 40);
    case "strip": return q * (each.strip || each.slice || 10);
    case "piece": return q * (each.piece || one || 100);
    case "cube": return q * (each.cube || 10);
    case "pinch": return 0;
    case "scoop": case "handful": return q * 30;
    default: return q * (pkgG || one || (each.slice) || 100);
  }
}

function kcalForLine(line) {
  let s = String(line).toLowerCase().replace(/^[a-z ]{2,20}:\s*/, "").trim();     // "Sauce: 1 tbsp…"
  if (!s || /^or\b/.test(s)) return { kcal: 0, known: true };   // "or Italian (…)" — an alternative, not extra food
  s = s.replace(/^(a few|a couple( of)?)\s+/, "3 ").replace(/^(an?|one)\s+/, "1 ").replace(/^(some|a little)\s+/, "1 ");
  const { qty, rest } = parseAmount(s);
  if (qty == null && /to taste|for (serving|garnish|the top)|optional|as needed/.test(s)) return { kcal: 0, known: true };
  let pkgG = null;  // "1 (15 oz) can", "1 can (10.5 oz)"
  const pm = rest.match(/\(\s*(\d+(?:\.\d+)?)\s*(oz|ounces?|g|grams?|lbs?|ml|fl oz)\b[^)]*\)/);
  if (pm) pkgG = +pm[1] * ({ oz: 28.35, ounce: 28.35, ounces: 28.35, g: 1, gram: 1, grams: 1, lb: 453.6, lbs: 453.6, ml: 1, "fl oz": 29.6 }[pm[2]] || 28.35);
  let r = rest.replace(/\([^)]*\)/g, " ").replace(/^\s*(heaping|level|scant|generous|big)\s+/, "").replace(/\s+/g, " ").trim();
  let unit = null;
  const sizeLead = r.match(/^(extra large|jumbo|large|medium|small)\s+/); if (sizeLead) r = r.slice(sizeLead[0].length);
  for (const [re, u] of KCAL_UNITS) { const m = r.match(re); if (m) { unit = u; r = r.slice(m[0].length).trim(); break; } }
  const name = r.replace(/^of\s+/, "");
  const food = foodFor(name, s);
  if (food === "zero") return { kcal: 0, known: true };
  if (!food) return { kcal: 0, known: false };
  const grams = gramsFor(food, unit, qty == null ? 1 : qty, s, pkgG);
  const x = grams / 100;
  return { kcal: grams * food.k / 100, p: (food.p || 0) * x, f: (food.f || 0) * x, c: (food.c || 0) * x, known: true, food: food.n, grams: Math.round(grams) };
}

const _kcalCache = new Map();
function recipeServings(r) { const n = parseFloat(String(r.servings || "").match(/\d+(\.\d+)?/)?.[0]); return n > 0 ? n : 4; }

/* Calories for one line: a scanned product (label calories × grams) beats the USDA lookup. */
function lineKcal(r, i, line) {
  const p = r.linked && r.linked[line];
  if (p && p.kcal100) { const x = linkedGrams(line, p) / 100; return { kcal: x * p.kcal100, p: x * (p.p100 || 0), f: x * (p.f100 || 0), c: x * (p.c100 || 0), known: true, scanned: true }; }
  return kcalForLine(line);
}

/* Calories (+ protein/fat/carbs in grams) in one serving: { kcal, p, f, c, estimated, rough } or null */
function kcalPerServing(r) {
  if (!r) return null;
  if (r.kcal) {
    // her own number (or a label) wins; macros come from the label, or the ingredient estimate scaled to her number
    let m = r.p != null ? { p: r.p, f: r.f, c: r.c } : null;
    if (!m && !r.storeBought && (r.ingredients || []).length) { const e = kcalPerServing({ ...r, kcal: null }); if (e && e.kcal) { const k = r.kcal / e.kcal; m = { p: e.p * k, f: e.f * k, c: e.c * k }; } }
    return { kcal: Math.round(r.kcal), ...(m ? { p: Math.round(m.p), f: Math.round(m.f), c: Math.round(m.c) } : {}), estimated: !!r.kcalEstimated, rough: false };
  }
  if (r.restaurant || !(r.ingredients || []).length) return null;
  const key = r.id + "|" + (r.ingredients || []).join("|") + "|" + r.servings + "|" + JSON.stringify(r.linked || {});
  if (_kcalCache.has(key)) return _kcalCache.get(key);
  let total = 0, known = 0, unknown = 0, scanned = 0, P = 0, F = 0, C = 0;
  r.ingredients.forEach((line, i) => {
    const x = lineKcal(r, i, line);
    total += x.kcal; P += x.p || 0; F += x.f || 0; C += x.c || 0;
    x.known ? known++ : unknown++; if (x.scanned) scanned++;
  });
  const n = recipeServings(r), per = total / n;
  const out = !known || total <= 0 ? null : { kcal: per < 50 ? Math.max(5, Math.round(per / 5) * 5) : Math.round(per / 10) * 10, p: Math.round(P / n), f: Math.round(F / n), c: Math.round(C / n), estimated: true, rough: unknown > known / 2, scanned };
  _kcalCache.set(key, out);
  return out;
}
const fmtKcal = n => Math.round(n).toLocaleString();
