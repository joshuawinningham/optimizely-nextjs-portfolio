import { access, writeFile, rename } from "node:fs/promises";
import { readLocal } from "../lib/model.ts";
const rows = await readLocal();
for (const p of rows) if (p.image) await access("public" + p.image);
const file = "content/projects.json";
await writeFile(
  file + ".tmp",
  JSON.stringify(rows, null, 2) + String.fromCharCode(10),
);
await rename(file + ".tmp", file);
console.log(
  "Exported " +
    rows.length +
    " published projects. Review the content diff before committing.",
);
