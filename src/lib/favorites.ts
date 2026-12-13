import type { LineStyle } from "./layout-text";

export const FAV_KEY = "senkrecht-favs";

export type Favorite = {
  id: string;
  family: string;
  text: string;
  styles: LineStyle[];
  copper: boolean;
};

export function favStamp(item: Pick<Favorite, "family" | "text" | "styles" | "copper">) {
  return JSON.stringify([item.family, item.text, item.styles, item.copper]);
}

export function favLabel(family: string) {
  if (family.startsWith("datei:")) return family.slice(6);
  if (family.startsWith("upload:")) return "Datei";
  return family;
}

export function readFavs(): Favorite[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.id === "string" && typeof item.family === "string" && Array.isArray(item.styles),
    );
  } catch {
    return [];
  }
}

export function writeFavs(items: Favorite[]) {
  localStorage.setItem(FAV_KEY, JSON.stringify(items));
}
