import { getProjects, snapshotVersion } from "@/lib/projects";
import { Gallery } from "@/components/gallery";
import { ProjectCard } from "@/components/project";
export default async function Home() {
  const { projects, source } = await getProjects();
  const intro =
    source === "snapshot"
      ? `Case studies by Joshua Winningham, exported from Optimizely CMS ${snapshotVersion}.`
      : source === "local13"
        ? "Web applications by Joshua Winningham, published locally with Optimizely CMS 13."
        : "Web applications by Joshua Winningham, curated with Optimizely CMS.";
  return (
    <Gallery intro={intro}>
      {projects.map((p) => (
        <ProjectCard project={p} key={p.slug} />
      ))}
    </Gallery>
  );
}
