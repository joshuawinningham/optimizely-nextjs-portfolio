"use client";
import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
export function Gallery({
  children,
  cms13,
}: {
  children: React.ReactNode;
  cms13: boolean;
}) {
  const [list, setList] = useState(false);
  return (
    <section aria-labelledby="work-title">
      <div className="hero flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 id="work-title">
            Selected <em>work</em>
            <span className="dot">.</span>
          </h1>
          <p>
            {cms13
              ? "Web applications by Joshua Winningham, published locally with Optimizely CMS 13."
              : "Web applications by Joshua Winningham, curated with Optimizely CMS."}
          </p>
        </div>
        <div role="group" aria-label="Project layout" className="tabs">
          <button
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <LayoutGrid size={19} aria-hidden />
          </button>
          <button
            aria-label="List view"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List size={21} aria-hidden />
          </button>
        </div>
      </div>
      <div className={list ? "work-list" : "gallery"}>{children}</div>
    </section>
  );
}
