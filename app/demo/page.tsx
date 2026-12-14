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
        Edit a summary and compare the draft with the published card. This
        simulation stays in your browser and resets when you reload.
      </p>
      <Workshop projects={projects} items={items} />
    </section>
  );
}
