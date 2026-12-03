/* Food rules (what to hide / warn / boost) + food groups used for the tracker. */

const FOOD_GROUPS = [
  { id: "dairy", label: "Dairy", emoji: "🥛" },
  { id: "gluten", label: "Wheat / gluten", emoji: "🍞" },
  { id: "red-meat", label: "Red meat", emoji: "🥩" },
  { id: "poultry", label: "Chicken / turkey", emoji: "🍗" },
  { id: "fish", label: "Fish / seafood", emoji: "🐟" },
  { id: "eggs", label: "Eggs", emoji: "🥚" },
  { id: "white-starch", label: "Rice / potato", emoji: "🍚" },
  { id: "whole-grain", label: "Whole grains / high fiber", emoji: "🌾" },
  { id: "raw-veg", label: "Raw veggies / salad", emoji: "🥗" },
  { id: "cooked-veg", label: "Cooked veggies", emoji: "🥕" },
  { id: "fruit", label: "Fruit", emoji: "🍓" },
  { id: "beans", label: "Beans / lentils", emoji: "🫘" },
  { id: "nuts", label: "Nuts / seeds", emoji: "🥜" },
  { id: "fried", label: "Fried / greasy", emoji: "🍟" },
  { id: "spicy", label: "Spicy", emoji: "🌶️" },
  { id: "sugary", label: "Sweets / sugary", emoji: "🍰" },
  { id: "caffeine", label: "Caffeine", emoji: "☕" },
  { id: "alcohol", label: "Alcohol", emoji: "🍷" },
  { id: "carbonated", label: "Soda / fizzy", emoji: "🥤" }
];
const GROUP_BY_ID = Object.fromEntries(FOOD_GROUPS.map(g => [g.id, g]));

const MOODS = [
  { id: "warm", label: "Warm", emoji: "🔥", color: "#e8743b" },
  { id: "creamy", label: "Creamy", emoji: "🥣", color: "#d9b38c" },
  { id: "salty", label: "Salty", emoji: "🧂", color: "#c98a4b" },
  { id: "crunchy", label: "Crunchy", emoji: "🥨", color: "#b8763a" },
  { id: "sweet", label: "Sweet", emoji: "🍯", color: "#e7a33e" },
  { id: "comfort", label: "Comfort", emoji: "🫶", color: "#d06a5a" },
  { id: "light", label: "Light", emoji: "🌤️", color: "#8fb98b" },
  { id: "fresh", label: "Fresh", emoji: "🍃", color: "#5fae8c" },
  { id: "snack", label: "Snack", emoji: "🍿", color: "#c7864f" }
];

const RULE_TIERS = [
  { id: "allergies", label: "Allergies", hint: "Hidden from your feed — filters can miss things, always check labels.", icon: "⛔" },
  { id: "nogo", label: "Can't eat (Crohn's)", hint: "Hidden from your feed.", icon: "🚫" },
  { id: "flare", label: "Avoid during flares", hint: "Hidden when Flare mode is on.", icon: "🔥" },
  { id: "small", label: "OK in small amounts", hint: "Shown with a little caution tag.", icon: "⚠️" },
  { id: "hates", label: "Just hate it", hint: "Hidden — life's too short.", icon: "🙅‍♀️" },
  { id: "loves", label: "Loves", hint: "Boosted to the top of the feed.", icon: "💛" },
  { id: "exceptions", label: "Always show (exceptions)", hint: "Beats the lists above, with a heads-up tag.", icon: "✅" }
];

