import faces from "./fonts.json";

export type Category = "Grotesk" | "Geometrisch" | "Serif" | "Display";

export type Face = {
  family: string;
  category: Category;
  license: string;
  google: string;
  repo: string;
};

export const CATALOG: Face[] = faces as Face[];

export const CATEGORIES: Category[] = ["Grotesk", "Geometrisch", "Serif", "Display"];

export const WEIGHTS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"] as const;

export const PRESETS: { id: string; label: string; text: string }[] = [
  { id: "mark", label: "Wordmark", text: "MARENA CUTZ\nMODERN BARBER" },
  { id: "alpha", label: "Alphabet", text: "ABCDEFGHIJKLM\nNOPQRSTUVWXYZ" },
  { id: "satz", label: "Satz", text: "AM ANFANG WAR DAS Ä" },
  { id: "probe", label: "Probe", text: "AVALANCHE\nHAMBURGEVONS" },
];

export function fontLinks(family: string) {
  const clean = family.replace(/^datei:/, "").trim();
  const hit = CATALOG.find((face) => face.family.toLowerCase() === clean.toLowerCase());
  if (hit) return hit;
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return {
    family: clean,
    category: "Grotesk" as Category,
    license: "OFL-1.1",
    google: `https://fonts.google.com/specimen/${clean.replace(/ /g, "+")}`,
    repo: `https://github.com/google/fonts/tree/main/ofl/${slug}`,
  };
}
