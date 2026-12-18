import { access, writeFile, rename } from "node:fs/promises";
import { readLocal } from "../lib/model.ts";
import { thumbnailKeys, thumbnailPath } from "../lib/thumbnails.ts";
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== "--cms13")) {
  throw new Error(
    "Use npm run sync for CMS 12 or npm run sync:cms13 for CMS 13.",
  );
}
const cmsVersion = args[0] === "--cms13" ? 13 : 12;
const rows = await readLocal(cmsVersion === 13 ? "local13" : "local");
for (const key of thumbnailKeys) {
  const art = thumbnailPath(key, null);
  if (art) await access("public" + art);
}
for (const p of rows) if (p.image) await access("public" + p.image);
const file = "content/projects.json";
await writeFile(
  file + ".tmp",
  JSON.stringify({ cmsVersion, projects: rows }, null, 2) + "\n",
);
await rename(file + ".tmp", file);
console.log(
  `Exported ${rows.length} published projects from CMS ${cmsVersion}. Review the content diff before committing.`,
);