/* When someone types a broad word, also catch the sneaky versions of it. */
const SYNONYMS = {
  dairy: ["milk", "cream", "butter", "cheese", "cheddar", "parmesan", "swiss", "mozzarella", "yogurt", "whey", "casein", "sour cream", "ice cream", "ghee", "lactose"],
  milk: ["milk", "cream", "whey", "casein", "lactose"],
  cheese: ["cheese", "cheddar", "parmesan", "swiss", "mozzarella", "feta", "ricotta"],
  gluten: ["wheat", "flour", "bread", "sourdough", "pasta", "spaghetti", "noodle", "elbow", "barley", "rye", "couscous", "pancake", "soy sauce", "teriyaki"],
  wheat: ["wheat", "flour", "bread", "sourdough", "pasta", "spaghetti", "noodle", "couscous"],
  nuts: ["almond", "walnut", "pecan", "cashew", "pistachio", "hazelnut", "peanut"],
  "tree nuts": ["almond", "walnut", "pecan", "cashew", "pistachio", "hazelnut"],
  peanut: ["peanut"],
  egg: ["egg", "mayonnaise", "mayo"],
  eggs: ["egg", "mayonnaise", "mayo"],
  soy: ["soy", "tofu", "edamame", "teriyaki"],
  shellfish: ["shrimp", "crab", "lobster", "scallop", "clam", "mussel", "oyster"],
  fish: ["salmon", "tuna", "cod", "tilapia", "halibut", "fish"],
  seeds: ["seed", "sesame", "chia", "flax", "poppy"],
  corn: ["corn", "popcorn", "polenta", "tortilla chip"],
  spicy: ["chili", "chile", "jalapeño", "jalapeno", "cayenne", "sriracha", "hot sauce", "red pepper flake"],
  "red meat": ["beef", "steak", "pork", "lamb", "bacon", "sausage", "ham"],
  caffeine: ["coffee", "espresso", "tea", "cola", "energy drink"],
  onion: ["onion", "shallot", "scallion", "leek"],
  garlic: ["garlic"],
  "red sauce": ["marinara", "tomato sauce", "pasta sauce", "crushed tomatoes", "diced tomatoes", "tomato paste", "spaghetti sauce", "red sauce"],
  fried: ["deep fried", "deep-fried", "breaded", "battered", "tempura", "fried chicken", "frying", "french fries"],
  "fried foods": ["deep fried", "deep-fried", "breaded", "battered", "tempura", "fried chicken", "frying", "french fries"],
  "lunch meat": ["deli turkey", "deli ham", "deli meat", "lunch meat", "salami", "bologna", "pepperoni", "sliced turkey", "deli chicken"],
  candy: ["candy", "caramel", "marshmallow", "gummy", "sprinkles", "toffee", "candies"],
  raspberries: ["raspberry", "raspberries"], blueberries: ["blueberry", "blueberries"], blackberries: ["blackberry", "blackberries"],
  "brussels sprouts": ["brussels sprout", "brussel sprout"],
  "wild rice": ["wild rice"],
  "raw fruit": ["fresh berries", "fresh fruit", "fruit salad", "sliced strawberries"],
  "chicken thighs": ["chicken thigh"],
  beets: ["beet", "beetroot"],
  "orange chicken": ["orange chicken"],
  "sugar alcohols": ["sorbitol", "xylitol", "erythritol", "maltitol", "mannitol", "isomalt"],
  "artificial sweeteners": ["sucralose", "splenda", "aspartame", "saccharin", "acesulfame"],
  "corn syrup": ["corn syrup", "high fructose corn syrup", "high-fructose corn syrup"]
};
// For these, only the listed phrases count, not the bare word (so "fried rice" isn't treated as deep-fried).
const NO_BASE_WORD = new Set(["fried", "fried foods", "red sauce", "raw fruit"]);

const GROUP_ALIASES = { "fried foods": "fried", "raw veggies": "raw-veg", "raw vegetables": "raw-veg", "salad": "raw-veg", "nuts": "nuts", "sugary things": "sugary", "sweets": "sugary", "dairy": "dairy", "spicy": "spicy" };
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function expandTerm(term) {
  const t = term.trim().toLowerCase();
  if (!t) return [];
  const list = new Set(NO_BASE_WORD.has(t) ? [] : [t]);
  (SYNONYMS[t] || []).forEach(x => list.add(x));
  return [...list];
}

/* Does this recipe mention the term (by text or by food-group tag)? Returns the matched word or null. */
function recipeMatches(recipe, term) {
  const t = term.trim().toLowerCase();
  if (!t) return null;
  const groupIds = recipe.groups || [];
  const g = FOOD_GROUPS.find(g => g.id === t || g.label.toLowerCase() === t || (GROUP_ALIASES[t] === g.id));
  if (g && groupIds.includes(g.id)) return t;
  const hay = (recipe.title + " \n " + (recipe.ingredients || []).join(" \n ") + " \n " + (recipe.matchExtra || []).join(" \n ")).toLowerCase();
  for (const w of expandTerm(t)) {
    const re = new RegExp("(^|[^a-z])" + escapeRe(w) + "(s|es)?([^a-z]|$)", "i");
    if (re.test(hay)) return w;
  }
  return null;
}

