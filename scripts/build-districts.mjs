// Usage: node scripts/build-districts.mjs path/to/districts.geojson [stateProp] [districtProp]
// Writes data/districts.json with one centroid per district (bounding-box centre of all vertices; fine for nearest-district lookup).
import fs from "node:fs";
const [file, sp = "STATE", dp = "DISTRICT"] = process.argv.slice(2);
if (!file) { console.error("Give a GeoJSON file"); process.exit(1); }
const gj = JSON.parse(fs.readFileSync(file, "utf8"));
const pts = (g) => (g.type === "Polygon" ? g.coordinates.flat() : g.coordinates.flat(2));
const items = gj.features.map((f) => {
  const p = pts(f.geometry), xs = p.map((c) => c[0]), ys = p.map((c) => c[1]);
  return { state: f.properties[sp], district: f.properties[dp], lat: +((Math.min(...ys) + Math.max(...ys)) / 2).toFixed(3), lon: +((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(3) };
});
fs.writeFileSync("data/districts.json", JSON.stringify({ note: "Built from " + file, items }));
console.log(items.length, "districts written");
