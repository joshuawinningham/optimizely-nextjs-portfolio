import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { getProjects } from "@/lib/projects";
import { sourceFrom } from "@/lib/delivery";
import { Stack } from "@/components/project";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  if (sourceFrom(process.env) !== "snapshot") return [];
  const { projects } = await getProjects();
  return projects.map(({ slug }) => ({ slug }));
}
async function findProject({ params }: Props) {
  const [{ slug }, { projects }] = await Promise.all([params, getProjects()]);
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return {
    project: projects[index],
    next: projects[(index + 1) % projects.length],
  };
}
export async function generateMetadata(props: Props) {
  const { project } = await findProject(props);
  return { title: project.title, description: project.summary };
}
export default async function Detail(props: Props) {
  const { project: p, next } = await findProject(props);
  return (
    <article className="inner">
      <Link href="/" className="back">
        <ArrowLeft size={17} aria-hidden />
        All projects
      </Link>
      <div className="detail">
        <div>
          <div className="eyebrow">{p.category}</div>
          <h1>
            {p.title}
            <span className="dot">.</span>
          </h1>
          <p className="lede">{p.summary}</p>
          <Stack stack={p.stack} />
          <a href={p.projectUrl} className="action">
            Visit project <ArrowUpRight size={17} aria-hidden />
          </a>
        </div>
        {p.image && (
          <div className="screenshot">
            <Image
              src={p.image}
              alt={p.title + " application interface"}
              width={1440}
              height={p.image === "/images/true-tourney.png" ? 1000 : 900}
              sizes="(min-width: 900px) 50vw, 100vw"
              preload
            />
          </div>
        )}
      </div>
      <div className="story">
        <section>
          <h2>The problem</h2>
          <p>{p.challenge}</p>
        </section>
        <section>
          <h2>How it works</h2>
          <p>{p.approach}</p>
        </section>
      </div>
      {next.slug !== p.slug && (
        <Link
          className="next flex flex-wrap items-center justify-between gap-3"
          href={"/work/" + next.slug}
        >
          <span className="eyebrow">Next project</span>
          <span className="flex items-center gap-3">
            {next.title} <ArrowRight aria-hidden />
          </span>
        </Link>
      )}
    </article>
  );
}
