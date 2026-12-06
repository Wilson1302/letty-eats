/* Breakfast / Lunch / Dinner / Snacks: which meal a recipe fits.
   A recipe's own r.mealTypes (set in the editor) always wins; otherwise it's guessed from the name, tags and category. */
(function () {
  const MEALTIMES = [
    { id: "breakfast", label: "Breakfast", emoji: "🍳" },
    { id: "lunch", label: "Lunch", emoji: "🥪" },
    { id: "dinner", label: "Dinner", emoji: "🍲" },
    { id: "snack", label: "Snacks & sweets", short: "Snacks", emoji: "🍪" }
  ];
  const BREAKFAST = /\b(breakfast|brunch|pancakes?|waffles?|oat(meal|s)?|overnight oats|porridge|granola|muffins?|french toast|omelet(te)?s?|scrambled|frittata|shakshuka|eggs? benedict|crepes?|bagels?|hash ?browns?|biscuits? (and|&) gravy|banana bread|coffee cake|cinnamon rolls?|scones?|congee|grits|cream of wheat|breakfast burrito|egg (bites|muffins|cups)|smoothie|parfait|dutch baby|quiche|soft[- ]boiled eggs?|poached eggs?|toast with)\b/i;
  const SWEET = /\b(cookies?|cakes?|cupcakes?|pies?|pudding|brownies?|blondies?|bars?|fudge|cobbler|crisp|crumble|custard|mousse|truffles?|laddoos?|meringues?|lamingtons?|tarts?|candied|caramel|ice cream|sorbet|popsicles?|gelato|jell-?o|gelatin|dessert|sweet treat|macaroons?|shortbread|snickerdoodles?|cheesecake|rice krispie|applesauce|compote|poached (pears?|peaches?)|baked (apples?|pears?|peaches?))\b/i;
  const SNACK = /\b(snacks?|dip|hummus|guacamole|salsa|crackers?|chips|popcorn|pretzels?|trail mix|energy (balls|bites)|bites|deviled eggs|pickles?|crostini|bruschetta|appetizer|nachos|cheese ball|roll-?ups?)\b/i;
  const LUNCH = /\b(sandwich(es)?|wraps?|salads?|soups?|chowder|minestrone|bisque|broth|quesadillas?|toasts?|bowls?|burgers?|sliders?|tostadas?|panini|melts?|grilled cheese|mac(aroni)? (and|&|n) cheese|noodles?|ramen|pho|tacos?|pitas?|flatbread|pizza|hot dogs?|sloppy joes?|lettuce wraps|spring rolls|dumplings?|onigiri|fried rice|leftovers?|nuggets|tenders|fries|bento|pasta salad|egg salad|tuna salad|chicken salad|grain bowl|rice bowl|lagman|dolma)\b/i;
  const SIDE = /\b(mashed|roasted (carrots?|vegetables|veggies|potatoes|squash|broccoli|green beans|asparagus)|steamed|glazed carrots|rice pilaf|side dish|coleslaw|cornbread|dinner rolls?|green beans)\b/i;

  // Hand-checked fixes for built-in recipes the word rules get wrong.
  const FIX = {
    "peaches-yogurt": ["breakfast", "snack"], "homemade-chex-mix": ["snack"], "letty200-015-vanilla-cream-of-rice": ["breakfast"],
    "letty200-174-crispy-roasted-chickpeas": ["snack"], "letty200-177-cottage-cheese-herb-spread": ["snack"], "letty200-183-baked-cinnamon-pears": ["snack"],
    "letty200-185-peach-yogurt-frozen-pops": ["snack"], "letty200-188-pumpkin-yogurt-loaf": ["breakfast", "snack"], "letty200-191-coconut-mango-rice-cups": ["snack"],
    "letty200-192-baked-vanilla-egg-custards": ["snack"], "letty200-193-strawberry-yogurt-parfaits": ["breakfast", "snack"], "letty200-198-chocolate-silken-tofu-cups": ["snack"],
    "letty200-199-warm-cinnamon-banana-skillet": ["breakfast", "snack"], "ff-peach-tapioca": ["snack"], "ff-gingerbread": ["snack"], "os-australian-damper": ["snack", "dinner"],
    "os-fried-spicy-chickpeas": ["snack"], "letty200-012-cottage-cheese-peach-bowl": ["breakfast", "snack"], "letty200-176-peanut-oat-snack-balls": ["snack"],
    "letty200-184-apple-oat-crumble": ["snack"], "candied-carrots": ["dinner"], "letty200-019-buckwheat-apple-griddle-cakes": ["breakfast"],
    "letty200-057-turkey-sweet-potato-shepherd-pie": ["dinner"], "letty200-106-lentil-mushroom-shepherd-pie": ["dinner"], "letty200-039-garden-minestrone": ["lunch", "dinner"],
    "os-sweet-curd-pancakes": ["breakfast"], "letty200-009-broccoli-egg-muffins": ["breakfast", "lunch", "snack"], "letty200-022-ginger-chicken-congee": ["breakfast", "lunch"]
  };
  function guess(r) {
    if (FIX[r.id]) return FIX[r.id].slice();
    const name = (r.title || "") + " " + (r.tags || []).join(" ");
    const cat = (r.category || "").toLowerCase();
    const out = new Set();
    if (cat === "breakfast") out.add("breakfast");
    if (cat === "dessert" || /\bdessert\b/i.test(name)) out.add("snack");
    if (cat === "starter") out.add("snack").add("lunch");
    if (BREAKFAST.test(name)) out.add("breakfast");
    if (SWEET.test(name) && !/\b(pot ?pies?|shepherd'?s? pie|cottage pie|meat pies?|chicken pies?|savou?ry|crab cakes?|fish ?cakes?|potato cakes?|rice cakes?|salmon cakes?)\b/i.test(name)) out.add("snack");
    if (SNACK.test(name)) out.add("snack");
    if (out.has("breakfast") && /\b(muffins?|banana bread|coffee cake|scones?|granola|smoothie|parfait|egg bites)\b/i.test(name)) out.add("snack");
    if (/\b(quiche|frittata|shakshuka|eggs? benedict|avocado toast|breakfast burrito)\b/i.test(name)) out.add("lunch");
    if (out.has("snack") && LUNCH.test(name) && !SWEET.test(name)) out.add("lunch");
    if (out.size) return [...out];
    // a main dish
    if (LUNCH.test(name)) out.add("lunch");
    if (SIDE.test(name) || cat === "side") { out.add("dinner"); out.add("lunch"); return [...out]; }
    if (!/\b(sandwich(es)?|wraps?|toasts?|tostadas?|quesadillas?|melts?|panini|grilled cheese|onigiri|egg salad|tuna salad|bento)\b/i.test(name)) out.add("dinner");
    return [...out];
  }

  function mealTypesOf(r) {
    if (Array.isArray(r.mealTypes) && r.mealTypes.length) return r.mealTypes;
    if (r._mt) return r._mt;
    const t = guess(r);
    try { Object.defineProperty(r, "_mt", { value: t, enumerable: false, configurable: true }); } catch (e) {}
    return t;
  }
  const fitsMealtime = (r, id) => !id || id === "all" || mealTypesOf(r).includes(id);

  // The meal she's probably thinking about right now (only used to mark the chip, never to filter on its own).
  function mealNow() {
    const h = new Date().getHours();
    return h >= 4 && h < 11 ? "breakfast" : h < 15 ? "lunch" : h < 21 ? "dinner" : "snack";
  }

  function mealtimeChipsHTML(cur, id = "mtChips") {
    const now = mealNow();
    return `<div class="chips mt-chips" id="${id}"><button class="chip ${!cur || cur === "all" ? "on" : ""}" data-mt="all">All</button>${MEALTIMES.map(m =>
      `<button class="chip ${cur === m.id ? "on" : ""}" data-mt="${m.id}">${m.short || m.label}${m.id === now && cur !== m.id ? ` <span class="mt-now" aria-label="right now"></span>` : ""}</button>`).join("")}</div>`;
  }

  window.MEALTIMES = MEALTIMES;
  window.mealTypesOf = mealTypesOf;
  window.fitsMealtime = fitsMealtime;
  window.mealNow = mealNow;
  window.mealtimeChipsHTML = mealtimeChipsHTML;
  window.guessMealTypes = guess;
})();