/* Classify a recipe against the user's rules. */
function judge(recipe, rules, flareMode, notebook) {
  const out = { blocked: false, reason: null, cautions: [], loved: false, unsure: [], good: [] };
  // Personal ingredient notebook: ❌ bad hides, ❓ not sure warns, ✅ good boosts.
  let nbBad = null;
  if (notebook) {
    const states = ingredientStates(recipe);          // canon name -> Set("cooked" | "raw" | "")
    const seen = new Set();
    const note = (label, e) => {
      if (seen.has(label)) return; seen.add(label);
      if (e.status === "bad" && !nbBad) nbBad = label;
      else if (e.status === "unsure") out.unsure.push(label);
      else if (e.status === "good") out.good.push(label);
    };
    // 1) ingredients we can see in the recipe: a cooked/raw rating beats an "either way" one
    for (const [base, sts] of states) {
      for (const st of sts) {
        const e = (st && notebook[base + "|" + st]) || notebook[base];
        if (e && e.status) note(ingLabel(st && notebook[base + "|" + st] ? base + "|" + st : base), e);
      }
    }
    // 2) "either way" ratings that only match by synonym (e.g. "dairy")
    for (const [name, e] of Object.entries(notebook)) {
      if (!e || !e.status || name.includes("|") || states.has(name)) continue;
      if (recipeMatches(recipe, name)) note(name, e);
    }
  }
  // "(or chicken thighs)" is a swap she doesn't have to make — it shouldn't trigger hates/loves.
  // Allergies, can't-eats and flare foods stay strict and still count it, to be safe.
  const noAlts = { ...recipe, ingredients: (recipe.ingredients || []).map(l => String(l).replace(/\((or|optional|such as|e\.g\.)[^)]*\)/gi, " ").replace(/\bor (use )?[a-z ]+$/i, " ")) };
  const soft = t => t === "hates";
  const check = (tier) => {
    for (const term of rules[tier] || []) { const m = recipeMatches(soft(tier) ? noAlts : recipe, term); if (m) return term; }
    return null;
  };
  let hit, why = null;
  if ((hit = check("allergies"))) why = `allergy: ${hit}`;
  else if ((hit = check("nogo"))) why = `can't eat: ${hit}`;
  else if (flareMode && (hit = check("flare"))) why = `flare: ${hit}`;
  else if ((hit = check("hates"))) why = `hates: ${hit}`;
  else if (nbBad) why = `my list: ${nbBad}`;
  if (why) {
    const ex = (rules.exceptions || []).some(t => recipeMatches({ ...recipe, ingredients: [recipe.restaurant || ""], groups: [] }, t));
    if (!ex) return { ...out, blocked: true, reason: why };
    out.cautions.push(why + " (exception)");
  }
  for (const term of rules.small || []) if (recipeMatches(recipe, term)) out.cautions.push(term);
  for (const term of rules.loves || []) if (recipeMatches(noAlts, term)) { out.loved = true; break; }
  if (out.good.length) out.loved = true;
  return out;
}

/* Warnings for a recipe someone is typing in themselves (doesn't block — it's their recipe). */
function warningsFor(recipe, rules) {
  const w = [];
  for (const tier of ["allergies", "nogo", "flare", "small", "hates"]) {
    for (const term of rules[tier] || []) {
      if (recipeMatches(recipe, term)) w.push({ tier, term });
    }
  }
  return w;
}

