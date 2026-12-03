/*
  CLASSIC COMFORT RECIPES — adapted from The Boston Cooking-School Cook Book
  by Fannie Merritt Farmer (1896, public domain; digitized by Michigan State University's
  "Feeding America" project). Rewritten with modern temperatures, measurements and
  food-safe methods (no raw eggs).
*/
(function () {
  const CREDIT = "Adapted from The Boston Cooking-School Cook Book, Fannie Merritt Farmer, 1896 (public domain)";
  const SRC = "https://d.lib.msu.edu/fa/root";
  const classics = [
    {
      id: "ff-chicken-rice-broth", title: "Old-Fashioned Chicken & Rice Broth", emoji: "🍲", hue: 40,
      moods: ["warm", "comfort", "light"], effort: "easy", time: "1 hr 15 min", servings: 6,
      groups: ["poultry", "white-starch"],
      ingredients: ["2 lbs bone-in chicken breasts, skin removed", "10 cups cold water", "1 1/2 tsp salt", "pinch of white pepper", "1/3 cup white rice"],
      steps: ["Put the chicken in a pot, cover with the cold water and bring slowly to a simmer. Skim off any foam.", "Simmer gently about 45 minutes, until the chicken is very tender. Add the salt and pepper halfway through.", "Lift out the chicken. Pour the broth through a strainer and skim off the fat.", "Bring the broth back to a simmer, add the rice and cook 18–20 minutes until very soft.", "Shred some of the chicken back in, or keep the broth clear for a gentle day."],
      tip: "Pure, clean comfort — the original was written for people who were feeling unwell."
    },
    {
      id: "ff-potato-soup", title: "Creamy 1890s Potato Soup", emoji: "🥔", hue: 44,
      moods: ["creamy", "warm", "comfort"], effort: "easy", time: "40 min", servings: 4,
      groups: ["white-starch", "dairy", "gluten"],
      ingredients: ["3 medium potatoes, peeled and cubed", "4 cups milk", "1 thin slice onion (optional)", "4 tbsp butter", "2 tbsp flour", "1 1/2 tsp salt", "1/4 tsp celery salt", "pinch of white pepper"],
      steps: ["Boil the potatoes in salted water until very soft, about 15 minutes. Drain.", "Meanwhile, warm the milk with the onion slice for 10 minutes without boiling; remove the onion.", "Mash or rice the potatoes until smooth and slowly whisk in the hot milk.", "In the pot, melt the butter, stir in the flour and cook 1 minute. Whisk in the potato-milk mixture.", "Simmer 5 minutes, stirring, until silky. Season with salt, celery salt and pepper."],
      tip: "Skip the onion entirely if it bothers you — the soup is still lovely."
    },
    {
      id: "ff-baked-custard", title: "Baked Vanilla Custard", emoji: "🍮", hue: 42,
      moods: ["sweet", "creamy", "comfort"], effort: "easy", time: "1 hr", servings: 6,
      groups: ["dairy", "eggs", "sugary"],
      ingredients: ["3 cups milk", "4 eggs", "1/2 cup sugar", "1/4 tsp salt", "1 tsp vanilla", "pinch of nutmeg (optional)"],
      steps: ["Heat the oven to 325°F. Set 6 small ramekins in a baking dish.", "Warm the milk until steaming (don't boil).", "Whisk the eggs, sugar and salt, then slowly whisk in the hot milk. Add the vanilla.", "Pour into the ramekins and dust with nutmeg. Pour hot water into the baking dish halfway up the ramekins.", "Bake 35–45 minutes, until set at the edges with a slight jiggle in the middle (a knife near the center comes out clean). Cool, then chill."],
      tip: "Soft, smooth and easy to get down on rough days."
    },
    {
      id: "ff-stirred-custard", title: "Silky Stirred Custard", emoji: "🥛", hue: 48,
      moods: ["sweet", "creamy", "light"], effort: "easy", time: "15 min + chilling", servings: 3,
      groups: ["dairy", "eggs", "sugary"],
      ingredients: ["2 cups milk", "3 egg yolks", "1/4 cup sugar", "pinch of salt", "1/2 tsp vanilla"],
      steps: ["Heat the milk until steaming.", "Whisk the yolks, sugar and salt, then slowly whisk in the hot milk.", "Return to the pot over low heat, stirring constantly, until it thickens enough to coat a spoon (170°F) — about 5–7 minutes. Don't let it boil.", "Strain into a bowl, stir in the vanilla and chill. Sip it or spoon it over cake or fruit."],
      tip: "If it starts to look curdled, whisk hard off the heat — it smooths right out."
    },
    {
      id: "ff-caramel-custard", title: "Caramel Custard", emoji: "🍮", hue: 30,
      moods: ["sweet", "creamy"], effort: "project", time: "1 hr 15 min + chilling", servings: 6,
      groups: ["dairy", "eggs", "sugary"],
      ingredients: ["1/2 cup sugar (for the caramel)", "3 cups milk", "4 eggs", "1/4 cup sugar", "1/4 tsp salt", "1 tsp vanilla"],
      steps: ["Heat the oven to 325°F.", "Melt 1/2 cup sugar in a dry skillet over medium heat, swirling, until golden. Quickly pour into a baking dish or 6 ramekins and tilt to coat the bottoms.", "Warm the milk. Whisk the eggs, 1/4 cup sugar, salt and vanilla, then slowly whisk in the milk.", "Pour over the caramel. Set in a larger pan with hot water halfway up the sides.", "Bake 40–50 minutes until just set. Chill several hours, then run a knife around the edge and flip onto a plate."],
      tip: "The caramel turns into its own sauce as it chills."
    },
    {
      id: "ff-rice-pudding", title: "Slow-Baked Lemon Rice Pudding", emoji: "🍚", hue: 46,
      moods: ["sweet", "creamy", "comfort", "warm"], effort: "easy", time: "2 hr 30 min (mostly oven)", servings: 6,
      groups: ["dairy", "white-starch", "sugary"],
      ingredients: ["4 cups whole milk", "1/3 cup short-grain white rice", "1/3 cup sugar", "1/2 tsp salt", "grated zest of 1/2 lemon"],
      steps: ["Heat the oven to 300°F and butter a baking dish.", "Stir everything together in the dish.", "Bake about 2 1/2 hours, stirring three times in the first hour so the rice doesn't settle.", "It's done when the rice is very soft and the milk is thick and creamy with a golden skin. Serve warm or cold."],
      tip: "Only five ingredients — the long, slow bake does all the work."
    },
    {
      id: "ff-tapioca", title: "Old-Fashioned Tapioca Pudding", emoji: "🥣", hue: 50,
      moods: ["sweet", "creamy", "comfort"], effort: "easy", time: "30 min + chilling", servings: 4,
      groups: ["dairy", "eggs", "sugary"],
      ingredients: ["1/3 cup small pearl tapioca", "2 1/2 cups milk", "1/3 cup sugar", "1/4 tsp salt", "2 eggs", "1 tsp vanilla"],
      steps: ["Soak the tapioca in the milk 30 minutes (or use quick-cooking tapioca and skip this).", "Add the sugar and salt and bring to a gentle simmer, stirring, until the pearls turn clear — 10–15 minutes.", "Whisk the eggs in a bowl, then slowly whisk in a cup of the hot tapioca.", "Pour it all back into the pot and cook on low, stirring, 2–3 minutes until thick (160°F). Stir in the vanilla.", "Serve warm or chill until set."],
      tip: "Great topped with canned peaches."
    },
    {
      id: "ff-peach-tapioca", title: "Peach Tapioca", emoji: "🍑", hue: 28,
      moods: ["sweet", "light", "comfort"], effort: "easy", time: "30 min + chilling", servings: 4,
      groups: ["fruit", "sugary"],
      ingredients: ["1 (15 oz) can sliced peaches, drained (save the syrup)", "1/3 cup quick-cooking tapioca", "1/3 cup sugar", "pinch of salt", "water as needed", "1 tsp lemon juice"],
      steps: ["Add water to the peach syrup to make 2 1/2 cups.", "Stir in the tapioca, sugar and salt and let sit 5 minutes.", "Bring to a full boil, stirring, then cook 2 minutes until thick and glossy.", "Stir in the lemon juice and chopped peaches.", "Spoon into cups and chill until set."],
      tip: "Dairy-free and gentle — all soft, canned fruit."
    },
    {
      id: "ff-bread-pudding", title: "Vanilla Bread Pudding", emoji: "🍞", hue: 36,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "1 hr 15 min", servings: 6,
      groups: ["gluten", "dairy", "eggs", "sugary"],
      ingredients: ["4 cups day-old white bread cubes, crusts removed", "4 cups milk, warmed", "1/3 cup sugar", "1/4 cup butter, melted", "2 eggs", "1/2 tsp salt", "1 tsp vanilla"],
      steps: ["Soak the bread in the warm milk until cool, about 20 minutes.", "Heat the oven to 325°F and butter a baking dish.", "Whisk in the sugar, melted butter, eggs, salt and vanilla.", "Pour into the dish and bake about 1 hour, until set and lightly golden.", "Serve warm, plain or with a little stirred custard on top."],
      tip: "Trimming the crusts keeps it soft all the way through."
    },
    {
      id: "ff-chocolate-bread-pudding", title: "Chocolate Bread Pudding", emoji: "🍫", hue: 20,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "1 hr 30 min", servings: 6,
      groups: ["gluten", "dairy", "eggs", "sugary"],
      ingredients: ["4 cups day-old white bread cubes, crusts removed", "4 cups milk, warmed", "2 oz unsweetened chocolate", "2/3 cup sugar", "2 eggs", "1/4 tsp salt", "1 tsp vanilla"],
      steps: ["Soak the bread in the warm milk 30 minutes.", "Heat the oven to 350°F and butter a baking dish.", "Melt the chocolate gently; stir in half the sugar and a little of the milk from the bread until smooth.", "Mix the chocolate into the bread with the rest of the sugar, the salt, vanilla and beaten eggs.", "Bake about 1 hour, until set."],
      tip: "Chocolate is a small-amounts food for some — a small square goes a long way."
    },
    {
      id: "ff-baked-apples", title: "Cinnamon Baked Apples", emoji: "🍎", hue: 6,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "50 min", servings: 4,
      groups: ["fruit", "sugary"],
      ingredients: ["4 apples, peeled and cored", "1/4 cup sugar", "1/4 tsp cinnamon", "squeeze of lemon", "1/2 cup boiling water"],
      steps: ["Heat the oven to 400°F.", "Set the peeled, cored apples in a baking dish and fill the centers with the sugar and cinnamon.", "Squeeze a little lemon over each and pour the boiling water into the dish.", "Bake 35–45 minutes, spooning the syrup over every 10 minutes, until very soft.", "Serve warm with the syrup (and a little cream if dairy's okay)."],
      tip: "Peeling first (the original's own suggestion) makes them extra gentle."
    },
    {
      id: "ff-creamed-chicken-toast", title: "Creamed Chicken on Toast", emoji: "🍗", hue: 38,
      moods: ["creamy", "comfort", "warm", "salty"], effort: "quick", time: "15 min", servings: 2,
      groups: ["poultry", "dairy", "gluten"],
      ingredients: ["1 1/2 cups cooked chicken breast, diced", "2 tbsp butter", "2 tbsp flour", "1 cup milk", "1/8 tsp celery salt", "salt to taste", "2 slices white bread, toasted"],
      steps: ["Melt the butter, stir in the flour and cook 1 minute.", "Slowly whisk in the milk and simmer until thick and smooth.", "Add the chicken and celery salt and heat through. Taste for salt.", "Spoon over hot buttered toast."],
      tip: "A great way to use leftover roast chicken."
    },
    {
      id: "ff-chicken-fricassee", title: "Chicken Fricassee with Cream Gravy", emoji: "🍗", hue: 34,
      moods: ["warm", "comfort", "creamy", "salty"], effort: "project", time: "1 hr 15 min", servings: 4,
      groups: ["poultry", "dairy", "gluten"],
      ingredients: ["2 lbs boneless skinless chicken breasts", "4 cups water", "1 tsp salt", "3 tbsp butter", "1/4 cup flour, plus more for dusting", "1/2 cup cream or milk", "pepper to taste", "toast, rice or mashed potatoes for serving"],
      steps: ["Simmer the chicken in the salted water, covered, until tender, about 25 minutes. Save the broth.", "Pat the chicken dry, dust lightly with flour, and brown gently in 1 tbsp butter.", "Gravy: melt 2 tbsp butter, stir in 1/4 cup flour, then whisk in 1 1/2 cups of the saved broth. Simmer until thick.", "Stir in the cream and season with salt and pepper.", "Slice the chicken and pour the gravy over. Serve on toast, rice or mashed potatoes."],
      tip: "The original used a whole stewing hen; lean breast meat keeps it gentle."
    },
    {
      id: "ff-fish-chowder", title: "Old New England Fish Chowder", emoji: "🐟", hue: 42,
      moods: ["warm", "creamy", "comfort", "salty"], effort: "easy", time: "45 min", servings: 6,
      groups: ["fish", "white-starch", "dairy", "gluten"],
      ingredients: ["1 1/2 lbs cod or haddock, cut in 2-inch pieces", "4 cups potatoes, peeled and cubed", "1 small onion, finely chopped (optional)", "2 strips bacon (optional — the original used salt pork)", "2 cups water", "4 cups milk, warmed", "3 tbsp butter", "1 1/2 tsp salt", "pinch of pepper", "8 saltine crackers"],
      steps: ["If using bacon, cook it in the pot, then remove it (keep a spoonful of fat). Soften the onion in it for 5 minutes.", "Add the potatoes and water; simmer 10 minutes until nearly tender.", "Lay the fish on top, cover and simmer gently 8–10 minutes until it flakes.", "Stir in the warm milk, butter, salt and pepper and heat without boiling.", "Crumble crackers on top to serve."],
      tip: "This is a fish chowder — no clams or shellfish."
    },
    {
      id: "ff-glazed-sweet-potatoes", title: "Glazed Sweet Potatoes", emoji: "🍠", hue: 22,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "35 min", servings: 4,
      groups: ["white-starch", "sugary", "dairy"],
      ingredients: ["4 medium sweet potatoes, peeled", "1/2 cup sugar (white or brown)", "4 tbsp water", "1 tbsp butter", "pinch of salt"],
      steps: ["Heat the oven to 400°F.", "Boil the peeled sweet potatoes 10 minutes. Drain, halve lengthwise and lay in a buttered pan.", "Boil the sugar and water 3 minutes, then stir in the butter and salt.", "Brush the potatoes with the syrup and bake 15–20 minutes, basting twice, until glossy and tender."],
      tip: ""
    },
    {
      id: "ff-chicken-pie", title: "Old-Fashioned Chicken Pie", emoji: "🥧", hue: 38,
      moods: ["warm", "comfort", "salty"], effort: "project", time: "1 hr 30 min", servings: 6,
      groups: ["poultry", "gluten", "dairy"],
      ingredients: ["2 1/2 lbs boneless skinless chicken breasts", "6 cups water", "1 bay leaf", "1/2 small onion", "1 tsp salt", "1/8 tsp pepper", "1/3 cup flour mixed with 1/2 cup cold water", "1 refrigerated pie crust"],
      steps: ["Simmer the chicken with the water, bay leaf, onion, salt and pepper until tender, about 30 minutes.", "Lift out the chicken and cut into bite-size pieces. Strain the broth and boil it down to 4 cups.", "Whisk in the flour-water mix and simmer until it's a smooth gravy.", "Heat the oven to 400°F. Put the chicken in a baking dish, pour the gravy over, and let it cool a bit.", "Top with the crust, cut a few slits, and bake 30–35 minutes until golden."],
      tip: "No peas or carrots in the original — just chicken and gravy. Add soft cooked carrots if you like."
    },
    {
      id: "ff-gingerbread", title: "Hot Water Gingerbread", emoji: "🍰", hue: 26,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "40 min", servings: 9,
      groups: ["gluten", "sugary", "dairy"],
      ingredients: ["1 cup molasses", "1/2 cup boiling water", "2 1/4 cups flour", "1 tsp baking soda", "1 1/2 tsp ground ginger", "1/2 tsp salt", "3 tbsp butter, melted"],
      steps: ["Heat the oven to 350°F and butter an 8×8 pan.", "Stir the boiling water into the molasses.", "Whisk the flour, baking soda, ginger and salt, then stir into the molasses.", "Add the melted butter and beat until smooth.", "Bake about 25 minutes, until a toothpick comes out clean."],
      tip: "No eggs needed. Ginger is often easy on the stomach."
    },
    {
      id: "ff-cottage-pudding", title: "Cottage Pudding with Vanilla Sauce", emoji: "🍰", hue: 44,
      moods: ["sweet", "warm", "comfort"], effort: "easy", time: "50 min", servings: 8,
      groups: ["gluten", "dairy", "eggs", "sugary"],
      ingredients: ["1/4 cup butter, softened", "1/2 cup sugar", "1 egg", "1 cup milk", "2 cups flour", "3 tsp baking powder", "1/2 tsp salt", "Sauce: 1/2 cup sugar", "Sauce: 1 tbsp cornstarch", "Sauce: 1 cup boiling water", "Sauce: 2 tbsp butter", "Sauce: 1 tsp vanilla"],
      steps: ["Heat the oven to 350°F and butter an 8×8 pan.", "Beat the butter and sugar, then the egg.", "Whisk the flour, baking powder and salt; add to the butter mixture alternately with the milk.", "Spread in the pan and bake about 35 minutes.", "Sauce: whisk the sugar and cornstarch, add the boiling water and simmer 5 minutes until clear. Stir in the butter and vanilla. Pour warm over squares of cake."],
      tip: "A simple, soft snack cake — the warm sauce makes it."
    },
    {
      id: "ff-lemon-gelatin", title: "Homemade Lemon Gelatin", emoji: "🍋", hue: 52,
      moods: ["sweet", "light", "fresh"], effort: "easy", time: "15 min + chilling", servings: 6,
      groups: ["sugary"],
      ingredients: ["2 1/2 tbsp unflavored gelatin (about 3 packets)", "1/2 cup cold water", "2 1/2 cups boiling water", "1 cup sugar", "1/2 cup lemon juice"],
      steps: ["Sprinkle the gelatin over the cold water and let it soften 5 minutes.", "Pour in the boiling water and stir until completely dissolved.", "Stir in the sugar and lemon juice.", "Pour into a dish or cups and chill until set, about 4 hours."],
      tip: "Cool, light and no dairy — nice when nothing else sounds good."
    },
    {
      id: "ff-orange-gelatin", title: "Homemade Orange Gelatin", emoji: "🍊", hue: 30,
      moods: ["sweet", "light", "fresh"], effort: "easy", time: "15 min + chilling", servings: 6,
      groups: ["sugary", "fruit"],
      ingredients: ["2 1/2 tbsp unflavored gelatin", "1/2 cup cold water", "1 1/2 cups boiling water", "3/4 cup sugar", "1 1/2 cups orange juice (no pulp)", "3 tbsp lemon juice"],
      steps: ["Soften the gelatin in the cold water 5 minutes.", "Add the boiling water and stir until dissolved.", "Stir in the sugar, orange juice and lemon juice.", "Chill until set."],
      tip: "Use pulp-free juice for the smoothest result."
    },
    {
      id: "ff-spanish-cream", title: "Spanish Cream (Vanilla Gelatin Custard)", emoji: "🍮", hue: 46,
      moods: ["sweet", "creamy", "light"], effort: "easy", time: "20 min + chilling", servings: 6,
      groups: ["dairy", "eggs", "sugary"],
      ingredients: ["1 1/4 tbsp unflavored gelatin", "3 cups milk", "3 egg yolks", "1/2 cup sugar", "1/4 tsp salt", "1 tsp vanilla", "1/2 cup cream, whipped (optional)"],
      steps: ["Sprinkle the gelatin over the milk in a pot and let it soften 5 minutes, then heat until steaming and dissolved.", "Whisk the yolks, sugar and salt; slowly whisk in the hot milk.", "Return to low heat and stir until slightly thickened (170°F). Don't boil.", "Cool 15 minutes, stir in the vanilla, and fold in the whipped cream if using.", "Pour into cups and chill until set."],
      tip: "The original folded in raw egg whites; whipped cream gives the same lightness without raw egg."
    },
    {
      id: "ff-bread-omelet", title: "Puffy Bread Omelet", emoji: "🍳", hue: 48,
      moods: ["warm", "comfort", "salty"], effort: "quick", time: "15 min", servings: 2,
      groups: ["eggs", "dairy", "gluten"],
      ingredients: ["4 eggs, separated", "1/2 cup milk", "1/2 cup soft white bread crumbs", "3/4 tsp salt", "pinch of pepper", "1 tbsp butter"],
      steps: ["Soak the bread crumbs in the milk 10 minutes.", "Beat the yolks into the bread mixture with the salt and pepper.", "Beat the whites until stiff and gently fold them in.", "Melt the butter in an ovenproof skillet over medium-low, pour in the mixture and cook 3–4 minutes until the bottom is golden.", "Finish under the broiler or in a 350°F oven 5 minutes until puffed and set all the way through. Fold and serve."],
      tip: "Soft and fluffy — more filling than a plain omelet."
    },
    {
      id: "ff-broiled-cod", title: "Butter-Broiled Cod", emoji: "🐟", hue: 15,
      moods: ["warm", "light", "salty"], effort: "quick", time: "15 min", servings: 2,
      groups: ["fish", "dairy"],
      ingredients: ["2 cod or haddock fillets", "2 tbsp butter, melted", "1/2 tsp salt", "pinch of pepper", "lemon wedge"],
      steps: ["Heat the broiler and line a pan with foil.", "Brush the fish with butter and season with salt and pepper.", "Broil 6–8 inches from the heat 6–10 minutes, until it flakes easily.", "Spoon any pan butter over the top and serve with lemon."],
      tip: "Simple and light — pairs well with mashed potatoes and soft carrots."
    },
    {
      id: "ff-cupcakes", title: "Old-Fashioned Vanilla Cup Cakes", emoji: "🧁", hue: 40,
      moods: ["sweet", "comfort"], effort: "easy", time: "35 min", servings: 18,
      groups: ["gluten", "dairy", "eggs", "sugary"],
      ingredients: ["2/3 cup butter, softened", "2 cups sugar", "4 eggs", "1 cup milk", "3 1/4 cups flour", "4 tsp baking powder", "1/4 tsp mace or nutmeg", "1 tsp vanilla"],
      steps: ["Heat the oven to 350°F and line muffin tins.", "Beat the butter and sugar, then beat in the eggs.", "Whisk the flour, baking powder and mace; add to the butter mixture alternately with the milk and vanilla.", "Fill the cups 2/3 full and bake 18–22 minutes, until a toothpick comes out clean.", "Frost if you like, or eat them plain."],
      tip: "Freeze extras for quick small snacks."
    }
  ];
  const have = new Set(window.BUILTIN_RECIPES.map(r => r.id));
  classics.forEach(r => { if (!have.has(r.id)) window.BUILTIN_RECIPES.push({ ...r, credit: CREDIT, source: SRC }); });
})();
