// Copies ../personas.js next to the worker so the worker is self-contained.
// Run from anywhere:  node worker/sync-personas.mjs   (from the site folder)
import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
copyFileSync(join(here, "..", "personas.js"), join(here, "personas.js"));
console.log("Copied personas.js into worker/.");
