/*
  BUILD-A-MEAL PIECES
  slot:  protein | starch | side | flavor
  tiny:  true = little or no cooking (for tiny-meal mode)
  Each piece goes through the person's food rules + ingredient notebook before it can be picked.
*/
window.MEAL_PIECES = [
  /* ---------- Proteins ---------- */
  { id: "p-chicken", slot: "protein", name: "chicken breast", emoji: "🍗", min: 20, groups: ["poultry"], ingredients: ["boneless skinless chicken breast"], step: "Pound the chicken even, season, and cook in a skillet 5–6 min per side until 165°F. Rest 5 min, then slice." },
  { id: "p-rotisserie", slot: "protein", name: "rotisserie chicken", emoji: "🍗", min: 2, tiny: true, groups: ["poultry"], ingredients: ["rotisserie chicken breast meat"], step: "Pull some white meat off a store rotisserie chicken (skip the skin)." },
  { id: "p-salmon", slot: "protein", name: "salmon", emoji: "🐟", min: 15, groups: ["fish"], ingredients: ["salmon fillet"], step: "Bake the salmon at 400°F for 12–15 min until it flakes." },
  { id: "p-canned-salmon", slot: "protein", name: "canned salmon", emoji: "🐟", min: 2, tiny: true, groups: ["fish"], ingredients: ["canned salmon"], step: "Open a can or pouch of salmon and flake it." },
  { id: "p-white-fish", slot: "protein", name: "cod", emoji: "🐟", min: 15, groups: ["fish"], ingredients: ["cod fillet"], step: "Bake the cod at 400°F for 10–12 min until it flakes." },
  { id: "p-eggs", slot: "protein", name: "soft scrambled eggs", emoji: "🍳", min: 5, tiny: true, groups: ["eggs"], ingredients: ["eggs"], step: "Scramble 2–3 eggs low and slow, pulling them off while still soft." },
  { id: "p-turkey", slot: "protein", name: "lean turkey meatballs", emoji: "🧆", min: 25, groups: ["poultry", "eggs", "gluten"], ingredients: ["93% lean ground turkey", "egg", "bread crumbs"], step: "Mix 1 lb lean ground turkey, 1 egg, 1/3 cup bread crumbs and salt. Roll into balls and bake at 400°F for 18–20 min." },
  { id: "p-ham", slot: "protein", name: "ham", emoji: "🍖", min: 6, tiny: true, groups: ["red-meat"], ingredients: ["lean ham steak"], step: "Warm a lean ham steak in a skillet 2–3 min per side." },
  { id: "p-tofu", slot: "protein", name: "baked tofu", emoji: "🧈", min: 25, groups: ["beans"], ingredients: ["firm tofu"], step: "Press and cube firm tofu, toss with a little oil and cornstarch, bake at 425°F for 20–25 min." },
  { id: "p-ground-beef", slot: "protein", name: "lean ground beef", emoji: "🥩", min: 12, groups: ["red-meat"], ingredients: ["93% lean ground beef"], step: "Brown 93% lean ground beef, breaking it up, until no pink remains. Drain any fat." },

  /* ---------- Starches ---------- */
  { id: "s-rice", slot: "starch", name: "white rice", emoji: "🍚", min: 20, groups: ["white-starch"], ingredients: ["white rice"], step: "Cook white rice (1 cup rice : 1 1/2 cups water, covered, 15 min, rest 5)." },
  { id: "s-rice-cup", slot: "starch", name: "microwave rice", emoji: "🍚", min: 2, tiny: true, groups: ["white-starch"], ingredients: ["white rice"], step: "Heat a microwave rice cup or pouch." },
  { id: "s-pasta", slot: "starch", name: "pasta", emoji: "🍝", min: 15, groups: ["gluten"], ingredients: ["pasta"], step: "Boil the pasta until a little past al dente — softer is gentler." },
  { id: "s-noodles", slot: "starch", name: "egg noodles", emoji: "🍜", min: 10, groups: ["gluten", "eggs"], ingredients: ["egg noodles"], step: "Boil egg noodles 6–8 min until tender." },
  { id: "s-mash", slot: "starch", name: "mashed potatoes", emoji: "🥔", min: 25, groups: ["white-starch", "dairy"], ingredients: ["potatoes", "butter", "milk"], step: "Boil peeled potato chunks until very soft, then mash with butter and warm milk." },
  { id: "s-baked-potato", slot: "starch", name: "baked potato", emoji: "🥔", min: 8, tiny: true, groups: ["white-starch"], ingredients: ["potatoes"], step: "Microwave a poked potato 5–7 min, flipping once, then fluff the inside (skip the skin on rough days)." },
  { id: "s-sweet-potato", slot: "starch", name: "mashed sweet potato", emoji: "🍠", min: 20, groups: ["white-starch"], ingredients: ["sweet potato", "butter"], step: "Boil peeled sweet potato chunks until soft and mash with a little butter." },
  { id: "s-gnocchi", slot: "starch", name: "gnocchi", emoji: "🥔", min: 10, groups: ["white-starch", "gluten"], ingredients: ["potato gnocchi"], step: "Boil the gnocchi until they float, or pan-sear in a little butter until golden." },
  { id: "s-toast", slot: "starch", name: "sourdough toast", emoji: "🍞", min: 3, tiny: true, groups: ["gluten"], ingredients: ["sourdough bread"], step: "Toast a slice or two of sourdough." },
  { id: "s-crackers", slot: "starch", name: "crackers", emoji: "🍘", min: 1, tiny: true, groups: ["gluten"], ingredients: ["crackers"], step: "Grab a handful of crackers." },
  { id: "s-couscous", slot: "starch", name: "couscous", emoji: "🍚", min: 8, groups: ["gluten"], ingredients: ["couscous"], step: "Pour boiling broth over couscous (1:1), cover 5 min, fluff." },

  /* ---------- Soft cooked sides ---------- */
  { id: "v-carrots", slot: "side", name: "glazed carrots", emoji: "🥕", min: 15, groups: ["cooked-veg", "sugary"], ingredients: ["carrots", "butter", "brown sugar"], step: "Simmer sliced peeled carrots 10–12 min until very tender, then toss with butter and a little brown sugar." },
  { id: "v-carrots-steam", slot: "side", name: "steamed carrots", emoji: "🥕", min: 10, groups: ["cooked-veg"], ingredients: ["carrots"], step: "Steam sliced peeled carrots 8–10 min until fork-soft." },
  { id: "v-zucchini", slot: "side", name: "roasted zucchini", emoji: "🥒", min: 15, groups: ["cooked-veg"], ingredients: ["zucchini"], step: "Roast peeled zucchini half-moons at 425°F for 12–15 min." },
  { id: "v-green-beans", slot: "side", name: "tender green beans", emoji: "🫛", min: 12, groups: ["cooked-veg"], ingredients: ["green beans"], step: "Boil green beans 8–10 min until very tender; toss with a little butter and salt." },
  { id: "v-canned-beans", slot: "side", name: "canned green beans", emoji: "🫛", min: 3, tiny: true, groups: ["cooked-veg"], ingredients: ["green beans"], step: "Warm a can of green beans with a pat of butter." },
  { id: "v-squash", slot: "side", name: "roasted butternut squash", emoji: "🎃", min: 30, groups: ["cooked-veg"], ingredients: ["butternut squash"], step: "Roast peeled squash cubes at 425°F for 25–30 min until soft." },
  { id: "v-spinach", slot: "side", name: "wilted spinach", emoji: "🥬", min: 4, groups: ["cooked-veg"], ingredients: ["spinach"], step: "Wilt spinach in a pan with a little oil and garlic powder, 2–3 min." },
  { id: "v-beets", slot: "side", name: "roasted beets", emoji: "🟣", min: 5, groups: ["cooked-veg"], ingredients: ["beets"], step: "Slice pre-cooked beets (from the produce section) and warm them, or roast fresh ones ahead." },
  { id: "v-asparagus", slot: "side", name: "asparagus tips", emoji: "🌱", min: 8, groups: ["cooked-veg"], ingredients: ["asparagus"], step: "Steam just the tender tips 4–5 min." },
  { id: "v-peaches", slot: "side", name: "canned peaches", emoji: "🍑", min: 1, tiny: true, groups: ["fruit", "sugary"], ingredients: ["canned peaches"], step: "Spoon out some canned peaches." },
  { id: "v-applesauce", slot: "side", name: "applesauce", emoji: "🍎", min: 1, tiny: true, groups: ["fruit"], ingredients: ["applesauce"], step: "Grab an applesauce cup." },
  { id: "v-banana", slot: "side", name: "ripe banana", emoji: "🍌", min: 1, tiny: true, groups: ["fruit"], ingredients: ["banana"], step: "Slice a ripe banana." },
  { id: "v-brussels", slot: "side", name: "roasted brussels sprouts", emoji: "🥬", min: 25, groups: ["cooked-veg"], ingredients: ["brussels sprouts"], step: "Roast halved sprouts at 425°F for 20–25 min until tender." },

  /* ---------- Flavors ---------- */
  { id: "f-lemon-butter", slot: "flavor", name: "Lemon Butter", emoji: "🍋", min: 2, tiny: true, groups: ["dairy"], ingredients: ["butter", "lemon juice", "garlic powder"], step: "Melt 2 tbsp butter with a squeeze of lemon and a pinch of garlic powder; spoon over." },
  { id: "f-honey-garlic", slot: "flavor", name: "Honey Garlic", emoji: "🍯", min: 4, groups: ["sugary", "gluten"], ingredients: ["honey", "soy sauce", "garlic"], step: "Simmer 2 tbsp honey, 1 tbsp soy sauce and 1 grated garlic clove 1–2 min until sticky; toss with the protein." },
  { id: "f-parm-herb", slot: "flavor", name: "Parmesan Herb", emoji: "🧀", min: 1, tiny: true, groups: ["dairy"], ingredients: ["parmesan", "italian seasoning", "olive oil"], step: "Season with Italian herbs and a drizzle of olive oil; finish with a little Parmesan." },
  { id: "f-teriyaki", slot: "flavor", name: "Teriyaki", emoji: "🥢", min: 4, groups: ["sugary", "gluten"], ingredients: ["soy sauce", "brown sugar", "ginger", "rice vinegar"], step: "Simmer 2 tbsp soy sauce, 1 tbsp brown sugar, 1/2 tsp ginger and 1 tsp rice vinegar until glossy." },
  { id: "f-smoky", slot: "flavor", name: "Smoky Paprika", prefix: "Smoky", emoji: "🌶️", min: 1, tiny: true, groups: [], ingredients: ["smoked paprika", "garlic powder", "onion powder"], step: "Rub with smoked paprika, garlic powder, onion powder and salt before cooking." },
  { id: "f-maple-dijon", slot: "flavor", name: "Maple Dijon", emoji: "🍁", min: 2, groups: ["sugary"], ingredients: ["maple syrup", "dijon mustard"], step: "Whisk 1 tbsp maple syrup with 1 tsp Dijon; brush on in the last few minutes." },
  { id: "f-creamy-garlic", slot: "flavor", name: "Creamy Garlic", emoji: "🥛", min: 6, groups: ["dairy", "gluten"], ingredients: ["butter", "flour", "milk", "garlic powder", "parmesan"], step: "Melt 1 tbsp butter, stir in 1 tbsp flour, whisk in 3/4 cup milk, simmer until thick; add garlic powder and a little Parmesan." },
  { id: "f-gravy", slot: "flavor", name: "Simple Gravy", emoji: "🥣", min: 5, groups: ["gluten", "dairy"], ingredients: ["butter", "flour", "chicken broth"], step: "Melt 1 tbsp butter, stir in 1 tbsp flour, whisk in 1 cup broth and simmer until thick." },
  { id: "f-lemon-pepper", slot: "flavor", name: "Lemon Pepper", emoji: "🍋", min: 1, tiny: true, groups: [], ingredients: ["lemon pepper seasoning"], step: "Season generously with lemon pepper." },
  { id: "f-butter-salt", slot: "flavor", name: "Butter & Salt", prefix: "Buttery", emoji: "🧈", min: 1, tiny: true, groups: ["dairy"], ingredients: ["butter"], step: "Keep it simple: a pat of butter and a pinch of salt." }
];
