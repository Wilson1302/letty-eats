# Gentle Plate 🍲  *(working name)*

A free, visual food app for people with Crohn's disease. It has a photo feed of food that fits **your** rules, mood-based cravings, recipes, an "I ate this" log with ratings and notes, your own recipes and photos, and a tracker that lines food up with how you feel and with your lab results.

> **Not medical advice.** This app helps you keep track of food and symptoms and notice patterns. It doesn't diagnose, treat or recommend treatment. Food filters can miss things: always check labels and talk with your GI doctor or dietitian before changing your diet.

**Privacy:** everything you log (meals, check-ins, labs, food rules, photos) stays **only on your phone**. There are no accounts, no servers storing your data, and no tracking.

---

## What's in here

| File / folder | What it is |
|---|---|
| `index.html`, `styles.css`, `js/` | The app |
| `data/recipes.js`, `data/favorites.js` | Built-in recipe library |
| `images/` | Recipe photos, named `<recipe-id>.jpg`. See `images/PHOTO-GUIDE.md` |
| `icons/` | Home-screen icon |
| `sw.js` | Makes it work offline |
| `worker/` | Optional helper for importing recipes from links |

---

## Install on iPhone

1. Open the app's link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open it from the new icon. It runs full-screen and works offline.

## First-time setup in the app

**Me → My food rules.** Add your allergies, foods you can't eat, flare-only foods, small-amount foods, hates and loves. Or tap **📋 Paste a whole rules list** and paste something like:

```
ALLERGIES: shellfish
CAN'T EAT: nuts, popcorn, raw veggies
FLARES: red sauce
SMALL AMOUNTS: cheese, dairy
HATES: mushrooms
LOVES: pasta, carrots, salmon
EXCEPTIONS: chick-fil-a
```

Broad words catch the sneaky versions too: "dairy" also covers milk, cheese, butter, whey and so on, and "shellfish" catches oyster sauce.

## Backups

Your data lives on your phone, so deleting the app means losing it. Every so often:
**Me → 💾 Back up my stuff → Save to Files** (iCloud Drive works great).
On a new phone or a new app address: **Me → ♻️ Restore from backup**.

---

## How the Tracker finds patterns

- **Food groups vs. how you felt:** every meal you log has food groups. Each meal gets a score from how it sat plus your tummy check-in that day and the next. Groups are compared with your overall average, and a group needs 3+ meals before it shows.
- **Labs vs. food:** each pair of back-to-back lab results (CRP, calprotectin and so on) makes a "window." The app shows what you ate in each window, what was new, what you ate more of, and which ingredients show up more before rises than before drops. Salt, pepper, oils and dried herbs are skipped.

These are patterns, not a diagnosis. Stress, sleep, infections, missed meds and NSAIDs move these numbers too. Bring them to your GI doctor.

---

## Hosting your own copy (free)

1. Put this folder in a GitHub repository.
2. Host it free with **Cloudflare Pages** (works with private repos): Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo → leave build settings empty → **Deploy**.
3. Every `git push` redeploys automatically.

### Pushing updates

1. In `sw.js`, bump the version (`food-app-v7` becomes `food-app-v8`) so phones fetch the update.
2. Run:

```powershell
git add .
git commit -m "Describe what changed"
git push
```

### Optional: turn on "Import from a link" (Pinterest and recipe sites)

1. Cloudflare dashboard → **Workers & Pages → Create → Create Worker**, name it, **Deploy**.
2. **Edit code**, paste in `worker/import-worker.js`, and put your app's web address in `ALLOWED_ORIGINS`. **Deploy.**
3. Copy the Worker's address into `js/config.js` → `importProxy`, then push.

---

## Credits

- Discover-tab recipes and photos: [TheMealDB](https://www.themealdb.com)
- Library photos: [Foodiesfeed](https://www.foodiesfeed.com) (CC0) and original AI-generated images
- Library recipes are written fresh, and ones adapted from other cooks link back to the originals.
