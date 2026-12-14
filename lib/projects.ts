import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import snapshot from "@/content/projects.json";
import { deliver, sourceFrom } from "./delivery";

export const getProjects = cache(async () => {
  const source = sourceFrom(process.env);
  if (source !== "snapshot") await connection();
  return deliver(source, snapshot, process.env.OPTIMIZELY_GRAPH_SINGLE_KEY);
});
