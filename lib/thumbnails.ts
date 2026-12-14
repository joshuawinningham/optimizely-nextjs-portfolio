export const thumbnailKeys = [
  "true-tourney",
  "art-party",
  "inventory",
  "scale-visibility",
  "screenshot",
] as const;

export type Thumbnail = (typeof thumbnailKeys)[number];

export const thumbnailLabels: Record<Thumbnail, string> = {
  "true-tourney": "Baseball stadium",
  "art-party": "Paint palette",
  inventory: "Conveyor belt",
  "scale-visibility": "Telescope",
  screenshot: "Project screenshot",
};

export function thumbnailPath(key: Thumbnail, image: string | null) {
  return key === "screenshot" ? image : `/covers/${key}.svg`;
}
