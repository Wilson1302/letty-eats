# Rebuilding data/foods.js

`data/foods.js` (calories per 100 g + portion weights) is generated from the USDA National Nutrient
Database for Standard Reference, Release 28 — public domain.

1. Get the SR28 ASCII files (FOOD_DES.txt, NUT_DATA.txt, WEIGHT.txt), e.g. from
   https://github.com/alyssaq/usda-sqlite (`data/` folder) or USDA FoodData Central.
2. Point `D` in `sr.py` and the output path at the bottom of `build.py` at your folders.
3. Edit the food list in `curate.py` (label, recipe-line pattern, USDA description or `#NDB` id).
4. Run `python3 build.py`.
