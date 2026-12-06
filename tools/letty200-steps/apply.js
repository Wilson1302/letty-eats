// Swaps rewritten step lists into data/more-recipes.js. Usage: node tools/letty200-steps/apply.js tools/letty200-steps/batch01.json
// Only the "steps" array of each listed recipe changes; ingredients, times and everything else stay as they were.
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "../../data/more-recipes.js");
let src = fs.readFileSync(file, "utf8");
const batch = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
let n = 0;
for (const [id, steps] of Object.entries(batch)) {
  const at = src.indexOf(`"id": "${id}"`);
  if (at < 0) throw new Error("not found: " + id);
  const s0 = src.indexOf(`"steps": [`, at), next = src.indexOf(`"id": "`, at + 10);
  if (s0 < 0 || (next > 0 && s0 > next)) throw new Error("no steps for " + id);
  const s1 = src.indexOf("\n]", s0);
  src = src.slice(0, s0) + `"steps": [\n` + steps.map(s => JSON.stringify(s)).join(",\n") + src.slice(s1);
  n++;
}
fs.writeFileSync(file, src);
console.log("updated", n, "recipes");
