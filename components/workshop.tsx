"use client";
import { useState } from "react";
import type { Project } from "@/lib/model";
import { ProjectCard } from "./project";
import { RotateCcw } from "lucide-react";

type Versions = { draft: string; published: string };
type Mode = "Draft" | "Published" | "GraphQL";
export function Workshop({
  projects,
  items,
}: {
  projects: Project[];
  items: unknown[];
}) {
  const [index, select] = useState(0);
  const [edits, setEdits] = useState<Record<number, Versions>>({});
  const [mode, setMode] = useState<Mode>("Draft");
  const [notice, setNotice] = useState("");
  const project = projects[index];
  const initial = { draft: project.summary, published: project.summary };
  const { draft, published } = edits[index] ?? initial;
  const changed = published !== draft.trim();
  const edited = project.summary !== published || draft !== project.summary;
  function save(change: Versions, message: string, tab: Mode) {
    setEdits((prev) => ({ ...prev, [index]: change }));
    setMode(tab);
    setNotice(message);
  }
  return (
    <div className="workshop grid gap-9 lg:grid-cols-2">
      <div className="editor">
        <label htmlFor="project">Case study</label>
        <select
          id="project"
          value={index}
          onChange={(e) => {
            select(Number(e.target.value));
            setMode("Draft");
            setNotice("");
          }}
        >
          {projects.map((p, i) => (
            <option key={p.slug} value={i}>
              {p.title}
            </option>
          ))}
        </select>
        <div className="flex items-center justify-between">
          <label htmlFor="copy">Summary</label>
          <span className="counter">{draft.length} / 300</span>
        </div>
        <textarea
          id="copy"
          value={draft}
          rows={5}
          required
          maxLength={300}
          aria-describedby="status"
          onChange={(e) =>
            save({ draft: e.target.value, published }, "", "Draft")
          }
        />
        <div className="flex flex-wrap gap-3 items-center mt-4">
          <button
            className="action"
            disabled={!changed || !draft.trim()}
            onClick={() =>
              save(
                { draft: draft.trim(), published: draft.trim() },
                "Published in this demo only.",
                "Published",
              )
            }
          >
            Simulate publish
          </button>
          <button
            className="back"
            disabled={!edited}
            onClick={() => save(initial, "Original content restored.", "Draft")}
          >
            <RotateCcw size={16} aria-hidden />
            Reset
          </button>
        </div>
        <p className="hint" id="status" role="status">
          {!draft.trim()
            ? "Summary is required."
            : notice ||
              (changed
                ? "Draft only. The published card still has the previous text."
                : "Edit the text to create a draft.")}
        </p>
      </div>
      <div className="min-w-0">
        <div role="group" aria-label="Compare versions" className="tabs mb-5">
          {(["Draft", "Published", "GraphQL"] as const).map((v) => (
            <button
              key={v}
              aria-pressed={mode === v}
              onClick={() => setMode(v)}
            >
              {v}
            </button>
          ))}
        </div>
        {mode === "GraphQL" ? (
          <>
            <p className="hint">
              Original query result for this record. Practice edits only affect
              the cards.
            </p>
            <pre>
              <code>{JSON.stringify(items[index], null, 2)}</code>
            </pre>
          </>
        ) : (
          <ProjectCard
            project={{
              ...project,
              summary: mode === "Published" ? published : draft,
            }}
            preview
          />
        )}
      </div>
    </div>
  );
}
