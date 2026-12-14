import { getProjects } from "@/lib/projects";
import { Gallery } from "@/components/gallery";
import { ProjectCard } from "@/components/project";
export default async function Home() {
  const { projects } = await getProjects();
  return (
    <Gallery>
      {projects.map((p) => (
        <ProjectCard project={p} key={p.slug} />
      ))}
    </Gallery>
  );
}
