import { buildSchema, graphql } from "graphql";
import { z } from "zod";
import {
  catalog,
  project,
  readLocal,
  type Project,
  type Source,
} from "./model.ts";

// Identical operation for the local schema and a matching SaaS content model.
export const query = `query Portfolio {
  PortfolioProject(limit: 50, orderBy: { DisplayOrder: ASC }) {
    items {
      slug: ProjectSlug
      title: ProjectTitle
      category: ProjectCategory
      summary: Summary
      stack: TechnologyList
      challenge: Challenge
      approach: Approach
      projectUrl: ProjectLink
      thumbnail: Thumbnail
      image: ScreenshotPath
    }
  }
}`;

const schema = buildSchema(`
  enum Sort { ASC DESC }
  input ProjectOrder { DisplayOrder: Sort! }
  type Query { PortfolioProject(limit: Int!, orderBy: ProjectOrder!): ProjectCollection! }
  type ProjectCollection { items: [PortfolioProject!]! }
  type PortfolioProject {
    ProjectSlug: String!, ProjectTitle: String!, ProjectCategory: String!,
    Summary: String!, TechnologyList: String!, Challenge: String!, Approach: String!,
    ProjectLink: String!, Thumbnail: String!, ScreenshotPath: String, DisplayOrder: Int!
  }
`);

export function projectFields(p: Project, index: number) {
  return {
    ProjectSlug: p.slug,
    ProjectTitle: p.title,
    ProjectCategory: p.category,
    Summary: p.summary,
    TechnologyList: p.stack.join(", "),
    Challenge: p.challenge,
    Approach: p.approach,
    ProjectLink: p.projectUrl,
    Thumbnail: p.thumbnail,
    ScreenshotPath: p.image,
    DisplayOrder: (index + 1) * 10,
  };
}

async function localQuery(rows: Project[]) {
  // The local CMS feed already orders visible records by rank, then title.
  const rootValue = {
    PortfolioProject({
      limit,
      orderBy,
    }: {
      limit: number;
      orderBy: { DisplayOrder: "ASC" | "DESC" };
    }) {
      const items = rows.map(projectFields);
      if (orderBy.DisplayOrder === "DESC") items.reverse();
      return { items: items.slice(0, limit) };
    },
  };
  return graphql({ schema, source: query, rootValue });
}

async function graphQuery(singleKey: string | undefined) {
  if (!singleKey?.trim()) throw new Error("Missing Optimizely Graph read key");
  const response = await fetch("https://cg.optimizely.com/content/v2", {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "epi-single " + singleKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });
  if (!response.ok)
    throw new Error("Optimizely Graph returned HTTP " + response.status);
  return response.json();
}

const result = z.object({
  errors: z.array(z.unknown()).max(0).optional(),
  data: z.object({
    PortfolioProject: z.object({
      items: z.array(project.extend({ stack: z.string().min(1).max(1024) })),
    }),
  }),
});

export function sourceFrom(env: Record<string, string | undefined>): Source {
  const source = env.CONTENT_SOURCE ?? "snapshot";
  if (source === "local") {
    if (env.VERCEL || env.NODE_ENV !== "development") {
      throw new Error("Local feed requires development mode on this computer.");
    }
    const version = z.enum(["12", "13"]).parse(env.CMS_LOCAL_VERSION ?? "12");
    return version === "13" ? "local13" : "local";
  }
  return z.enum(["snapshot", "graph"]).parse(source);
}

export async function deliver(
  source: Source,
  snapshot: unknown,
  singleKey?: string,
) {
  const raw =
    source === "graph"
      ? await graphQuery(singleKey)
      : await localQuery(
          source === "snapshot"
            ? catalog.parse(snapshot)
            : await readLocal(source),
        );
  const parsed = result.safeParse(raw);
  if (!parsed.success)
    throw new Error(
      "GraphQL delivery failed. Check the PortfolioProject model and query.",
    );
  const items = parsed.data.data.PortfolioProject.items;
  const projects = catalog.parse(
    items.map((item) => ({
      ...item,
      stack: item.stack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    })),
  );
  return { projects, source, items };
}
