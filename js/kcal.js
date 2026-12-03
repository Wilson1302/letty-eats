/* 🔥 Rough calorie estimates for recipes.
   Reads each ingredient line ("1 1/2 cups milk"), turns it into grams, and looks up
   calories per 100 g (values rounded from USDA FoodData Central). Spices, salt and
   water count as zero. It's an estimate — good enough to fill the plates, not a lab test.
   A recipe can set its own number (r.kcal) and that always wins. */
const KCAL_FOODS = [
  // [pattern, kcal per 100 g, grams per cup, grams each]
  // ---- zero / tiny ----
  [/\b(salt|pepper(?!oni| jack)|spice|seasoning|cumin|paprika|oregano|basil|thyme|rosemary|parsley|cilantro|dill|mint|sage|bay lea(f|ves)|chives|garam masala|chil(i|e) flakes|red pepper flakes|nutmeg|cinnamon|ginger|turmeric|curry powder|garlic powder|onion powder|chili powder|vanilla|extract|baking (soda|powder)|yeast|cream of tartar|zest|food coloring|water|ice|cooking spray|vinegar|lemon juice|lime juice|hot sauce|mustard powder|celery salt|herbs?)\b/, 0, 0, 0],
  // ---- broths, soups, sauces ----
  [/condensed .*soup|cream of (chicken|mushroom|celery|potato)/, 85, 250, 300],
  [/\b(broth|stock|bouillon)\b/, 5, 240, 0],
  [/marinara|pasta sauce|tomato sauce|spaghetti sauce/, 50, 250, 0],
  [/tomato paste/, 82, 262, 0],
  [/(crushed|diced|canned|stewed) tomatoes/, 32, 240, 0],
  [/soy sauce|tamari|teriyaki/, 60, 255, 0],
  [/ketchup/, 100, 240, 0], [/bbq|barbecue sauce/, 170, 280, 0], [/worcestershire/, 78, 275, 0],
  [/mayonnaise|\bmayo\b/, 680, 220, 0], [/ranch/, 430, 240, 0], [/pesto/, 450, 250, 0],
  [/\bmustard\b/, 60, 250, 0], [/salsa/, 36, 260, 0], [/enchilada sauce/, 40, 250, 0], [/oyster sauce|hoisin|fish sauce/, 110, 280, 0], [/miso/, 200, 275, 0], [/tahini/, 595, 240, 0], [/hummus/, 166, 246, 0], [/cranberry sauce/, 160, 277, 0], [/olives?\b(?! oil)/, 115, 135, 4], [/pickles?|relish/, 20, 150, 7], [/gravy/, 50, 240, 0],
  // ---- dairy ----
  [/sweetened condensed milk/, 321, 306, 0], [/evaporated milk/, 134, 252, 0],
  [/heavy (whipping )?cream|whipping cream|double cream/, 340, 238, 0],
  [/half[- ](and|&)[- ]half/, 130, 242, 0], [/sour cream/, 198, 230, 0],
  [/cream cheese/, 342, 232, 0], [/cottage cheese/, 98, 226, 0], [/ricotta/, 174, 246, 0],
  [/whipped topping|cool whip|whipped cream/, 260, 75, 0],
  [/parmesan|parmigiano|romano/, 431, 100, 0],
  [/mozzarella/, 300, 112, 28], [/feta|goat cheese/, 264, 150, 0], [/paneer/, 320, 150, 0], [/cheese|cheddar|colby|jack\b|provolone|swiss|gruy|american slices/, 400, 113, 28],
  [/greek yogh?urt/, 97, 245, 170], [/yogh?urt/, 70, 245, 170],
  [/buttermilk/, 40, 245, 0], [/almond milk|oat milk|soy milk|rice milk/, 45, 240, 0], [/coconut milk/, 200, 240, 0],
  [/\bcream\b/, 300, 238, 0], [/\bmilk\b/, 61, 244, 0],
  [/peanut butter|almond butter|cashew butter|sunflower butter/, 588, 258, 0], [/butter beans?|lima beans?/, 110, 180, 0],
  [/\bbutter\b(?!milk|nut)/, 717, 227, 113], [/\bghee\b/, 880, 205, 0],
  // ---- proteins ----
  [/egg yolks?/, 322, 243, 17], [/egg whites?/, 52, 243, 33], [/\beggs?\b/, 143, 243, 50],
  [/cooked chicken|rotisserie|shredded chicken|chicken, cooked/, 190, 140, 0],
  [/chicken thighs?/, 180, 140, 120], [/chicken (breast|tender)/, 120, 140, 200], [/ground chicken/, 150, 225, 0],
  [/breaded chicken|chicken (nuggets|strips|tenders|fingers|patties)|popcorn chicken/, 250, 140, 20],
  [/chicken/, 140, 140, 200],
  [/ground turkey/, 160, 225, 0], [/deli|lunch meat|sliced turkey/, 110, 135, 15], [/turkey/, 150, 140, 0],
  [/bacon/, 417, 0, 12], [/\bham\b/, 145, 140, 28], [/sausage|kielbasa|bratwurst/, 300, 135, 70], [/pepperoni|salami/, 500, 0, 2],
  [/ground beef|hamburger/, 250, 225, 0], [/beef|steak|sirloin|roast\b/, 220, 140, 0], [/lamb/, 280, 140, 0], [/pork/, 200, 140, 150], [/meatballs?/, 270, 0, 30],
  [/sardines?|anchov/, 210, 140, 92], [/shrimp|prawns?|crab|lobster|scallops?|mussels?|clams?|oysters?/, 90, 140, 15], [/trout/, 150, 140, 140], [/salmon/, 208, 140, 170], [/tuna/, 116, 140, 140], [/\b(cod|haddock|tilapia|halibut|pollock|white fish|fish)\b/, 82, 140, 170],
  [/tofu/, 76, 250, 0], [/tempeh/, 192, 166, 0],
  // ---- grains & starch ----
  [/\bcooked\b.*\brice\b|\brice\b.*\bcooked\b|day-old rice|leftover rice/, 130, 158, 0], [/\brice\b(?! vinegar| flour| milk)/, 360, 185, 0],
  [/\bcooked\b.*\b(pasta|noodles|macaroni|spaghetti)\b/, 158, 140, 0],
  [/egg noodles/, 384, 38 * 2, 0],
  [/gnocchi/, 133, 150, 0],
  [/pasta|spaghetti|macaroni|elbows?|penne|ziti|rotini|fettuccine|linguine|noodles|orzo|shells|farfalle|lasagna|ditalini|tortellini|ravioli/, 371, 105, 9],
  [/couscous/, 376, 173, 0], [/millet|barley|farro|bulgur|buckwheat groats/, 360, 200, 0], [/quinoa/, 368, 170, 0], [/\boats?\b|oatmeal/, 389, 81, 0], [/grits|polenta|cornmeal/, 370, 157, 0],
  [/cornstarch|corn starch|arrowroot|tapioca starch/, 381, 128, 0], [/tapioca/, 358, 152, 0],
  [/flour/, 364, 125, 0],
  [/bread ?crumbs|panko/, 395, 108, 0], [/crackers?|saltines?|ritz|graham/, 440, 60, 4],
  [/chex|cereal|cheerios|rice krispies/, 375, 31, 0], [/pretzels?/, 380, 60, 6],
  [/tortillas?/, 300, 0, 45], [/pie crust|pie shell|pastry/, 470, 0, 220], [/puff pastry/, 550, 0, 245],
  [/biscuit dough|refrigerated biscuits?|crescent/, 300, 0, 56], [/biscuits?/, 350, 0, 60],
  [/english muffins?|bagels?/, 250, 0, 60], [/pitas?|naan|flatbread/, 275, 0, 60], [/buns?|rolls?/, 270, 0, 50],
  [/bread|toast|baguette|sourdough|brioche/, 265, 30, 28],
  [/waffles?|pancakes?/, 290, 0, 40], [/crepes?/, 220, 0, 40],
  [/cake mix/, 420, 0, 430], [/pudding mix|instant pudding/, 360, 0, 96], [/gelatin|jell-?o/, 340, 150, 7],
  // ---- sugars ----
  [/powdered sugar|confectioners|icing sugar/, 389, 120, 0], [/brown sugar/, 380, 220, 0],
  [/maple syrup|pancake syrup/, 260, 315, 0], [/corn syrup/, 286, 328, 0], [/molasses/, 290, 337, 0], [/honey/, 304, 339, 0],
  [/sugar/, 387, 200, 0], [/jam|jelly|preserves|marmalade/, 250, 320, 0],
  [/chocolate chips|chocolate morsels/, 480, 170, 0], [/cocoa/, 228, 86, 0], [/chocolate/, 520, 170, 28],
  [/marshmallow creme|fluff/, 320, 130, 0], [/mini marshmallows|marshmallows?/, 318, 50, 7], [/caramels?/, 380, 0, 10],
  [/peanut butter/, 588, 258, 0], [/nutella|hazelnut spread/, 540, 300, 0],
  [/sprinkles/, 400, 180, 0], [/frosting|icing/, 400, 270, 0], [/ice cream/, 207, 132, 0], [/cookies?/, 480, 0, 15],
  // ---- veg & fruit ----
  [/sweet potato|yams?/, 86, 133, 130], [/mashed potato/, 110, 210, 0], [/hash browns?|tater tots?/, 150, 150, 0], [/potato(es)?/, 77, 150, 170],
  [/carrots?/, 41, 128, 61], [/zucchini|summer squash|yellow squash/, 17, 124, 200], [/butternut|squash|pumpkin/, 40, 205, 0],
  [/green beans/, 31, 110, 0], [/broccoli|brussels sprouts?|bok choy|arugula/, 34, 90, 0], [/\bpeas\b/, 81, 145, 0], [/\bcorn\b/, 86, 154, 0], [/spinach|kale|lettuce|greens/, 23, 30, 0],
  [/onions?|shallots?|leeks?|scallions?|green onions?/, 40, 160, 110], [/celery/, 16, 101, 40], [/garlic/, 149, 136, 3],
  [/mushrooms?/, 22, 70, 18], [/bell peppers?|red peppers?|green peppers?/, 26, 149, 120], [/cucumbers?/, 15, 120, 300],
  [/tomato(es)?/, 18, 180, 120], [/avocados?/, 160, 150, 150], [/beets?/, 43, 136, 82], [/asparagus/, 20, 134, 16],
  [/cauliflower/, 25, 107, 0], [/cabbage/, 25, 89, 0], [/eggplant/, 25, 82, 450], [/okra/, 33, 100, 0], [/artichoke/, 47, 168, 120],
  [/\bdry\b.*\b(lentils|beans|split peas)\b|\b(red|green|brown) lentils\b(?!.*cooked)/, 350, 192, 0], [/beans|chickpeas|lentils|garbanzo/, 110, 180, 0], [/edamame/, 121, 155, 0],
  [/applesauce|apple sauce/, 68, 244, 0], [/apple juice|orange juice|juice/, 46, 248, 0],
  [/bananas?/, 89, 150, 118], [/apples?/, 52, 125, 180], [/canned peach|peaches in|sliced peaches/, 54, 250, 0], [/peach(es)?|nectarines?|pears?/, 42, 155, 150],
  [/raisins|dried cranberr|craisins|dates|dried apricots?|prunes/, 280, 165, 0], [/berries|strawberr|blueberr|raspberr|blackberr/, 45, 150, 12],
  [/mango(es)?/, 60, 165, 200], [/melon|cantaloupe|watermelon|honeydew/, 32, 160, 0], [/oranges?|clementines?|mandarin/, 47, 180, 130],
  [/lemons?|limes?/, 0, 0, 0], [/pineapple/, 50, 165, 0], [/grapes?/, 69, 151, 5], [/cherr(y|ies)/, 63, 154, 8], [/coconut/, 450, 80, 0],
  [/\b(oil|shortening|lard)\b/, 884, 218, 0],
  [/nuts?|almonds?|walnuts?|pecans?|cashews?|peanuts?|pistachios?/, 600, 140, 0], [/seeds?/, 570, 140, 0]
];
const KCAL_UNITS = [
  [/^(cups?|c\.)\b/, "cup"], [/^(tablespoons?|tbsps?|tbs|tb)\b/, "tbsp"], [/^(teaspoons?|tsps?)\b/, "tsp"],
  [/^(fl\.? ?oz|fluid ounces?)\b/, "floz"], [/^(ounces?|oz)\b/, "oz"], [/^(pounds?|lbs?)\b/, "lb"],
  [/^(grams?|g)\b/, "g"], [/^(kilograms?|kg)\b/, "kg"], [/^(milliliters?|ml)\b/, "ml"], [/^(liters?|l)\b/, "l"],
  [/^(cans?|tins?)\b/, "can"], [/^(packages?|pkgs?|boxes|box|bags?|jars?|containers?|bottles?|pouch(es)?|envelopes?|packets?)\b/, "pkg"],
  [/^sticks?\b/, "stick"], [/^(slices?|strips?|pieces?|fillets?|links?)\b/, "each"], [/^cloves?\b/, "clove"], [/^cubes?\b/, "cube"],
  [/^(pinch(es)?|dash(es)?|sprinkles?)\b/, "pinch"], [/^(scoops?)\b/, "scoop"], [/^(handfuls?)\b/, "handful"]
];
const FRAC = { "¼": .25, "½": .5, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": .125 };

function parseAmount(s) {
  s = s.replace(/[¼½¾⅓⅔⅛]/g, m => " " + FRAC[m] + " ").replace(/(\d)\s*[-–—]\s*(\d)/, "$1 to $2").trim();
  const num = "(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|\\.\\d+)";
  const m = s.match(new RegExp("^" + num + "(?:\\s*(?:to|or)\\s*" + num + ")?\\s*"));
  if (!m) return { qty: null, rest: s };
  const val = t => t.split(/\s+/).reduce((a, p) => a + (p.includes("/") ? +p.split("/")[0] / +p.split("/")[1] : +p), 0);
  let q = val(m[1]); if (m[2]) q = (q + val(m[2])) / 2;
  return { qty: q, rest: s.slice(m[0].length) };
}

function kcalForLine(line) {
  let s = String(line).toLowerCase().replace(/^[a-z ]{2,20}:\s*/, "").trim();     // "Sauce: 1 tbsp…"
  if (!s || /to taste|for (serving|garnish)|optional\)?$/.test(s) && !/^\d/.test(s)) return { kcal: 0, known: true };
  s = s.replace(/^(a few|a couple( of)?)\s+/, "3 ").replace(/^(an?|one)\s+/, "1 ").replace(/^(some|a little)\s+/, "1 ");
  const { qty, rest } = parseAmount(s);
  // package size in parentheses: "1 (15 oz) can", "1 can (10.5 oz)"
  let pkgG = null;
  const pm = rest.match(/\(\s*(\d+(?:\.\d+)?)\s*(oz|ounces?|g|grams?|lbs?|ml|fl oz)\b[^)]*\)/);
  if (pm) pkgG = +pm[1] * ({ oz: 28.35, ounce: 28.35, ounces: 28.35, g: 1, gram: 1, grams: 1, lb: 453.6, lbs: 453.6, ml: 1, "fl oz": 29.6 }[pm[2]] || 28.35);
  let r = rest.replace(/\([^)]*\)/g, " ").replace(/^\s*(heaping|level|scant|generous|large|small|medium|big)\s+/, "").trim();
  let unit = null;
  for (const [re, u] of KCAL_UNITS) { const m = r.match(re); if (m) { unit = u; r = r.slice(m[0].length).trim(); break; } }
  if (!unit && /^(of\s+)?(each|can|package)/.test(r)) unit = null;
  const name = r.replace(/^of\s+/, "");
  const food = KCAL_FOODS.find(([re]) => re.test(name)) || KCAL_FOODS.find(([re]) => re.test(s));
  if (!food) return { kcal: 0, known: false };
  const [, per100, gCup, gEach] = food;
  if (!per100) return { kcal: 0, known: true };
  const q = qty == null ? 1 : qty;
  const cup = gCup || 200;
  let grams;
  switch (unit) {
    case "cup": grams = q * cup; break;
    case "tbsp": grams = q * cup / 16; break;
    case "tsp": grams = q * cup / 48; break;
    case "floz": grams = q * cup / 8; break;
    case "oz": grams = q * 28.35; break;
    case "lb": grams = q * 453.6; break;
    case "g": case "ml": grams = q; break;
    case "kg": case "l": grams = q * 1000; break;
    case "can": grams = q * (pkgG || (/small|pouch|tuna|salmon|sardine/.test(s) ? 140 : 425)); break;
    case "pkg": grams = q * (pkgG || gEach || 400); break;
    case "stick": grams = q * 113; break;
    case "clove": grams = q * 3; break;
    case "cube": grams = q * 10; break;
    case "pinch": grams = 0; break;
    case "scoop": grams = q * 30; break;
    case "handful": grams = q * 30; break;
    case "each": grams = q * (gEach || 30); break;
    default: grams = q * (pkgG || gEach || (qty == null ? 0 : 100));
  }
  return { kcal: grams * per100 / 100, known: true };
}

const _kcalCache = new Map();
function recipeServings(r) { const n = parseFloat(String(r.servings || "").match(/\d+(\.\d+)?/)?.[0]); return n > 0 ? n : 4; }

/* Calories in one serving: { kcal, estimated, rough } or null if we can't tell */
function kcalPerServing(r) {
  if (!r) return null;
  if (r.kcal) return { kcal: Math.round(r.kcal), estimated: !!r.kcalEstimated, rough: false };
  if (r.restaurant || !(r.ingredients || []).length) return null;
  const key = r.id + "|" + (r.ingredients || []).join("|") + "|" + r.servings;
  if (_kcalCache.has(key)) return _kcalCache.get(key);
  let total = 0, known = 0, unknown = 0;
  for (const line of r.ingredients) {
    const x = kcalForLine(line);
    total += x.kcal; x.known ? known++ : unknown++;
  }
  const per = total / recipeServings(r);
  const out = per < 15 ? null : { kcal: Math.round(per / 10) * 10, estimated: true, rough: unknown > known / 2 };
  _kcalCache.set(key, out);
  return out;
}
const fmtKcal = n => Math.round(n).toLocaleString();
