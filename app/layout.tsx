import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PanelsTopLeft } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Selected work — Joshua Winningham",
    template: "%s — Joshua Winningham",
  },
  description:
    "Explore four web applications by Joshua Winningham and see how one Optimizely CMS record becomes a Next.js page.",
};
const github =
  "https://github.com/joshuawinningham/optimizely-nextjs-portfolio";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <header className="wrap mast">
          <Link href="/" className="brand flex items-center gap-3">
            <span aria-hidden="true" className="monogram">
              J<span>.</span>
            </span>
            Joshua Winningham
          </Link>
          <nav aria-label="Main" className="flex items-center">
            <Link href="/" className="nav-link">
              Work
            </Link>
            <Link href="/architecture" className="nav-link">
              How it works
            </Link>
            <a
              className="nav-link inline-flex items-center gap-1"
              href={github}
            >
              GitHub <ArrowUpRight size={16} aria-hidden />
            </a>
            <Link href="/demo" className="action">
              <PanelsTopLeft size={17} aria-hidden />
              CMS demo
            </Link>
          </nav>
        </header>
        <main tabIndex={-1} id="main" className="wrap">
          {children}
        </main>
        <footer className="wrap flex flex-wrap items-center justify-between gap-4">
          <a
            href="https://www.joshwinningham.com"
            className="inline-flex items-center gap-1"
          >
            Joshua Winningham <ArrowUpRight size={16} aria-hidden />
          </a>
          <Link href="/architecture">Optimizely CMS · GraphQL · Next.js</Link>
        </footer>
      </body>
    </html>
  );
}
