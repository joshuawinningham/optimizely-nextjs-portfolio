"use client";
import { useState } from "react";
import type { Project } from "@/lib/model";
import { ProjectCard } from "./project";
import {
  thumbnailKeys,
  thumbnailLabels,
  thumbnailPath,
} from "@/lib/thumbnails";
import { Check, RotateCcw } from "lucide-react";

type Revision = Pick<Project, "summary" | "thumbnail">;
type Versions = { draft: Revision; published: Revision };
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
  const original = { summary: project.summary, thumbnail: project.thumbnail };
  const initial = { draft: original, published: original };
  const { draft, published } = edits[index] ?? initial;
  const changed =
    published.summary !== draft.summary.trim() ||
    published.thumbnail !== draft.thumbnail;
  const edited =
    changed ||
    draft.summary !== original.summary ||
    draft.thumbnail !== original.thumbnail;
  function edit(change: Partial<Revision>) {
    save({ draft: { ...draft, ...change }, published }, "", "Draft");
  }
  function publish() {
    const next = { ...draft, summary: draft.summary.trim() };
    save(
      { draft: next, published: next },
      "Preview updated. The gallery and CMS are unchanged.",
      "Published",
    );
  }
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
        <fieldset className="thumbnail-picker">
          <legend>Thumbnail</legend>
          <span aria-hidden>{thumbnailLabels[draft.thumbnail]}</span>
          <div>
            {thumbnailKeys.map((key) => {
              const art = thumbnailPath(key, project.image);
              if (!art) return null;
              return (
                <label
                  key={key}
                  title={thumbnailLabels[key]}
                  style={{ backgroundImage: `url(${art})` }}
                >
                  <input
                    type="radio"
                    name="thumbnail"
                    aria-label={thumbnailLabels[key]}
                    value={key}
                    checked={draft.thumbnail === key}
                    onChange={() => edit({ thumbnail: key })}
                  />
                  {draft.thumbnail === key && (
                    <Check size={18} strokeWidth={3} aria-hidden />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="flex items-center justify-between">
          <label htmlFor="copy">Summary</label>
          <span className="counter">{draft.summary.length} / 300</span>
        </div>
        <textarea
          id="copy"
          value={draft.summary}
          rows={5}
          required
          maxLength={300}
          aria-describedby="status"
          onChange={(e) => edit({ summary: e.target.value })}
        />
        <div className="flex flex-wrap gap-3 items-center mt-4">
          <button
            className="action"
            disabled={!changed || !draft.summary.trim()}
            onClick={publish}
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
          {!draft.summary.trim()
            ? "Summary is required."
            : notice ||
              (changed
                ? "Draft only. The published card is unchanged."
                : "Choose a thumbnail or edit the summary to create a draft.")}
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
              ...(mode === "Published" ? published : draft),
            }}
            preview
          />
        )}
      </div>
    </div>
  );
}
