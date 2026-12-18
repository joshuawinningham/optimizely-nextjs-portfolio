import snapshot from "../content/projects.json" with { type: "json" };
import { catalog } from "../lib/model.ts";
import { projectFields } from "../lib/delivery.ts";
// Property values only. This command never connects to or writes to a tenant.
console.log(
  JSON.stringify(catalog.parse(snapshot.projects).map(projectFields), null, 2),
);
