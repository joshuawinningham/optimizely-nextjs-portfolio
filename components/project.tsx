import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/model";

const covers = new Set([
  "true-tourney",
  "inventory",
  "art-party",
  "scale-visibility",
]);
export function Cover({ slug }: { slug: string }) {
  const art = covers.has(slug) ? slug : "scale-visibility";
  return (
    <div
      className="cover"
      aria-hidden
      style={{ backgroundImage: "url(/covers/" + art + ".svg)" }}
    />
  );
}
export function Stack({ stack }: { stack: string[] }) {
  return (
    <ul className="tags flex flex-wrap gap-2" aria-label="Technologies">
      {stack.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
export function ProjectCard({
  project: p,
  preview = false,
}: {
  project: Project;
  preview?: boolean;
}) {
  const content = (
    <>
      <Cover slug={p.slug} />
      <div className="info">
        <div className="eyebrow">{p.category}</div>
        <h2>{p.title}</h2>
        <p>{p.summary}</p>
      </div>
      {!preview && (
        <span className="round-icon" aria-hidden>
          <ArrowUpRight size={21} />
        </span>
      )}
    </>
  );
  return preview ? (
    <article className="project">{content}</article>
  ) : (
    <Link className="project" href={"/work/" + p.slug}>
      {content}
      <span className="sr-only">Read case study</span>
    </Link>
  );
}