/* ---------- Insights: which food groups line up with feeling good vs rough ---------- */
const dayKey = d => { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const addDays = (key, n) => { const [y, m, d] = key.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const SIT_SCORE = { 3: 5, 2: 3, 1: 1 }; // fine / meh / rough → on the same 1–5 scale as check-ins

/*
  For each meal, its "after score" = average of:
    • how it sat (if rated), and
    • the daily check-in "tummy" score for that day and the next day (Crohn's reactions can lag).
  A group's effect = average after-score of meals with that group − the overall average.
*/
function computeInsights(meals, checkins, sinceDays) {
  const feelByDay = {};
  checkins.forEach(c => { feelByDay[c.date] = c.feel; });
  const cutoff = sinceDays ? Date.now() - sinceDays * 864e5 : 0;
  const scored = [];
  meals.forEach(m => {
    if (new Date(m.at).getTime() < cutoff) return;
    const parts = [];
    if (m.sit) parts.push(SIT_SCORE[m.sit]);
    const k = dayKey(m.at);
    [k, addDays(k, 1)].forEach(d => { if (feelByDay[d] != null) parts.push(feelByDay[d]); });
    if (!parts.length || !(m.groups || []).length) return;
    scored.push({ groups: m.groups, score: parts.reduce((a, b) => a + b, 0) / parts.length });
  });
  if (!scored.length) return { baseline: null, groups: [], pending: [], mealCount: 0 };
  const baseline = scored.reduce((a, b) => a + b.score, 0) / scored.length;
  const by = {};
  scored.forEach(s => s.groups.forEach(g => { (by[g] = by[g] || []).push(s.score); }));
  const MIN = 3;
  const groups = [], pending = [];
  Object.entries(by).forEach(([g, arr]) => {
    const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
    const row = { id: g, n: arr.length, avg, diff: avg - baseline };
    (arr.length >= MIN ? groups : pending).push(row);
  });
  groups.sort((a, b) => b.diff - a.diff);
  return { baseline, groups, pending, mealCount: scored.length };
}

/* ---------- Auto-tagging for recipes that come from outside (TheMealDB, links) ---------- */
const GROUP_KEYWORDS = {
  dairy: ["milk", "cream", "butter", "cheese", "cheddar", "parmesan", "parmigiano", "mozzarella", "yogurt", "yoghurt", "feta", "ricotta", "mascarpone", "creme fraiche", "crème fraîche", "ghee", "gruyere", "brie", "paneer", "custard", "ice cream", "buttermilk", "condensed milk"],
  gluten: ["flour", "bread", "breadcrumbs", "pasta", "spaghetti", "penne", "macaroni", "lasagne", "lasagna", "fettuccine", "linguine", "tagliatelle", "noodle", "couscous", "pastry", "tortilla", "pita", "naan", "bun", "baguette", "soy sauce", "barley", "semolina", "crackers", "biscuit", "cake"],
  "red-meat": ["beef", "steak", "pork", "lamb", "bacon", "sausage", "ham", "chorizo", "veal", "goat", "mutton", "pancetta", "prosciutto", "salami", "minced meat", "ground meat", "brisket", "ribs"],
  poultry: ["chicken", "turkey", "duck"],
  fish: ["salmon", "tuna", "cod", "prawn", "shrimp", "fish", "haddock", "mackerel", "anchov", "crab", "mussel", "squid", "sardine", "tilapia", "trout", "lobster", "scallop", "clam", "halibut", "monkfish"],
  eggs: ["egg"],
  "white-starch": ["rice", "potato", "potatoes", "sweet potato", "gnocchi"],
  "whole-grain": ["brown rice", "oats", "oatmeal", "quinoa", "wholemeal", "whole wheat", "bran", "bulgur", "farro", "wild rice"],
  "raw-veg": ["lettuce", "salad leaves", "rocket", "arugula", "cucumber", "radish", "watercress", "coleslaw"],
  "cooked-veg": ["carrot", "onion", "celery", "peas", "broccoli", "spinach", "zucchini", "courgette", "bell pepper", "red pepper", "green pepper", "yellow pepper", "tomato", "mushroom", "cabbage", "leek", "aubergine", "eggplant", "kale", "cauliflower", "squash", "pumpkin", "sweetcorn", "corn", "green beans", "asparagus", "beetroot", "parsnip", "turnip"],
  fruit: ["apple", "banana", "berry", "berries", "strawberr", "raspberr", "blueberr", "orange", "mango", "pear", "peach", "raisin", "cherry", "cherries", "pineapple", "plum", "apricot", "grape", "melon", "kiwi", "fig", "dates", "rhubarb", "cranberr"],
  beans: ["beans", "lentil", "chickpea", "kidney bean", "black bean", "split peas", "hummus", "edamame", "tofu"],
  nuts: ["almond", "walnut", "peanut", "cashew", "pecan", "pistachio", "hazelnut", "sesame", "pine nut", "seeds", "macadamia", "coconut"],
  spicy: ["chilli", "chili", "cayenne", "jalapeno", "jalapeño", "sriracha", "hot sauce", "red pepper flakes", "chilli powder", "harissa", "curry paste", "scotch bonnet", "tabasco", "gochujang", "chipotle"],
  sugary: ["sugar", "chocolate", "syrup", "caramel", "icing", "honey", "jam", "marshmallow", "treacle", "molasses", "sprinkles"],
  caffeine: ["coffee", "espresso", "black tea", "matcha"],
  alcohol: ["wine", "beer", "brandy", "rum", "vodka", "whisky", "whiskey", "sherry", "cider", "sake", "bourbon", "tequila", "liqueur", "marsala", "ale", "stout", "port"],
  carbonated: ["cola", "soda water", "lemonade", "ginger ale"]
};
// phrases that look like a group but aren't
const NOT_REALLY = [
  [/coconut (milk|cream)|almond milk|oat milk|soy milk|rice milk|peanut butter|almond butter|cocoa butter|butter ?beans|butternut|apple butter|cream of tartar/g, " "],
  [/rice noodles?|rice flour|rice paper|rice vinegar|rice wine/g, " ricex "],
  [/egg ?plant/g, " aubergine "],
  [/black pepper|white pepper|peppercorn|cayenne pepper/g, " spicepep "],
  [/potato starch/g, " "],
  [/(spring|green) onion|scallion/g, " onion "],
  [/sweet chilli sauce/g, " chilli "]
];

function guessGroups(ingredients, instructions = "", category = "") {
  let hay = " " + ingredients.join(" | ").toLowerCase() + " ";
  NOT_REALLY.forEach(([re, rep]) => { hay = hay.replace(re, rep); });
  const found = new Set();
  for (const [g, words] of Object.entries(GROUP_KEYWORDS)) {
    for (const w of words) {
      const re = new RegExp("(^|[^a-z])" + escapeRe(w) + "(s|es)?([^a-z]|$)", "i");
      if (re.test(hay)) { found.add(g); break; }
    }
  }
  if (found.has("whole-grain") && !/\b(white )?rice\b/.test(hay.replace(/brown rice|wild rice/g, ""))) {
    if (!/potato/.test(hay)) found.delete("white-starch");
  }
  const ins = (instructions || "").toLowerCase();
  if (/deep[- ]fr|deep fat|oil for frying|shallow fry|fry until (golden|crisp)/.test(ins + " " + hay)) found.add("fried");
  if (category === "Dessert") found.add("sugary");
  return [...found];
}

function guessMoods(title, ingredients, category = "", groups = []) {
  const t = (title + " " + ingredients.join(" ")).toLowerCase();
  const m = new Set();
  if (category === "Dessert" || groups.includes("sugary") && /cake|pie|tart|pudding|cookie|brownie|crumble|pancake|muffin|sweet/.test(t)) m.add("sweet");
  if (/soup|stew|curry|casserole|bake|roast|pie|chowder|risotto|braise|hotpot|ragu|chili|broth|porridge/.test(t)) { m.add("warm"); m.add("comfort"); }
  if (/cream|creamy|cheese|alfredo|carbonara|mash|risotto|custard|yogurt|yoghurt/.test(t)) m.add("creamy");
  if (/salad|fresh|herb|lime|mint|cucumber|ceviche/.test(t)) m.add("fresh");
  if (/salad|steamed|poached|broth|light/.test(t)) m.add("light");
  if (/crisp|crunch|fried|fritter|toast|crumb|chips|tempura|katsu|nugget/.test(t)) m.add("crunchy");
  if (/soy sauce|bacon|cheese|olive|anchov|ham|salt|parmesan|miso/.test(t) && category !== "Dessert") m.add("salty");
  if (/mac|pasta|potato|pie|pancake|burger|sandwich|grilled cheese|noodle/.test(t)) m.add("comfort");
  if (!m.size) m.add(category === "Dessert" ? "sweet" : "warm");
  return [...m];
}

function guessEffort(ingredients, steps) {
  if (ingredients.length <= 5 && steps.length <= 3) return "quick";
  if (ingredients.length > 12 || steps.length > 8) return "project";
  return "easy";
}

/* Turn a block of instructions into tidy steps. */
function splitSteps(text) {
  if (!text) return [];
  let lines = String(text).replace(/\r/g, "").split(/\n+/).map(s => s.trim())
    .filter(s => s && !/^(step\s*)?\d+[.):]?$/i.test(s) && !/^step\s*\d+$/i.test(s));
  lines = lines.map(s => s.replace(/^(step\s*\d+[:.)-]?\s*|\d+[.)]\s+|[▢•\-–]\s*)/i, "").trim()).filter(Boolean);
  if (lines.length === 1 && lines[0].length > 260) {
    const sents = lines[0].match(/[^.!?]+[.!?]+(\s|$)/g) || [lines[0]];
    lines = [];
    for (let i = 0; i < sents.length; i += 2) lines.push(sents.slice(i, i + 2).join(" ").trim());
  }
  return lines;
}

