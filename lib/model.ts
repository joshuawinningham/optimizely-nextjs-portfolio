import { z } from "zod";
import { thumbnailKeys } from "./thumbnails.ts";

export const project = z.object({
  slug: z
    .string()
    .max(72)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(55),
  summary: z.string().trim().min(1).max(300),
  stack: z.array(z.string().trim().min(1).max(60)).min(1).max(16),
  challenge: z.string().trim().min(1).max(1600),
  approach: z.string().trim().min(1).max(2000),
  projectUrl: z.url({ protocol: /^https$/ }).refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password;
  }, "Expected a public project URL"),
  thumbnail: z.enum(thumbnailKeys),
  image: z
    .string()
    .regex(/^\/images\/[a-z0-9-]+\.png$/)
    .nullable(),
});
export const catalog = z
  .array(project)
  .min(1)
  .max(50)
  .refine(
    (items) => items.every((p) => p.thumbnail !== "screenshot" || p.image),
    "A screenshot thumbnail needs a project screenshot",
  )
  .refine(
    (items) => new Set(items.map((p) => p.slug)).size === items.length,
    "Duplicate project slug",
  );
export type Project = z.infer<typeof project>;
export type LocalSource = "local" | "local13";
export type Source = "snapshot" | LocalSource | "graph";

const feeds = {
  local: "http://127.0.0.1:5086/api/projects",
  local13: "http://127.0.0.1:5088/api/projects",
} as const;

export async function readLocal(source: LocalSource = "local") {
  const res = await fetch(feeds[source], {
    signal: AbortSignal.timeout(4500),
    redirect: "error",
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error("Local CMS feed unavailable (HTTP " + res.status + ")");
  return catalog.parse(await res.json());
}
