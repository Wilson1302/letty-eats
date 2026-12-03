/*
  Link importer (Cloudflare Worker, free plan).

  The app sends it a link (a Pinterest pin or any recipe website). It:
    1. downloads the page,
    2. if it's a Pinterest pin, finds the website the pin points to and downloads that,
    3. pulls out the recipe data most recipe sites embed for Google (schema.org "Recipe"),
    4. sends back { title, image, ingredients, steps, time, servings, source, site }.
  It also relays the recipe photo (?img=...) so the app can save a copy on the phone,
  and passes snack lookups to Open Food Facts (?off=...) if the phone can't reach it directly.

  Only the app's own address may use it (see ALLOWED_ORIGINS).
*/

const ALLOWED_ORIGINS = [
  "https://wilson1302.github.io",   // ← the app's web address (change this if the app moves)
  "http://localhost:8000",
  "http://127.0.0.1:8000"
];

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9"
};

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed ? origin : ALLOWED_ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!allowed) return new Response("Not allowed", { status: 403, headers: cors });

    const params = new URL(request.url).searchParams;
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    try {
      // Photo relay
      const img = params.get("img");
      if (img) {
        if (!/^https?:\/\//i.test(img)) return json({ error: "bad image link" }, 400);
        const r = await fetch(img, { headers: { ...BROWSER_HEADERS, Accept: "image/*" } });
        const type = r.headers.get("content-type") || "";
        if (!r.ok || !type.startsWith("image/")) return json({ error: "not an image" }, 400);
        return new Response(r.body, { headers: { ...cors, "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
      }

      // Open Food Facts relay (backup for the snack checker)
      const off = params.get("off");
      if (off) {
        let u; try { u = new URL(off); } catch (e) { return json({ error: "bad link" }, 400); }
        if (u.protocol !== "https:" || !/(^|\.)openfoodfacts\.org$/.test(u.hostname)) return json({ error: "only openfoodfacts.org" }, 400);
        const r = await fetch(u.toString(), { headers: { "User-Agent": "GentlePlate/1.0 (personal app)", Accept: "application/json" }, cf: { cacheTtl: 3600, cacheEverything: true } });
        return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
      }

      // Recipe import
      const url = params.get("url");
      if (!url || !/^https?:\/\//i.test(url)) return json({ error: "send a link that starts with http" }, 400);
      const result = await importRecipe(url);
      return json(result, result.error ? 422 : 200);
    } catch (e) {
      return json({ error: "something went wrong: " + (e.message || e) }, 500);
    }
  }
};

/* ---------------- the actual work (also used by the local test) ---------------- */

export async function importRecipe(url, fetchFn = fetch) {
  let page = await getPage(url, fetchFn);
  let source = page.finalUrl;

  if (isPinterest(page.finalUrl)) {
    const pinRecipe = findRecipe(page.html);       // some pins carry the recipe themselves
    const outbound = findPinterestSource(page.html);
    if (outbound) {
      try {
        const real = await getPage(outbound, fetchFn);
        const rec = findRecipe(real.html);
        if (rec) return normalize(rec, real.finalUrl);
        page = real; source = real.finalUrl;       // fall through to partial from the real site
      } catch (e) { /* site blocked us — use whatever the pin has */ }
    }
    if (pinRecipe) return normalize(pinRecipe, source);
    return partial(page.html, source, outbound ? null : "That pin doesn't link to a recipe website.");
  }

  const rec = findRecipe(page.html);
  if (rec) return normalize(rec, source);
  return partial(page.html, source);
}

async function getPage(url, fetchFn) {
  const r = await fetchFn(url, { headers: BROWSER_HEADERS, redirect: "follow" });
  if (!r.ok) throw new Error("that site said " + r.status);
  const html = await r.text();
  return { html, finalUrl: r.url || url };
}

export function isPinterest(u) {
  try { const h = new URL(u).hostname; return /(^|\.)pinterest\.[a-z.]+$/.test(h) || h === "pin.it"; } catch { return false; }
}

export function findPinterestSource(html) {
  const candidates = [];
  const metaSeeAlso = html.match(/<meta[^>]+property=["']og:see_also["'][^>]+content=["']([^"']+)["']/i);
  if (metaSeeAlso) candidates.push(metaSeeAlso[1]);
  for (const key of ["link", "url", "tracked_link", "canonical_url"]) {
    const re = new RegExp('"' + key + '"\\s*:\\s*"(https?:(?:\\\\/|/)(?:\\\\/|/)[^"]+)"', "g");
    let m; while ((m = re.exec(html))) candidates.push(m[1]);
  }
  for (const c of candidates) {
    const clean = decodeEntities(c.replace(/\\\//g, "/").replace(/\\u002F/gi, "/").replace(/\\u0026/gi, "&"));
    if (!isPinterest(clean) && !/pinimg\.com|facebook\.com|twitter\.com|instagram\.com|google\.|apple\.com|schema\.org/.test(clean)) return clean;
  }
  return null;
}

export function findRecipe(html) {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  for (const raw of blocks) {
    let data;
    try { data = JSON.parse(raw.trim()); }
    catch { try { data = JSON.parse(raw.trim().replace(/[\u0000-\u001f]+/g, " ")); } catch { continue; } }
    const found = walk(data);
    if (found) return found;
  }
  return null;
}

function walk(node) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) { for (const n of node) { const f = walk(n); if (f) return f; } return null; }
  const type = node["@type"];
  if (type === "Recipe" || (Array.isArray(type) && type.includes("Recipe"))) return node;
  for (const k of ["@graph", "mainEntity", "itemListElement", "item"]) { if (node[k]) { const f = walk(node[k]); if (f) return f; } }
  return null;
}

function normalize(rec, source) {
  const text = v => decodeEntities(String(v || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const ingredients = [].concat(rec.recipeIngredient || rec.ingredients || []).map(text).filter(Boolean);
  const steps = [];
  const addSteps = ins => {
    if (!ins) return;
    if (typeof ins === "string") { ins.split(/\n+|(?<=\.)\s+(?=\d+\.\s)/).map(text).filter(Boolean).forEach(s => steps.push(s)); return; }
    if (Array.isArray(ins)) { ins.forEach(addSteps); return; }
    if (ins.itemListElement) { addSteps(ins.itemListElement); return; }
    if (ins.text || ins.name) steps.push(text(ins.text || ins.name));
  };
  addSteps(rec.recipeInstructions);
  return {
    title: text(rec.name),
    image: pickImage(rec.image),
    ingredients,
    steps: steps.map(s => s.replace(/^(step\s*)?\d+[.):]\s*/i, "")).filter(Boolean),
    time: isoToText(rec.totalTime || rec.cookTime || rec.prepTime),
    servings: text(Array.isArray(rec.recipeYield) ? rec.recipeYield[0] : rec.recipeYield).replace(/\s*servings?$/i, ""),
    source,
    site: siteName(source)
  };
}

function partial(html, source, why) {
  const meta = p => { const m = html.match(new RegExp('<meta[^>]+(?:property|name)=["\']' + p + '["\'][^>]+content=["\']([^"\']*)["\']', "i")) || html.match(new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + p + '["\']', "i")); return m ? decodeEntities(m[1]) : ""; };
  const title = meta("og:title") || decodeEntities((html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "");
  const image = meta("og:image");
  if (!title && !image) return { error: why || "couldn't find a recipe on that page" };
  return { title: title.replace(/\s*[|\-–]\s*[^|\-–]+$/, "").trim(), image, ingredients: [], steps: [], time: "", servings: "", source, site: siteName(source), partial: true };
}

function pickImage(img) {
  if (!img) return "";
  if (typeof img === "string") return img;
  if (Array.isArray(img)) { const last = img[img.length - 1]; return pickImage(img.find(i => typeof i === "string") || img[0] || last); }
  return img.url || img.contentUrl || "";
}

function isoToText(iso) {
  if (!iso || typeof iso !== "string") return "";
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m) return "";
  const mins = (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0);
  if (!mins) return "";
  return mins >= 60 ? `${Math.floor(mins / 60)} hr${mins % 60 ? " " + (mins % 60) + " min" : ""}` : `${mins} min`;
}

function siteName(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }

function decodeEntities(s) {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