/* ---------- Ingredient-level analysis: labs vs. food ---------- */
// Everyday stuff that's in everything — skipped so it doesn't drown out real suspects.
const STAPLES = ["salt", "pepper", "black pepper", "white pepper", "salt and pepper", "water", "ice", "cooking spray",
  "olive oil", "vegetable oil", "canola oil", "oil", "baking powder", "baking soda", "vanilla", "vanilla extract",
  "italian seasoning", "basil", "dried basil", "parsley", "oregano", "thyme", "marjoram", "rosemary", "bay leaf", "dill",
  "cinnamon", "nutmeg", "paprika", "cornstarch", "garnish", "cinnamon sugar", "sea salt", "starch"];

// Many ways of writing the same thing → one name.
const ING_ALIASES = [
  // ---- exact types matter for Crohn's, so these stay separate ----
  [/high[- ]fructose corn syrup|hfcs/, "high-fructose corn syrup"], [/corn syrup/, "corn syrup"],
  [/sorbitol|xylitol|erythritol|maltitol|mannitol|isomalt/, m => m[0]],
  [/sucralose|splenda/, "sucralose"], [/aspartame/, "aspartame"], [/stevia/, "stevia"], [/monk ?fruit/, "monk fruit"],
  [/maple syrup/, "maple syrup"], [/agave/, "agave"], [/molasses|treacle/, "molasses"], [/coconut sugar/, "coconut sugar"],
  [/brown sugar/, "brown sugar"], [/powdered sugar|confectioners|icing sugar/, "powdered sugar"],
  [/apple cider vinegar|cider vinegar/, "apple cider vinegar"], [/balsamic/, "balsamic vinegar"], [/red wine vinegar/, "red wine vinegar"],
  [/white wine vinegar/, "white wine vinegar"], [/rice (wine )?vinegar/, "rice vinegar"], [/malt vinegar/, "malt vinegar"],
  [/distilled vinegar|white vinegar/, "white vinegar"], [/sherry vinegar/, "sherry vinegar"],
  [/almond flour|coconut flour|oat flour|whole wheat flour|chickpea flour|gluten[- ]free flour/, m => m[0]],
  [/lactose[- ]free/, "lactose-free dairy"], [/peanut butter/, "peanut butter"], [/almond butter|cashew butter/, m => m[0]], [/apple butter/, "apple butter"], [/butternut/, "butternut squash"], [/cocoa butter/, "cocoa butter"], [/inulin|chicory root/, "inulin"],
  [/heavy (whipping )?cream|whipping cream|double cream/, "cream"],
  [/half (and|&) half/, "half & half"],
  [/sour cream/, "sour cream"], [/cream cheese/, "cream cheese"], [/cottage cheese/, "cottage cheese"], [/ricotta/, "ricotta"],
  [/goat cheese/, "goat cheese"],
  [/mozzarella|cheddar|parmesan|parmigiano|colby|monterey|jack cheese|swiss|provolone|gruyere|american cheese|feta|cheese/, "cheese"],
  [/oat milk/, "oat milk"], [/almond milk/, "almond milk"], [/soy milk/, "soy milk"], [/coconut milk/, "coconut milk"], [/lactose[- ]free milk/, "lactose-free milk"],
  [/milk/, "milk"], [/\bbutter\b(?!milk)/, "butter"], [/yogh?urt/, "yogurt"],
  [/breaded chicken|chicken (strips|tenders|nuggets)/, "breaded chicken"], [/chicken/, "chicken"], [/turkey/, "turkey"],
  [/bacon/, "bacon"], [/ham\b/, "ham"], [/sausage/, "sausage"], [/beef|steak/, "beef"], [/pork/, "pork"],
  [/salmon/, "salmon"], [/tuna/, "tuna"], [/shrimp|prawn/, "shrimp"],
  [/\beggs?\b|egg yolk/, "eggs"],
  [/marinara|tomato sauce|pasta sauce|tomato paste/, "tomato sauce"], [/tomato/, "tomatoes"],
  [/rotini|ziti|penne|spaghetti|macaroni|elbow|cavatappi|fettuccine|linguine|noodle|pasta/, "pasta"],
  [/bread ?crumbs|panko/, "bread crumbs"], [/biscuit/, "biscuit dough"], [/sourdough|bread|toast|bun|baguette/, "bread"],
  [/rice flour/, "rice flour"], [/corn, potato and tapioca starch|potato starch|tapioca|modified food starch/, "starch"], [/flour/, "flour"], [/brown rice/, "brown rice"], [/rice/, "white rice"], [/potato/, "potatoes"],
  [/granulated sugar|cane sugar|white sugar|\bsugar\b/, "white sugar"], [/honey/, "honey"], [/caramel/, "caramel"], [/chocolate/, "chocolate"],
  [/garlic/, "garlic"], [/green onion|scallion|spring onion/, "green onion"], [/onion|shallot/, "onion"],
  [/cayenne|chil(l)?i|red pepper flake|jalape|sriracha|hot sauce/, "hot spice"],
  [/bell pepper|red pepper|green pepper|yellow pepper/, "bell pepper"],
  [/soy sauce/, "soy sauce"], [/ranch/, "ranch mix"], [/ginger/, "ginger"], [/sesame/, "sesame"],
  [/peanut oil/, "peanut oil (refined)"], [/peanut/, "peanut"], [/almond|walnut|pecan|cashew|pistachio|hazelnut/, "tree nuts"],
  [/corn\b/, "corn"], [/cucumber/, "cucumber"], [/olive(?! oil)/, "olives"], [/mushroom/, "mushrooms"], [/broccoli/, "broccoli"],
  [/spinach/, "spinach"], [/carrot/, "carrots"], [/peas\b/, "peas"], [/pineapple/, "pineapple"], [/\bapples?\b/, "apples"], [/banana/, "banana"], [/lemon/, "lemon"],
  [/coffee|espresso/, "coffee"], [/vinegar/, "vinegar (unspecified)"], [/wine/, "wine"], [/beans?\b|lentil|chickpea/, "beans"]
];
const QTY_WORDS = /\b(\d+([\/.]\d+)?|[¼½¾⅓⅔⅛]|cups?|c\.|tbsps?|tablespoons?|tsps?|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|l|cans?|packages?|pkg|box(es)?|bags?|sticks?|slices?|cloves?|pinch(es)?|dash(es)?|handfuls?|bunch(es)?|sprigs?|pieces?|strips?|scoops?|stalks?|ribs?|fillets?|heads?|ears?|bulbs?|links?|wedges?|leaves|sheets?|jars?|pouch(es)?|containers?|bottles?|inch(es)?|cubes?|halves|halved|trimmed|peeled|cut|into|thin|thick|bite[- ]size|and|for|the|a|an|some|little|lean|sliced|chunks?|large|small|medium|fresh|chopped|minced|diced|shredded|grated|sliced|cooked|uncooked|raw|boneless|skinless|frozen|ripe|smooth|unsalted|salted|low[- ]sodium|finely|thinly|packed|softened|melted|cold|whole|ground|extra[- ]virgin|plain|dry|dried|crushed|canned|baby|optional|to taste|for serving|for the top|refrigerated|about|of|juice)\b/g;

