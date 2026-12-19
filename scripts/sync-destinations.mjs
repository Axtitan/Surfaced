// Pulls the Submitlist catalog (CC0, https://github.com/alvinunreal/awesome-submitlist) and writes the
// trimmed copy the app ships with. Usage: npm run sync:destinations [-- path/to/destinations.json]
import { readFile, writeFile } from "node:fs/promises";
import { cleanDestinations } from "./clean-destinations.mjs";

const SOURCE = "https://raw.githubusercontent.com/alvinunreal/awesome-submitlist/main/data/destinations.json";
const local = process.argv[2];

async function download() {
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`Couldn't download the catalog: HTTP ${res.status}`);
  return res.json();
}

const out = cleanDestinations(local ? JSON.parse(await readFile(local, "utf8")) : await download());
await writeFile(new URL("../data/destinations.json", import.meta.url), JSON.stringify(out));
console.log(`Wrote ${out.destinations.length} destinations (synced ${out.syncedOn}).`);
