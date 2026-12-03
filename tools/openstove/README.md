# Rebuilding data/openstove-recipes.js

Recipes come from https://github.com/mearashadowfax/OpenStove (CC BY-NC-SA 4.0).
1. Clone that repo and turn `src/content/recipes/*.md` front-matter into one JSON array (`/tmp/openstove.json`, each item with its `slug`).
2. Run `node tools/openstove/build.js` from the app folder.
The output file stays under CC BY-NC-SA 4.0: keep the credit, no commercial use, share changes alike.
