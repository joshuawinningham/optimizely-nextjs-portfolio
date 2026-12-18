import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getProjects, snapshotVersion } from "@/lib/projects";
import { query } from "@/lib/delivery";
import { SourceLabel } from "@/components/source";
export const metadata: Metadata = { title: "How it works" };
export default async function Architecture() {
  const { source, projects } = await getProjects();
  const cms13 =
      source === "local13" || (source === "snapshot" && snapshotVersion === 13),
    local = source === "local" || source === "local13",
    graph = source === "graph";
  return (
    <article className="inner">
      <SourceLabel source={source} />
      <h1>
        How it <em>works</em>
        <span className="dot">.</span>
      </h1>
      <p className="lede max-w-3xl">
        One project record supplies the portfolio card and the full case study.
        Editors can change the card thumbnail while keeping the original
        screenshot on the case study.
      </p>
      <div className="steps grid gap-8 md:grid-cols-3">
        <section>
          <span className="eyebrow">01 / Author</span>
          <h2>Optimizely CMS</h2>
          <p>
            {graph
              ? "Editors maintain PortfolioProject records in a hosted CMS. Only published, publicly readable records are requested."
              : cms13
                ? "I modeled four case studies in Optimizely CMS 13 on .NET 10. The editor saves drafts in SQL. My custom JSON API exposes published projects."
                : "My local CMS 12 installation stores project fields in SQL. Its custom feed returns published, visible case studies in display order."}
          </p>
        </section>
        <section>
          <span className="eyebrow">02 / Deliver</span>
          <h2>GraphQL</h2>
          <p>
            {graph
              ? "The Next.js server sends a fixed query to Optimizely Graph with a read-only key."
              : local
                ? "The development server loads the local feed at request time and runs a GraphQL query in memory."
                : "I export the published JSON and validate it with Zod. At build time, GraphQL.js queries that snapshot on the server."}
          </p>
        </section>
        <section>
          <span className="eyebrow">03 / Render</span>
          <h2>Next.js</h2>
          <p>
            React components map the same fields to {projects.length} case
            studies.{" "}
            {source === "snapshot"
              ? "Vercel serves the generated pages. Publishing a new snapshot requires an export and a new deployment."
              : "Refresh the page after a CMS publish to request fresh data."}
          </p>
        </section>
      </div>
      <div className="architecture grid gap-9 lg:grid-cols-2">
        <section>
          <h2>
            {source === "snapshot" && cms13
              ? "Inside CMS 13"
              : graph
                ? "Content delivery"
                : "Editor view"}
          </h2>
          {source === "local13" ? (
            <>
              <p>
                Change a thumbnail in the local CMS 13 editor, publish it and
                refresh the gallery. The practice demo only changes browser
                state.
              </p>
              <a
                className="action mt-5"
                href="http://localhost:5088/Optimizely/CMS/"
              >
                Open CMS 13 <ArrowRight size={17} aria-hidden />
              </a>
              <p className="mt-5">
                <a
                  className="underline"
                  href="http://localhost:5088/api/projects"
                >
                  Published JSON
                </a>
                {" · "}
                <a className="underline" href="http://localhost:5088/">
                  Razor site
                </a>
              </p>
            </>
          ) : cms13 ? (
            <>
              <p>
                I use Visual Builder to preview a draft in Razor. Once I
                publish, the local Next.js gallery can read the updated record.
                This public gallery uses a reviewed export, and the demo keeps
                practice edits in your browser.
              </p>
              <a
                className="action mt-5"
                href="https://github.com/joshuawinningham/optimizely-cms-13"
              >
                View CMS 13 source <ArrowRight size={17} aria-hidden />
              </a>
            </>
          ) : graph ? (
            <p>
              The frontend requests published records from Optimizely Graph.
            </p>
          ) : (
            <>
              <p>My local Optimizely CMS 12 workspace.</p>
              <a href="/images/editor.png" className="block mt-5">
                <Image
                  width={1660}
                  height={1000}
                  sizes="(min-width: 1000px) 45vw, 100vw"
                  src="/images/editor.png"
                  alt="Open a full screenshot of the CMS 12 Pages tree and the editable portfolio homepage"
                />
              </a>
            </>
          )}
        </section>
        <section>
          <h2>The query</h2>
          <p>
            {graph
              ? "Executed by Optimizely Graph."
              : "Executed by GraphQL.js on the server."}
          </p>
          <pre>
            <code>{query}</code>
          </pre>
        </section>
      </div>
      <Link className="action" href="/demo">
        Try the CMS demo <ArrowRight size={17} aria-hidden />
      </Link>
    </article>
  );
}
