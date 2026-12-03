/* TheMealDB (free, themealdb.com) — downloads the whole database once (26 letter
   searches), keeps it on the phone, and refreshes every 2 weeks. */
const MealDB = (() => {
  const BASE = "https://www.themealdb.com/api/json/v1/1/";
  const REFRESH_MS = 14 * 864e5;
  let cache = null;

  function convert(m) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = (m["strIngredient" + i] || "").trim();
      const meas = (m["strMeasure" + i] || "").trim();
      if (ing) ingredients.push((meas ? meas + " " : "") + ing);
    }
    const steps = splitSteps(m.strInstructions);
    const groups = guessGroups(ingredients, m.strInstructions, m.strCategory);
    return {
      id: "mdb_" + m.idMeal, title: m.strMeal, image: m.strMealThumb,
      category: m.strCategory || "", area: m.strArea || "",
      moods: guessMoods(m.strMeal, ingredients, m.strCategory, groups),
      effort: guessEffort(ingredients, steps), time: "", servings: "",
      groups, ingredients, steps, tip: "",
      source: m.strSource || "", youtube: m.strYoutube || "",
      emoji: { Dessert: "🍰", Seafood: "🐟", Chicken: "🍗", Beef: "🥩", Pork: "🥓", Lamb: "🍖", Pasta: "🍝", Breakfast: "🍳", Vegetarian: "🥕", Vegan: "🥗", Side: "🥔", Starter: "🥟", Goat: "🍖", Miscellaneous: "🍽️" }[m.strCategory] || "🍽️",
      hue: 20 + (Number(m.idMeal) % 30), fromMealDB: true
    };
  }

  async function downloadAll(onProgress) {
    const letters = "abcdefghijklmnopqrstuvwxyz".split("");
    const out = new Map();
    let done = 0;
    const worker = async () => {
      while (letters.length) {
        const l = letters.shift();
        try {
          const r = await fetch(BASE + "search.php?f=" + l);
          const j = await r.json();
          (j.meals || []).forEach(m => out.set(m.idMeal, convert(m)));
        } catch (e) { /* skip a letter if it fails */ }
        onProgress && onProgress(++done / 26);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    return [...out.values()].sort((a, b) => a.title.localeCompare(b.title));
  }

  return {
    get loaded() { return cache; },
    async load(onProgress, force = false) {
      if (cache && !force) return cache;
      const stored = await DB.getKV("mealdb", null);
      const fresh = stored && Date.now() - stored.at < REFRESH_MS;
      if (stored && (fresh || !navigator.onLine) && !force) { cache = stored.recipes; return cache; }
      try {
        const recipes = await downloadAll(onProgress);
        if (recipes.length) { await DB.setKV("mealdb", { at: Date.now(), recipes }); cache = recipes; }
        else cache = stored ? stored.recipes : [];
      } catch (e) { cache = stored ? stored.recipes : []; }
      return cache;
    },
    find(id) { return cache ? cache.find(r => r.id === id) : null; }
  };
})();
