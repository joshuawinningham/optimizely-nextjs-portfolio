import Link from "next/link";
export default function NotFound() {
  return (
    <section className="inner">
      <h1>Page not found.</h1>
      <Link href="/" className="action">
        See all projects
      </Link>
    </section>
  );
}
