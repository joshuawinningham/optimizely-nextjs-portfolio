import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import snapshot from "@/content/projects.json";
import { deliver, sourceFrom } from "./delivery";

export const snapshotVersion = snapshot.cmsVersion;
if (snapshotVersion !== 12 && snapshotVersion !== 13) {
  throw new Error("Expected a CMS 12 or CMS 13 export.");
}

export const getProjects = cache(async () => {
  const source = sourceFrom(process.env);
  if (source !== "snapshot") await connection();
  return deliver(
    source,
    snapshot.projects,
    process.env.OPTIMIZELY_GRAPH_SINGLE_KEY,
  );
});