function canonIngredient(line) {
  // Match on the text *including* anything in parentheses — details like "(sorbitol)" matter.
  let s = String(line).toLowerCase().replace(/^[^:(]{1,20}:\s*/, "").split(",")[0];
  if (/^(salt (and|&) (black )?pepper)/.test(s.trim())) return null;
  for (const [re, name] of ING_ALIASES) {
    const m = s.match(re);
    if (m) { const n = typeof name === "function" ? name(m) : name; return STAPLES.includes(n) ? null : n; }
  }
  s = s.replace(/\([^)]*\)?/g, " ").replace(QTY_WORDS, " ").replace(/[^a-z &'-]/g, " ").replace(/\s+/g, " ").trim();
  if (!s || s.length < 3 || STAPLES.includes(s)) return null;
  return s;
}

function ingredientsOf(lines) {
  const out = new Set();
  (lines || []).forEach(line => {
    const m = String(line).match(/each:\s*(.*)$/i);           // "1/4 tsp each: basil, marjoram, garlic powder"
    const parts = m ? m[1].split(",") : [line];
    parts.forEach(p => { const c = canonIngredient(p); if (c) out.add(c); });
  });
  return out;
}

/* ---------- Cooked vs. raw ----------
   Ratings can be for one form ("carrots|cooked") or either way ("carrots").
   We work out the form from the ingredient line first, then from the recipe itself. */
const ING_FORMS = { cooked: "cooked", raw: "raw" };
const ingLabel = key => { const [b, st] = String(key).split("|"); return st ? `${b} (${st})` : b; };
const COOKED_WORDS = /\b(cooked|steamed|roasted|boiled|baked|sauteed|sautéed|grilled|braised|stewed|canned|mashed|pureed|puréed|fried|caramelized|simmered|blanched|poached|frozen|stewed|jarred|dried|toasted|rotisserie|leftover)\b/;
const RAW_WORDS = /\b(raw|uncooked)\b/;
const COOK_STEPS = /\b(bake|baking|boil|simmer|roast|saut[eé]|fry|frying|steam|microwave|cook|broil|grill|stew|braise|poach|heat|skillet|oven|toast|slow cooker|crockpot|instant pot)\b/;
const NO_COOK = /\b(salad|slaw|smoothie|parfait|dip|crudit|snack box|snack plate|overnight)\b/;
function recipeForm(recipe) {
  if (recipe.storeBought || recipe.restaurant) return "";
  const steps = (recipe.steps || []).join(" ").toLowerCase(), title = (recipe.title || "").toLowerCase();
  if (NO_COOK.test(title) && !COOK_STEPS.test(steps)) return "raw";
  if ((recipe.groups || []).includes("raw-veg") && !COOK_STEPS.test(steps)) return "raw";
  if (COOK_STEPS.test(steps) || /soup|stew|bake|roast|casserole|pie|pudding|custard|broth|chowder|mash|fries|toast|pancake|muffin|bread|cake/.test(title)) return "cooked";
  return "";
}
/* Look at the steps that mention this ingredient: cooked in one of them → cooked; only tossed/topped → raw. */
function stepForm(recipe, canon, line) {
  const steps = (recipe.steps || []).map(x => String(x).toLowerCase()); if (!steps.length) return "";
  const words = [canon, canon.replace(/(es|s)$/, ""), String(line).toLowerCase().replace(/\([^)]*\)/g, "").split(",")[0].replace(/[^a-z ]/g, " ").trim().split(/\s+/).pop()].filter(w => w && w.length > 2);
  const has = t => words.some(w => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(t));
  const cooks = t => COOK_STEPS.test(t) || /until (tender|soft|golden|wilted)|\bwilt|\d+\s*(–|-|to)?\s*\d*\s*minutes/.test(t);
  let last = -1, cooked = false;
  steps.forEach((st, i) => { if (has(st)) { last = i; if (cooks(st)) cooked = true; } });
  if (last < 0) return "";
  if (cooked || steps.slice(last + 1).some(cooks)) return "cooked";
  return "raw";
}
function ingredientStates(recipe) {
  const out = new Map(), base = recipeForm(recipe);
  const salady = NO_COOK.test((recipe.title || "").toLowerCase());
  for (const line of recipe.ingredients || []) {
    const c = canonIngredient(line); if (!c) continue;
    const l = String(line).toLowerCase();
    let st = COOKED_WORDS.test(l) ? "cooked" : RAW_WORDS.test(l) ? "raw" : stepForm(recipe, c, line) || ((salady && /shredded|grated|julienned|spiraliz|ribbons|matchstick/.test(l)) ? "raw" : base);
    if (!out.has(c)) out.set(c, new Set());
    out.get(c).add(st);
  }
  return out;
}
const formOf = (recipe, line) => { const c = canonIngredient(line); if (!c) return ""; const s = ingredientStates({ ...recipe, ingredients: [line] }).get(c); return s ? [...s][0] : ""; };

/*
  Labs vs. food.
  Each pair of back-to-back readings of the same test = one "window".
  For every window we know: did the number go up, down or hold steady, and what was eaten.
*/
function computeLabFood(meals, labs, findRecipeFn, test, lookbackDays = 0) {
  const rs = labs.filter(l => l.test === test).sort((a, b) => a.date.localeCompare(b.date));
  if (rs.length < 2) return { test, windows: [], suspects: [], readings: rs.length };
  const mealIngs = meals.map(m => {
    const r = m.recipeId ? findRecipeFn(m.recipeId) : null;
    const set = r ? ingredientsOf(r.ingredients) : ingredientsOf(m.ingredients || []);
    if (!set.size && m.name) ingredientsOf([m.name]).forEach(x => set.add(x));
    return { day: dayKey(m.at), ings: set };
  });
  const windows = [];
  for (let i = 1; i < rs.length; i++) {
    const a = rs[i - 1], b = rs[i];
    const delta = b.value - a.value, pct = a.value ? delta / a.value : 0;
    const dir = pct >= 0.2 && Math.abs(delta) >= 0.5 ? "up" : pct <= -0.2 && Math.abs(delta) >= 0.5 ? "down" : "steady";
    // With long gaps between tests (e.g. 16 weeks), optionally only look at the last N days before each test.
    const startDay = lookbackDays ? (addDays(b.date, -lookbackDays) > a.date ? addDays(b.date, -lookbackDays) : a.date) : a.date;
    const ms = mealIngs.filter(m => m.day >= startDay && m.day < b.date);
    const counts = {};
    ms.forEach(m => m.ings.forEach(x => { counts[x] = (counts[x] || 0) + 1; }));
    const days = Math.max(1, Math.round((new Date(b.date) - new Date(startDay)) / 864e5));
    windows.push({ from: a, to: b, delta, pct, dir, days, mealCount: ms.length, counts, startDay });
  }
  // per-window "share of meals" for each ingredient
  const rate = (w, x) => w.mealCount ? (w.counts[x] || 0) / w.mealCount : 0;
  const all = new Set(); windows.forEach(w => Object.keys(w.counts).forEach(x => all.add(x)));
  windows.forEach((w, i) => {
    const others = windows.filter((_, j) => j !== i && windows[j].mealCount);
    const earlier = windows.slice(0, i).filter(x => x.mealCount);
    w.top = Object.entries(w.counts).sort((p, q) => q[1] - p[1]).slice(0, 8).map(([x, n]) => ({ x, n }));
    w.newOnes = earlier.length ? Object.keys(w.counts).filter(x => earlier.every(e => !e.counts[x])) : [];
    w.more = others.length ? [...all].map(x => ({ x, diff: rate(w, x) - others.reduce((s, o) => s + rate(o, x), 0) / others.length, n: w.counts[x] || 0 }))
      .filter(d => d.diff >= 0.15 && d.n >= 2).sort((p, q) => q.diff - p.diff).slice(0, 6) : [];
  });
  // across all windows: what shows up more before rises than before drops/steady
  const ups = windows.filter(w => w.dir === "up" && w.mealCount), rest = windows.filter(w => w.dir !== "up" && w.mealCount);
  let suspects = [];
  if (ups.length && rest.length) {
    suspects = [...all].map(x => {
      const ru = ups.reduce((s, w) => s + rate(w, x), 0) / ups.length;
      const rr = rest.reduce((s, w) => s + rate(w, x), 0) / rest.length;
      // "lift": how many times more often it shows up before rises vs. other stretches.
      // Things eaten constantly (rises or not) score low; things that mostly appear before rises score high.
      const lift = Math.min(10, ru / (rr + 0.04));
      return { x, diff: ru - rr, score: lift, inUps: ups.filter(w => w.counts[x]).length, ups: ups.length, inRest: rest.filter(w => w.counts[x]).length, rest: rest.length, ru, rr };
    }).filter(s => s.diff > 0.05 && s.ru >= 0.08 && s.score >= 1.5).sort((p, q) => q.score - p.score || q.diff - p.diff).slice(0, 10);
  }
  const n = windows.filter(w => w.mealCount).length;
  const confidence = n >= 8 ? "Stronger pattern" : n >= 4 ? "Pattern forming" : "Early guess";
  return { test, windows, suspects, readings: rs.length, confidence, upCount: ups.length, restCount: rest.length };
}


/* ---------- Ingredient-level "worth a look" suggestions ----------
   Same idea as the food-group chart, one level down: for each ingredient, how did
   meals containing it go (how it sat + that day's and next day's check-in) vs. usual?
   These only *suggest* rating an ingredient — the person decides. */
function computeIngredientInsights(meals, checkins, findRecipeFn) {
  const feelByDay = {}; checkins.forEach(c => { feelByDay[c.date] = c.feel; });
  const scored = [], freq = {};
  meals.forEach(m => {
    const r = m.recipeId ? findRecipeFn(m.recipeId) : null;
    const ings = r ? ingredientsOf(r.ingredients) : ingredientsOf(m.ingredients || []);
    ings.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
    const parts = [];
    if (m.sit) parts.push(SIT_SCORE[m.sit]);
    const k = dayKey(m.at); [k, addDays(k, 1)].forEach(d => { if (feelByDay[d] != null) parts.push(feelByDay[d]); });
    if (parts.length && ings.size) scored.push({ ings, score: parts.reduce((a, b) => a + b, 0) / parts.length });
  });
  const out = { rough: [], gentle: [], freq };
  if (scored.length < 5) return out;
  const base = scored.reduce((a, b) => a + b.score, 0) / scored.length;
  const by = {};
  scored.forEach(s => s.ings.forEach(x => (by[x] = by[x] || []).push(s.score)));
  Object.entries(by).forEach(([x, arr]) => {
    if (arr.length < 3) return;
    const avg = arr.reduce((a, b) => a + b, 0) / arr.length, diff = avg - base;
    if (diff <= -0.6) out.rough.push({ x, n: arr.length, diff });
    else if (diff >= 0.5) out.gentle.push({ x, n: arr.length, diff });
  });
  out.rough.sort((a, b) => a.diff - b.diff); out.gentle.sort((a, b) => b.diff - a.diff);
  return out;
}
