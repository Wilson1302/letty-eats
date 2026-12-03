/*
  COMFORT FAVORITES — made gentle:
  veggies peeled and cooked soft, lean meats, no deep frying, no nuts, no raw produce.
  Snacks are marked effort "quick" for lots-of-small-meals days.
*/
window.BUILTIN_RECIPES.push(
  /* ---------- Comfort dishes ---------- */
  {
    id: "green-bean-casserole", title: "From-Scratch Green Bean Casserole", emoji: "🫛", hue: 85,
    moods: ["comfort", "creamy", "warm", "salty"], effort: "easy", time: "45 min", servings: 6,
    groups: ["cooked-veg", "dairy", "gluten"],
    ingredients: ["1 1/2 lbs green beans, trimmed and cut into 1-inch pieces", "3 tbsp butter", "3 tbsp flour", "1 cup chicken broth", "1 cup milk", "1/2 tsp garlic powder", "1/2 tsp salt", "1/4 tsp pepper", "1/2 cup panko bread crumbs", "1/4 cup grated Parmesan", "1 tbsp melted butter (for the topping)"],
    steps: [
      "Heat the oven to 375°F. Boil the green beans 8–10 minutes until very tender, then drain.",
      "Melt the butter in a saucepan, whisk in the flour, and cook 1 minute.",
      "Slowly whisk in the broth, then the milk. Simmer, stirring, until thick and creamy. Season with garlic powder, salt and pepper.",
      "Fold the beans into the sauce and spread in a baking dish.",
      "Mix the panko, Parmesan and melted butter and sprinkle over the top.",
      "Bake 20 minutes until bubbly and golden."
    ],
    tip: "The toasty Parmesan crumbs stand in for the canned fried onions — same crunch, not fried.",
  },
  {
    id: "sweet-potato-marshmallow", title: "Sweet Potato & Marshmallow Casserole", emoji: "🍠", hue: 25,
    moods: ["sweet", "comfort", "warm", "creamy"], effort: "easy", time: "1 hr", servings: 8,
    groups: ["white-starch", "sugary", "dairy", "eggs"],
    ingredients: ["3 lbs sweet potatoes (yams)", "4 tbsp butter, melted", "1/3 cup brown sugar", "1/4 cup milk", "1 egg", "1 tsp vanilla", "1/2 tsp cinnamon", "1/2 tsp salt", "2 cups mini marshmallows"],
    steps: [
      "Heat the oven to 350°F. Peel the sweet potatoes, cut into chunks, and boil 15–20 minutes until very soft. Drain.",
      "Mash with the butter, brown sugar, milk, egg, vanilla, cinnamon and salt until smooth.",
      "Spread in a greased baking dish and bake 20 minutes.",
      "Cover the top with marshmallows and bake 8–10 more minutes, until puffed and golden."
    ],
    tip: "Make the mash a day ahead, then add marshmallows right before baking."
  },
  {
    id: "lemon-herb-roast-chicken", title: "Lemon Herb Roast Chicken", emoji: "🍗", hue: 38,
    moods: ["warm", "comfort", "salty"], effort: "easy", time: "1 hr 30 min (mostly oven)", servings: 6,
    groups: ["poultry", "cooked-veg"],
    ingredients: ["1 whole chicken (4–5 lbs)", "2 tbsp butter, softened", "1 lemon, halved", "4 cloves garlic, smashed", "1 tsp dried thyme", "1 tsp dried rosemary", "1 tsp paprika", "1 1/2 tsp salt", "1/2 tsp pepper", "4 carrots, peeled and cut in big chunks"],
    steps: [
      "Heat the oven to 425°F. Pat the chicken very dry.",
      "Mix the butter, thyme, rosemary, paprika, salt and pepper, and rub it all over the chicken.",
      "Tuck the lemon halves and garlic inside. Set the chicken on the carrots in a roasting pan.",
      "Roast about 1 hour 15 minutes, until the thickest part of the thigh reads 165°F.",
      "Rest 10 minutes before carving. Spoon the pan juices over the meat and carrots."
    ],
    tip: "The breast meat with the skin pulled off is the leanest part — save the thighs for someone else."
  },
  {
    id: "gnocchi-sheet-pan", title: "Gnocchi & Sheet Pan Veggies", emoji: "🥔", hue: 48,
    moods: ["warm", "comfort", "salty"], effort: "easy", time: "30 min", servings: 3,
    groups: ["white-starch", "gluten", "cooked-veg", "dairy"],
    ingredients: ["1 (16 oz) package shelf-stable potato gnocchi", "2 zucchini, peeled and cut into half moons", "3 carrots, peeled and sliced thin", "3 tbsp olive oil", "1 tsp garlic powder", "1 tsp Italian seasoning", "1/2 tsp salt", "1/4 cup grated Parmesan"],
    steps: [
      "Heat the oven to 425°F.",
      "Toss the gnocchi (straight from the package), zucchini and carrots with the oil, garlic powder, Italian seasoning and salt on a big sheet pan.",
      "Spread out in one layer and roast 20–25 minutes, flipping halfway, until the gnocchi are golden and the carrots are fork-tender.",
      "Shower with Parmesan and eat it right off the pan."
    ],
    tip: "One pan, no boiling. Thin-sliced carrots get soft in time with everything else."
  },
  {
    id: "chicken-noodle-soup", title: "Classic Chicken Noodle Soup", emoji: "🍜", hue: 45,
    moods: ["warm", "comfort", "salty", "light"], effort: "easy", time: "40 min", servings: 6,
    groups: ["poultry", "gluten", "eggs", "cooked-veg"],
    ingredients: ["2 boneless skinless chicken breasts", "8 cups chicken broth", "3 carrots, peeled and sliced thin", "2 stalks celery, peeled and sliced thin", "1 tsp dried thyme", "1 bay leaf", "1/2 tsp salt", "4 oz wide egg noodles"],
    steps: [
      "Bring the broth to a simmer with the carrots, celery, thyme and bay leaf.",
      "Add the whole chicken breasts and simmer 15–18 minutes until cooked through. Pull them out and shred.",
      "Add the noodles and cook 6–8 minutes, until soft.",
      "Stir the chicken back in, remove the bay leaf, and taste for salt."
    ],
    tip: "Peeling the celery with a veggie peeler takes the stringy part off. Soft and gentle."
  },
  {
    id: "chicken-rice-soup-2", title: "Cozy Chicken & Rice Soup", emoji: "🍲", hue: 32,
    moods: ["warm", "comfort", "light"], effort: "easy", time: "40 min", servings: 6,
    groups: ["poultry", "white-starch", "cooked-veg"],
    ingredients: ["2 boneless skinless chicken breasts", "8 cups chicken broth", "3/4 cup long-grain white rice", "3 carrots, peeled and sliced thin", "1 tbsp butter", "1 tsp dried thyme", "1/2 tsp garlic powder", "1/2 tsp salt"],
    steps: [
      "Melt the butter in a pot and soften the carrots for 3 minutes.",
      "Add the broth, thyme, garlic powder, salt and whole chicken breasts. Simmer 15 minutes.",
      "Pull out the chicken and shred it.",
      "Add the rice and simmer 15–18 minutes until soft.",
      "Stir the chicken back in."
    ],
    tip: "Plain white rice only — not a wild rice blend."
  },
  {
    id: "honey-glazed-ham", title: "Honey Glazed Ham Steaks", emoji: "🍖", hue: 12,
    moods: ["salty", "sweet", "warm"], effort: "quick", time: "15 min", servings: 3,
    groups: ["red-meat", "sugary"],
    ingredients: ["1 1/2 lbs fully cooked ham steak, trimmed of fat", "2 tbsp honey", "1 tbsp brown sugar", "1 tbsp butter", "1 tsp Dijon mustard"],
    steps: [
      "Stir the honey, brown sugar and Dijon together.",
      "Melt the butter in a large skillet over medium heat. Sear the ham 3 minutes per side.",
      "Brush with the glaze and cook 1 more minute per side until sticky.",
      "Cut into pieces and spoon any pan glaze over the top."
    ],
    tip: "Great with mashed potatoes and honey butter carrots."
  },
  {
    id: "baked-salmon", title: "Lemon Butter Baked Salmon", emoji: "🐟", hue: 15,
    moods: ["warm", "light", "salty"], effort: "quick", time: "20 min", servings: 2,
    groups: ["fish", "dairy"],
    ingredients: ["2 salmon fillets, skin removed", "2 tbsp butter, melted", "1 tbsp lemon juice", "1/2 tsp garlic powder", "1/2 tsp dried dill", "1/4 tsp salt"],
    steps: [
      "Heat the oven to 400°F and line a pan with foil.",
      "Mix the melted butter, lemon juice, garlic powder, dill and salt.",
      "Lay the salmon on the pan and spoon the butter over it.",
      "Bake 12–15 minutes, until it flakes easily."
    ],
    tip: ""
  },
  {
    id: "creamy-chicken-noodles", title: "Creamy Chicken Noodle Pasta", emoji: "🍝", hue: 40,
    moods: ["creamy", "comfort", "warm"], effort: "easy", time: "30 min", servings: 4,
    groups: ["poultry", "gluten", "eggs", "dairy", "cooked-veg"],
    ingredients: ["8 oz wide egg noodles", "2 boneless skinless chicken breasts, cut in bite-size pieces", "2 tbsp butter", "2 carrots, peeled and grated", "2 tbsp flour", "2 cups chicken broth", "1/2 cup milk", "1/4 cup grated Parmesan", "1 tsp dried thyme", "1/2 tsp garlic powder", "salt"],
    steps: [
      "Cook the noodles and drain.",
      "Melt the butter in a big skillet and cook the chicken until golden and cooked through.",
      "Add the grated carrot for 2 minutes, then sprinkle in the flour and stir.",
      "Pour in the broth and milk and simmer until thickened, 3–4 minutes. Add the thyme, garlic powder and Parmesan.",
      "Toss in the noodles and season with salt."
    ],
    tip: "Like chicken noodle soup's cozier, creamier cousin. Only a little cheese."
  },
  {
    id: "turkey-meatloaf", title: "Lean Turkey Meatloaf", emoji: "🍞", hue: 18,
    moods: ["comfort", "warm", "salty", "sweet"], effort: "easy", time: "1 hr 10 min", servings: 6,
    groups: ["poultry", "eggs", "gluten", "dairy", "sugary"],
    ingredients: ["2 lbs 93% lean ground turkey (or 93% lean beef)", "2 eggs", "3/4 cup plain bread crumbs", "1/2 cup milk", "2 tbsp Worcestershire sauce", "1 tsp garlic powder", "1 tsp onion powder", "1 tsp salt", "1/2 tsp pepper", "Glaze: 1/2 cup ketchup", "Glaze: 2 tbsp brown sugar", "Glaze: 1 tsp apple cider vinegar"],
    steps: [
      "Heat the oven to 375°F.",
      "Soak the bread crumbs in the milk for 5 minutes.",
      "Mix in the turkey, eggs, Worcestershire, garlic powder, onion powder, salt and pepper — just until combined.",
      "Shape into a loaf on a lined baking sheet.",
      "Stir the glaze together and brush half on top.",
      "Bake 50 minutes, brush on the rest, and bake 10 more, until it reaches 165°F. Rest 10 minutes before slicing."
    ],
    tip: "93% lean keeps it from being greasy. Leftover slices make great small meals."
  },
  {
    id: "spice-rub-chicken-plate", title: "Spice-Rubbed Chicken Plate", emoji: "🌶️", hue: 20,
    moods: ["warm", "salty", "comfort"], effort: "easy", time: "30 min", servings: 2,
    groups: ["poultry", "cooked-veg", "white-starch"],
    ingredients: ["2 boneless skinless chicken breasts", "1 tbsp olive oil", "Spice blend — pick one: smoky (1 tsp paprika, 1/2 tsp garlic powder, 1/2 tsp onion powder)", "or Italian (1 tsp Italian seasoning, 1/2 tsp garlic powder, Parmesan)", "or lemon pepper (1 tsp lemon pepper, 1/2 tsp garlic powder)", "or honey garlic (1 tbsp honey, 1 tsp soy sauce, 1/2 tsp garlic powder)", "1/2 tsp salt", "2 zucchini or 3 carrots, peeled and sliced", "1 cup cooked white rice or pasta"],
    steps: [
      "Pound the chicken to an even thickness so it cooks evenly and stays juicy.",
      "Rub with oil, salt and whichever spice blend sounds good today.",
      "Cook in a skillet over medium-high heat 5–6 minutes per side, until 165°F. Rest 5 minutes.",
      "Meanwhile, steam or sauté the veggies until soft.",
      "Slice the chicken and plate it with the veggies and rice or pasta."
    ],
    tip: "The go-to formula: chicken breast + a spice blend + soft veggies + rice or pasta. Rotate blends so it never gets boring."
  },
  {
    id: "baked-orange-chicken", title: "Baked Orange Chicken", emoji: "🍊", hue: 28,
    moods: ["sweet", "salty", "warm", "comfort"], effort: "easy", time: "40 min", servings: 4,
    groups: ["poultry", "eggs", "sugary", "gluten", "white-starch"],
    ingredients: ["1 1/2 lbs boneless skinless chicken breast, cut in 1-inch pieces", "2 eggs, beaten", "1/2 cup cornstarch", "1/2 tsp salt", "Sauce: 3/4 cup orange juice", "Sauce: 1/4 cup honey", "Sauce: 2 tbsp soy sauce", "Sauce: 1 tbsp rice vinegar", "Sauce: 1 tsp grated ginger", "Sauce: 1 clove garlic, grated", "Sauce: 1 tbsp cornstarch mixed with 2 tbsp water", "cooked white rice, for serving"],
    steps: [
      "Heat the oven to 425°F and line a sheet pan with parchment, sprayed with oil.",
      "Toss the chicken in the cornstarch and salt, dip in the egg, then lay it on the pan.",
      "Bake 18–20 minutes, flipping halfway, until golden and cooked through. (An air fryer works too: 400°F for 10–12 minutes.)",
      "Simmer the orange juice, honey, soy sauce, vinegar, ginger and garlic for 3 minutes. Stir in the cornstarch slurry until glossy and thick.",
      "Toss the chicken in the sauce and serve over rice."
    ],
    tip: "Takeout flavor, baked instead of deep-fried."
  },

  /* ---------- Sides ---------- */
  {
    id: "candied-carrots", title: "Brown Sugar Candied Carrots", emoji: "🥕", hue: 24,
    moods: ["sweet", "warm", "comfort"], effort: "quick", time: "20 min", servings: 4,
    groups: ["cooked-veg", "sugary", "dairy"],
    ingredients: ["1 lb carrots, peeled and sliced into coins", "2 tbsp butter", "2 tbsp brown sugar", "pinch of salt"],
    steps: ["Simmer the carrots in salted water 10–12 minutes until very tender. Drain.", "Back in the pot, add the butter, brown sugar and salt.", "Stir over medium heat 2–3 minutes until the carrots are glossy and coated."],
    tip: ""
  },
  {
    id: "honey-butter-carrots", title: "Roasted Honey Butter Carrots", emoji: "🥕", hue: 30,
    moods: ["sweet", "warm"], effort: "easy", time: "35 min", servings: 4,
    groups: ["cooked-veg", "sugary", "dairy"],
    ingredients: ["1 1/2 lbs carrots, peeled and cut into sticks", "2 tbsp butter, melted", "1 tbsp honey", "1/2 tsp salt", "1/2 tsp dried thyme"],
    steps: ["Heat the oven to 400°F.", "Toss the carrots with the butter, honey, salt and thyme.", "Roast 25–30 minutes, stirring once, until very tender and caramelized at the edges."],
    tip: "Want them even softer? Steam them 8 minutes, then toss with the honey butter instead."
  },
  {
    id: "mashed-potatoes", title: "Creamy Mashed Potatoes", emoji: "🥔", hue: 44,
    moods: ["creamy", "comfort", "warm", "salty"], effort: "easy", time: "30 min", servings: 6,
    groups: ["white-starch", "dairy"],
    ingredients: ["3 lbs Yukon gold potatoes, peeled and cut into chunks", "4 tbsp butter", "3/4 cup warm milk", "1 tsp salt", "1/2 tsp garlic powder"],
    steps: ["Cover the potatoes with cold salted water, bring to a boil, and simmer 15–18 minutes until falling-apart soft.", "Drain well and let them steam dry 1 minute.", "Mash with the butter, then stir in the warm milk, salt and garlic powder until creamy."],
    tip: "Freeze in muffin tins for grab-and-go small portions."
  },
  {
    id: "baked-potato", title: "Fluffy Baked Potato", emoji: "🥔", hue: 34,
    moods: ["comfort", "warm", "salty"], effort: "easy", time: "1 hr (mostly oven)", servings: 1,
    groups: ["white-starch", "dairy"],
    ingredients: ["1 russet potato", "1 tsp olive oil", "pinch of salt", "1 tbsp butter", "optional: a spoonful of sour cream or a little shredded cheese"],
    steps: ["Heat the oven to 425°F. Scrub the potato, poke it a few times with a fork, and rub with oil and salt.", "Bake 50–60 minutes until a fork slides in easily.", "Split it open, fluff the inside with a fork, and add the butter (and toppings if wanted)."],
    tip: "Skip the skin on rough days — the fluffy inside is the gentle part. Microwave shortcut: 5–7 minutes, flipping once."
  },
  {
    id: "garlic-bread", title: "Buttery Garlic Bread", emoji: "🥖", hue: 40,
    moods: ["salty", "warm", "crunchy", "comfort"], effort: "quick", time: "12 min", servings: 4,
    groups: ["gluten", "dairy"],
    ingredients: ["1 loaf French or Italian bread, sliced in half lengthwise", "1/2 cup butter, softened", "3 cloves garlic, finely grated", "1 tbsp dried parsley", "2 tbsp grated Parmesan"],
    steps: ["Heat the oven to 400°F.", "Mix the butter, garlic, parsley and Parmesan.", "Spread over the cut sides of the bread.", "Bake 8–10 minutes until golden at the edges."],
    tip: "Wrap and freeze extra pieces — bake straight from frozen for 12 minutes."
  },
  {
    id: "roasted-zucchini", title: "Parmesan Roasted Zucchini", emoji: "🥒", hue: 90,
    moods: ["warm", "salty", "light"], effort: "quick", time: "20 min", servings: 3,
    groups: ["cooked-veg", "dairy"],
    ingredients: ["3 zucchini, peeled and cut into half moons", "1 tbsp olive oil", "1/2 tsp garlic powder", "1/4 tsp salt", "2 tbsp grated Parmesan"],
    steps: ["Heat the oven to 425°F.", "Toss the zucchini with oil, garlic powder and salt and spread on a sheet pan.", "Roast 12–15 minutes until soft and golden, then sprinkle with Parmesan."],
    tip: "Peeling the zucchini makes it extra gentle."
  },
  {
    id: "roasted-beets", title: "Honey Roasted Beets", emoji: "🟣", hue: 330,
    moods: ["sweet", "warm"], effort: "easy", time: "1 hr (mostly oven)", servings: 4,
    groups: ["cooked-veg", "sugary"],
    ingredients: ["4 medium beets", "1 tbsp olive oil", "1 tbsp honey", "pinch of salt"],
    steps: ["Heat the oven to 400°F. Wrap each beet in foil.", "Roast 45–60 minutes until a knife slides in easily.", "Cool a bit, then rub the skins off with a paper towel.", "Slice and toss with the oil, honey and salt."],
    tip: "Heads-up: beets can tint what comes out the other end pink/red — totally harmless, but good to know so it's not a scare."
  },
  {
    id: "roasted-brussels", title: "Crispy-Edge Roasted Brussels Sprouts", emoji: "🥬", hue: 100,
    moods: ["warm", "salty", "crunchy"], effort: "easy", time: "30 min", servings: 3,
    groups: ["cooked-veg"],
    ingredients: ["1 lb brussels sprouts, trimmed and halved", "2 tbsp olive oil", "1/2 tsp garlic powder", "1/2 tsp salt", "1 tsp honey (optional)"],
    steps: ["Heat the oven to 425°F.", "Toss the sprouts with oil, garlic powder and salt.", "Roast cut-side down 20–25 minutes until tender and browned.", "Drizzle with honey if wanted."],
    tip: "Not during flares."
  },

  /* ---------- Small meals & snacks (lots of small ones!) ---------- */
  {
    id: "banana-crepes", title: "Banana Maple Crepes", emoji: "🥞", hue: 42,
    moods: ["sweet", "warm", "comfort"], effort: "easy", time: "25 min", servings: 3,
    groups: ["gluten", "eggs", "dairy", "fruit", "sugary"],
    ingredients: ["1 cup flour", "2 eggs", "1 1/4 cups milk", "2 tbsp melted butter", "1 tbsp sugar", "pinch of salt", "2 ripe bananas, sliced", "maple syrup, for drizzling"],
    steps: ["Blend the flour, eggs, milk, melted butter, sugar and salt until smooth. Rest 10 minutes.", "Heat a buttered nonstick pan over medium. Pour in about 1/4 cup batter and swirl to coat the pan thinly.", "Cook 1 minute until the edges lift, flip, and cook 30 seconds more.", "Fill with banana slices, fold, and drizzle with maple syrup."],
    tip: "Extra crepes keep in the fridge 3 days, stacked with parchment. Also great filled with canned peaches and yogurt."
  },
  {
    id: "peaches-yogurt", title: "Peaches & Yogurt Cup", emoji: "🍑", hue: 30,
    moods: ["sweet", "creamy", "light"], effort: "quick", time: "2 min", servings: 1,
    groups: ["dairy", "fruit", "sugary"],
    ingredients: ["3/4 cup vanilla yogurt", "1/2 cup canned peaches, drained and chopped", "1 tsp honey", "pinch of cinnamon"],
    steps: ["Spoon the yogurt into a cup.", "Top with the peaches, a drizzle of honey and a pinch of cinnamon."],
    tip: "Canned fruit is soft and peeled, so it's easier than fresh."
  },
  {
    id: "banana-yogurt-smoothie", title: "Banana Vanilla Smoothie", emoji: "🍌", hue: 52,
    moods: ["sweet", "creamy", "light"], effort: "quick", time: "3 min", servings: 1,
    groups: ["fruit", "dairy"],
    ingredients: ["1 ripe banana", "1/2 cup vanilla yogurt", "1/2 cup milk", "1 tsp honey", "handful of ice"],
    steps: ["Blend everything until smooth.", "Sip slowly — it's a full small meal in a glass."],
    tip: "Freeze sliced ripe bananas so they're always ready."
  },
  {
    id: "salmon-crackers", title: "Salmon & Crackers Snack Plate", emoji: "🐟", hue: 12,
    moods: ["salty", "light", "crunchy"], effort: "quick", time: "5 min", servings: 1,
    groups: ["fish", "gluten"],
    ingredients: ["1 small can or pouch salmon (or a little smoked salmon)", "1 tbsp cream cheese or mayo (optional)", "squeeze of lemon", "pinch of dill", "a handful of crackers", "a few pickle chips"],
    steps: ["Flake the salmon and mix with the cream cheese or mayo, lemon and dill (or leave it plain).", "Pile onto crackers with a pickle chip on top."],
    tip: "Protein-packed and no cooking — a perfect small meal."
  },
  {
    id: "pickle-cracker-box", title: "Pickles & Crackers Snack Box", emoji: "🥒", hue: 80,
    moods: ["salty", "crunchy", "light"], effort: "quick", time: "3 min", servings: 1,
    groups: ["gluten", "red-meat", "dairy"],
    ingredients: ["a handful of crackers", "pickle spears or chips", "2–3 slices ham, rolled up", "a few cubes of cheese (small amount)"],
    steps: ["Pack everything in a little container or box.", "Keep a few made up in the fridge for grab-and-go snacking."],
    tip: "Lunch meat and cheese are small-amount foods — a couple slices is the right size here."
  },
  {
    id: "homemade-chex-mix", title: "Nut-Free Homemade Chex Mix", emoji: "🥨", hue: 36,
    moods: ["salty", "crunchy"], effort: "easy", time: "1 hr (mostly oven)", servings: 10,
    groups: ["gluten", "dairy"],
    ingredients: ["3 cups Rice Chex", "3 cups Corn Chex", "3 cups Wheat Chex", "2 cups mini pretzels", "2 cups bite-size cheese crackers or bagel chips", "6 tbsp butter, melted", "2 tbsp Worcestershire sauce", "1 1/2 tsp seasoned salt", "3/4 tsp garlic powder", "1/2 tsp onion powder"],
    steps: ["Heat the oven to 250°F.", "Mix the cereals, pretzels and crackers in a big roasting pan.", "Stir the melted butter, Worcestershire and seasonings together and pour over, stirring to coat.", "Bake 1 hour, stirring every 15 minutes.", "Spread on paper towels to cool. Store airtight."],
    tip: "Store-bought Chex Mix often has nuts mixed in — this version skips them completely."
  }
);
