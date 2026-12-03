/*
  RECIPE LIBRARY (part 1)
  Comfort-food picks, written up fresh with links back to the originals. Each person's
  food rules (set on their own phone) decide which of these they actually see.

  Each recipe:
    id        unique slug. Photo goes in images/<id>.jpg (or .webp); falls back to a color card
    moods     any of: warm, creamy, salty, crunchy, sweet, comfort, light, fresh
    effort    quick (≈5 min / barely cooking) | easy | project
    groups    food-group tags used by the Tracker (see FOOD_GROUPS in js/rules.js)
    source    link to the original recipe it was based on
*/
window.BUILTIN_RECIPES = [
  {
    id: "crockpot-chicken-parm-soup", title: "Crockpot Chicken Parmesan Soup", emoji: "🍅", hue: 14,
    moods: ["warm", "creamy", "comfort", "salty"], effort: "easy", time: "4 hr (mostly hands-off)", servings: 6,
    groups: ["poultry", "dairy", "gluten", "cooked-veg"],
    ingredients: ["3 boneless chicken breasts", "1 (28 oz) can crushed tomatoes", "1 (15 oz) can tomato sauce", "4 cups chicken broth", "1 tbsp minced garlic", "2 tsp Italian seasoning", "1 tsp salt", "1 tsp black pepper", "8 oz rotini pasta, uncooked", "1 cup heavy whipping cream", "1 cup grated Parmesan", "1 1/2 cups shredded mozzarella", "1/2 cup bread crumbs", "1 tbsp butter"],
    steps: [
      "Put the chicken, crushed tomatoes, tomato sauce, broth, garlic, Italian seasoning, salt and pepper in the slow cooker.",
      "Cook on low 6–7 hours or high 3–4 hours, until the chicken shreds easily.",
      "Pull out the chicken, shred it with two forks, and stir it back in.",
      "Stir in the cream and the uncooked rotini. Cover and cook on high 20–30 minutes, until the pasta is tender.",
      "Stir in the Parmesan and half the mozzarella until melty.",
      "While that finishes, toast the bread crumbs in the butter in a small pan until golden.",
      "Ladle into bowls and top with the rest of the mozzarella and the toasty crumbs."
    ],
    tip: "Makes plenty — leftovers reheat great with a splash of broth.",
    source: "https://pin.it/4HDhIA3ZS"
  },
  {
    id: "honey-pepper-chicken-mac", title: "Honey Pepper Chicken Mac & Cheese", emoji: "🍯", hue: 30,
    moods: ["comfort", "creamy", "sweet", "salty", "crunchy"], effort: "project", time: "45 min", servings: 6,
    groups: ["poultry", "red-meat", "dairy", "gluten", "fried", "sugary", "spicy"],
    ingredients: ["1 (25 oz) bag frozen breaded chicken strips", "1 (16 oz) box spiral pasta", "5 slices bacon, cooked and crumbled", "1 stick (1/2 cup) butter", "2 cloves garlic, minced", "2 cups heavy cream", "1 cup shredded mozzarella", "3/4 cup shredded Colby Jack", "1/2 cup grated Parmesan", "salt and pepper", "3/4 cup honey", "1/4 cup light brown sugar", "1/4 cup pineapple juice", "3 tbsp low-sodium soy sauce", "1 tbsp vinegar", "juice of 1 lemon", "1 tsp black pepper", "1/4 tsp cayenne pepper", "fresh basil, for the top"],
    steps: [
      "Bake the chicken strips as the bag says.",
      "Honey pepper sauce: simmer the honey, brown sugar, pineapple juice, soy sauce, vinegar, lemon juice, black pepper and cayenne in a small pot for 8–10 minutes, until it's thick and syrupy.",
      "Cook the pasta and drain it.",
      "Cheese sauce: melt the butter, cook the garlic for a minute, then pour in the cream and bring to a gentle simmer. Stir in the three cheeses until smooth. Season with salt and pepper.",
      "Toss the pasta and bacon in the cheese sauce.",
      "Toss the hot chicken strips in the honey pepper sauce.",
      "Pile mac & cheese in a bowl, lay the glazed chicken on top, and finish with basil."
    ],
    tip: "Skip the cayenne for a sweeter, milder glaze.",
    source: "https://pin.it/2jZGXJTzg"
  },
  {
    id: "chicken-pasta-salad", title: "Protein-Packed Chicken Pasta Salad", emoji: "🥗", hue: 95,
    moods: ["fresh", "light"], effort: "easy", time: "30 min + chilling", servings: 8,
    groups: ["poultry", "dairy", "gluten", "raw-veg"],
    ingredients: ["1 lb rotini pasta", "4 cups cooked chicken, cubed", "2 cups bell pepper, diced", "2 cups cherry tomatoes, halved", "2 cups corn", "2 cups cucumber, diced", "1 cup sliced black olives", "1 1/2 cups cottage cheese", "1/4 cup olive oil", "2 tbsp red wine vinegar", "1/2 tbsp Dijon mustard", "1/4 tsp each: dried basil, marjoram, parsley, onion powder, garlic powder, black pepper, salt", "1/8 tsp red pepper flakes"],
    steps: [
      "Cook the pasta, then rinse it under cold water so it cools down.",
      "Dressing: blend the cottage cheese, olive oil, vinegar, Dijon and all the seasonings until completely smooth and creamy.",
      "In a big bowl, combine the pasta, chicken, peppers, tomatoes, corn, cucumber and olives.",
      "Pour the dressing over and toss until everything's coated.",
      "Chill at least 30 minutes before eating."
    ],
    tip: "The blended cottage cheese makes it creamy without mayo — and sneaks in a lot of protein.",
    source: "https://pin.it/6hnPhwjD1"
  },
  {
    id: "chicken-fried-rice", title: "Better-Than-Takeout Chicken Fried Rice", emoji: "🍚", hue: 38,
    moods: ["salty", "warm", "comfort"], effort: "easy", time: "25 min", servings: 4,
    groups: ["poultry", "eggs", "white-starch", "cooked-veg", "gluten", "spicy"],
    ingredients: ["3 cups cooked jasmine rice (day-old is best)", "2 cups chicken breast, diced", "3 large eggs", "1 cup carrot, diced small", "1/2 cup yellow onion, diced", "1/2 cup bell pepper, diced", "2 cloves garlic, minced", "1 tsp ginger, grated", "2 green onions, sliced", "2 tbsp soy sauce", "1 tbsp oyster sauce", "1 tsp sesame oil", "1 tbsp olive oil", "black pepper", "pinch of chili flakes"],
    steps: [
      "Heat the olive oil in a big pan on medium-high. Cook the chicken until browned and cooked through, then set it aside.",
      "In the same pan, cook the onion, carrot and bell pepper until soft, about 4–5 minutes. Add the garlic and ginger for 30 seconds.",
      "Push everything to one side and scramble the eggs in the open space.",
      "Add the rice and chicken. Pour in the soy sauce, oyster sauce and sesame oil, and stir-fry until the rice is hot and a little crispy.",
      "Season with black pepper and chili flakes, and top with green onion."
    ],
    tip: "Cold leftover rice fries up best — fresh rice gets mushy.",
    source: "https://pin.it/elmDS8DbA"
  },
  {
    id: "coffee-cake-muffins", title: "Coffee Cake Muffins", emoji: "🧁", hue: 32,
    moods: ["sweet", "comfort"], effort: "easy", time: "35 min", servings: 12,
    groups: ["gluten", "dairy", "eggs", "sugary"],
    ingredients: ["2 cups all-purpose flour", "1 cup sugar", "1 tbsp baking powder", "1/2 tsp salt", "1 tsp cinnamon", "1/2 cup unsalted butter, melted", "1/2 cup whole milk", "2 large eggs", "1/2 tsp vanilla", "Streusel: 1/2 cup flour", "Streusel: 1/2 cup packed brown sugar", "Streusel: 1 tsp cinnamon", "Streusel: 1/4 cup cold butter, in small pieces"],
    steps: [
      "Heat the oven to 375°F and line a 12-cup muffin tin.",
      "Whisk the flour, sugar, baking powder, salt and cinnamon in a big bowl.",
      "In another bowl, whisk the melted butter, milk, eggs and vanilla.",
      "Pour wet into dry and stir just until combined — lumpy is good.",
      "Streusel: mix the flour, brown sugar and cinnamon, then rub in the cold butter with your fingers until it looks like coarse crumbs.",
      "Fill each muffin cup about 2/3 full and pile streusel on top.",
      "Bake 18–22 minutes, until a toothpick comes out clean. Cool 5 minutes in the pan."
    ],
    tip: "Freeze extras — 20 seconds in the microwave and they taste fresh.",
    source: "https://yummycasa.com/recipe/coffee-cake-muffins/"
  },
  {
    id: "crockpot-baked-ziti", title: "Crockpot Baked Ziti", emoji: "🍝", hue: 10,
    moods: ["comfort", "warm", "creamy", "salty"], effort: "easy", time: "3–4 hr (mostly hands-off)", servings: 6,
    groups: ["gluten", "dairy", "cooked-veg"],
    ingredients: ["1 lb ziti, uncooked", "3 cups marinara sauce", "1 cup ricotta", "2 cups shredded mozzarella", "1/2 cup grated Parmesan", "1 tsp garlic powder", "1 tsp Italian seasoning", "parsley, for the top"],
    steps: [
      "Spray the slow cooker and spread 1 cup of marinara across the bottom.",
      "Layer half the dry ziti, then dollops of half the ricotta, then half the mozzarella.",
      "Repeat the layers.",
      "Pour the rest of the marinara over the top, then sprinkle with Parmesan, garlic powder and Italian seasoning.",
      "Cover and cook on low 3–4 hours, until the pasta is tender. Top with parsley."
    ],
    tip: "Check at 3 hours — slow cookers vary and you don't want mushy pasta.",
    source: "https://pin.it/27Hcbncmv"
  },
  {
    id: "chicken-bacon-ranch-pasta", title: "Creamy Chicken Bacon Ranch Pasta", emoji: "🥓", hue: 40,
    moods: ["creamy", "salty", "comfort"], effort: "easy", time: "50 min", servings: 6,
    groups: ["poultry", "red-meat", "dairy", "gluten"],
    ingredients: ["2 small boneless skinless chicken breasts", "6 strips bacon", "2 cups rotini, uncooked", "2 tbsp butter", "1 tbsp minced garlic", "2 tbsp flour", "2 cups half and half", "2 tbsp dry ranch seasoning mix", "2 cups shredded cheddar", "1 tsp onion powder", "1 tsp Italian seasoning", "salt and pepper"],
    steps: [
      "Cook the bacon slowly in a big skillet until crisp. Set it aside and keep the drippings in the pan. Chop the bacon once it cools.",
      "Slice the chicken thinner and season with salt, pepper, onion powder and Italian seasoning. Sear in the bacon drippings until golden and cooked through. Let it rest, then cube it.",
      "Cook the pasta and drain.",
      "In the skillet, melt the butter and cook the garlic for a minute. Stir in the flour, then slowly whisk in the half and half.",
      "Stir in the ranch seasoning and cheddar until smooth and saucy.",
      "Fold in the pasta and chicken, and top with bacon."
    ],
    tip: "Sauce too thick the next day? A splash of milk brings it right back.",
    source: "https://cooking.teatimewithnaomi.com/chicken-bacon-ranch-pasta/"
  },
  {
    id: "tomato-basil-chicken", title: "Slow Cooker Creamy Tomato Basil Chicken", emoji: "🍗", hue: 6,
    moods: ["warm", "creamy", "comfort"], effort: "easy", time: "3 hr (5 min hands-on)", servings: 4,
    groups: ["poultry", "dairy", "cooked-veg"],
    ingredients: ["4 boneless skinless chicken breasts (about 2 lbs)", "1 (14 oz) can diced tomatoes with Italian herbs, with juice", "1 cup marinara sauce", "3 cloves garlic, finely minced", "1 tsp salt", "1 tsp Italian seasoning", "1/2 tsp dried basil", "1/4 tsp pepper", "1/2 cup heavy whipping cream", "2 tbsp cornstarch", "2 tbsp fresh basil, finely chopped", "grated Parmesan, for serving"],
    steps: [
      "Stir the tomatoes, marinara, garlic, salt, Italian seasoning, dried basil and pepper together in the slow cooker.",
      "Whisk the cream and cornstarch in a small bowl until smooth, then stir it in.",
      "Nestle the chicken down into the sauce.",
      "Cook on low 3–4 hours, until the chicken reaches 165°F.",
      "Stir in the fresh basil, taste for salt, and serve with Parmesan."
    ],
    tip: "Great over rice, pasta or mashed potatoes to soak up the sauce.",
    source: "https://www.thereciperebel.com/slow-cooker-creamy-tomato-basil-chicken/"
  },
  {
    id: "caramel-apple-pie-bombs", title: "Caramel Apple Pie Bombs", emoji: "🍎", hue: 22,
    moods: ["sweet", "warm", "comfort"], effort: "easy", time: "50 min", servings: 8,
    groups: ["gluten", "fruit", "sugary", "dairy"],
    ingredients: ["2 apples, peeled and finely chopped", "2 tbsp brown sugar", "1 tsp cinnamon", "pinch of salt", "1 tbsp unsalted butter", "1 (16.3 oz) can refrigerated biscuit dough", "8 caramel candies", "2 tbsp butter, melted", "cinnamon sugar (optional)"],
    steps: [
      "Heat the oven to 350°F and grease a medium baking dish.",
      "Melt 1 tbsp butter in a skillet, add the apples, brown sugar, cinnamon and salt, and cook about 5 minutes until the apples are soft. Let it cool a bit.",
      "Flatten each biscuit into a thin round.",
      "Spoon about 1 tbsp of apples in the middle of each, add a caramel, then pull the dough up around it and pinch it closed. Roll into a ball.",
      "Set them seam-side down in the dish, brush with melted butter, and sprinkle with cinnamon sugar.",
      "Bake 30–35 minutes until golden. Serve warm — vanilla ice cream on top is never a bad idea."
    ],
    tip: "",
    source: "https://alrightwithme.com/mouthwatering-caramel-apple-pie-bombs-11506/"
  },
  /* ---------- Chick-fil-A favorites (restaurant items: "steps" are ordering tips) ---------- */
  {
    id: "cfa-nuggets", title: "Chick-fil-A Nuggets", emoji: "🐔", hue: 4, restaurant: "Chick-fil-A",
    moods: ["salty", "crunchy", "comfort", "warm"], effort: "order", time: "drive-thru", servings: 1,
    groups: ["poultry", "gluten", "dairy", "eggs", "fried"],
    ingredients: ["boneless chicken breast", "wheat flour (breading, with malted barley)", "milk (in the egg wash)", "egg (in the egg wash)", "MSG and spices (seasoning)", "peanut oil (fully refined, used for frying)"],
    steps: ["8-count or 12-count — leftovers reheat well in an air fryer (350°F, 4–5 min).", "Grilled Nuggets are on the menu too, for days when fried feels like too much.", "Pick your sauce in the app so it's ready every time."],
    tip: "Contains milk, egg and wheat. Fried in highly refined peanut oil.",
    source: "https://www.chick-fil-a.com/menu-items/chick-fil-a-nuggets"
  },
  {
    id: "cfa-waffle-fries", title: "Chick-fil-A Waffle Fries", emoji: "🍟", hue: 42, restaurant: "Chick-fil-A",
    moods: ["salty", "crunchy", "comfort"], effort: "order", time: "drive-thru", servings: 1,
    groups: ["white-starch", "fried"],
    ingredients: ["potatoes", "canola oil (for frying)", "rice flour (light crispy coating)", "sea salt"],
    steps: ["Medium is the regular size; large if you're hungry.", "Best eaten right away — they don't reheat as well as the nuggets."],
    tip: "",
    source: "https://www.chick-fil-a.com/menu-items/chick-fil-a-waffle-potato-fries"
  },
  {
    id: "cfa-mac-cheese", title: "Chick-fil-A Mac & Cheese", emoji: "🧀", hue: 46, restaurant: "Chick-fil-A",
    moods: ["creamy", "comfort", "warm", "salty"], effort: "order", time: "drive-thru", servings: 1,
    groups: ["dairy", "gluten", "eggs"],
    ingredients: ["macaroni (enriched wheat pasta)", "cheese (Parmesan, Cheddar, Romano blend)", "processed cheese spread", "milk", "butter", "egg yolk"],
    steps: ["Comes in small or medium (large at some locations).", "The baked cheesy top is the best part — reheats nicely in the oven."],
    tip: "",
    source: "https://www.chick-fil-a.com/menu-items/mac-cheese"
  },
  {
    id: "cfa-cookies-cream-shake", title: "Chick-fil-A Cookies & Cream Shake", emoji: "🥤", hue: 28, restaurant: "Chick-fil-A",
    moods: ["sweet", "creamy"], effort: "order", time: "drive-thru", servings: 1,
    groups: ["dairy", "sugary", "gluten"],
    ingredients: ["milk (Icedream soft serve + shake base)", "cream (shake base + whipped cream)", "sugar", "chocolate sandwich cookie pieces", "wheat flour (in the cookies)", "maraschino cherry"],
    steps: ["A small is plenty of fuel if a full meal feels like too much.", "Sip it slow — a shake over 20–30 minutes is still a win."],
    tip: "",
    source: "https://www.chick-fil-a.com/menu-items/cookies-cream-milkshake"
  },
  {
    id: "cfa-combo", title: "Chick-fil-A Combo", emoji: "❤️", hue: 0, restaurant: "Chick-fil-A",
    moods: ["comfort", "salty", "crunchy", "creamy", "sweet"], effort: "order", time: "drive-thru", servings: 1,
    groups: ["poultry", "gluten", "dairy", "eggs", "fried", "white-starch", "sugary"],
    ingredients: ["boneless chicken breast", "wheat flour (nugget breading)", "egg (nugget wash, mac & cheese)", "peanut oil (fully refined, nuggets are fried in it)", "MSG and spices", "potatoes", "canola oil (fries)", "rice flour (fry coating)", "macaroni (wheat pasta)", "cheese (Parmesan, Cheddar, Romano)", "processed cheese spread", "milk", "butter", "cream", "sugar", "chocolate sandwich cookie pieces", "maraschino cherry"],
    steps: ["Nuggets + waffle fries + mac & cheese + cookies & cream shake.", "Log the whole order with one tap of “I ate this”."],
    tip: "",
    source: "https://www.chick-fil-a.com/menu"
  }
];
