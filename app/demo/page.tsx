import type { Metadata } from "next";
import { getProjects } from "@/lib/projects";
import { Workshop } from "@/components/workshop";
import { SourceLabel } from "@/components/source";
export const metadata: Metadata = { title: "CMS demo" };
export default async function Demo() {
  const { projects, source, items } = await getProjects();
  return (
    <section className="inner">
      <SourceLabel source={source} />
      <h1>
        CMS <em>demo</em>
        <span className="dot">.</span>
      </h1>
      <p className="lede">
        Pick a thumbnail or edit the summary. “Simulate publish” updates only
        the preview card. Reload to restore the original content.
      </p>
      <Workshop projects={projects} items={items} />
    </section>
  );
}
