import type { Source } from "@/lib/model";
import { snapshotVersion } from "@/lib/projects";
export const sourceNames: Record<Source, string> = {
  snapshot: `CMS ${snapshotVersion} export`,
  local: "Local CMS 12 feed",
  local13: "Local CMS 13 feed",
  graph: "Optimizely Graph",
};
export function SourceLabel({ source }: { source: Source }) {
  return (
    <div className="source inline-flex items-center gap-2">
      <span aria-hidden />
      {sourceNames[source]}
    </div>
  );
}
