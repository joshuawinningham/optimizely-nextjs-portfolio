import { getProjects } from "@/lib/projects";
import { Gallery } from "@/components/gallery";
import { ProjectCard } from "@/components/project";
export default async function Home() {
  const { projects, source } = await getProjects();
  return (
    <Gallery cms13={source === "local13"}>
      {projects.map((p) => (
        <ProjectCard project={p} key={p.slug} />
      ))}
    </Gallery>
  );
}
