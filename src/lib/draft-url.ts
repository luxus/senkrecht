import { WEIGHTS, fontLinks } from "./catalog";
import type { Align, LineStyle } from "./layout-text";

export type Draft = {
  family: string;
  text: string;
  styles: LineStyle[];
  night: boolean;
  copper: boolean;
  compare: boolean;
};

const MARK = "MARENA CUTZ\nMODERN BARBER";

const ALIGN: Record<string, Align> = {
  l: "left",
  c: "center",
  r: "right",
  left: "left",
  center: "center",
  right: "right",
};

function clamp(n: number, lo: number, hi: number, fallback: number) {
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, n));
}

function fallbackStyle(index: number): LineStyle {
  if (index === 1) return { trackingEm: 0.46, size: 0.4, align: "center", leading: 0.9, weight: "100" };
  return { trackingEm: 0, size: 1, align: "left", leading: 0.7, weight: "100" };
}

export function encodeLine(style: LineStyle) {
  const align = style.align === "center" ? "c" : style.align === "right" ? "r" : "l";
  return [
    style.weight,
    Math.round(style.size * 100),
    Math.round(style.trackingEm * 1000),
    Math.round(style.leading * 100),
    align,
  ].join(",");
}

export function decodeLine(raw: string, index: number): LineStyle {
  const base = fallbackStyle(index);
  const [weight, size, track, leading, align] = raw.split(",");
  const known = (WEIGHTS as readonly string[]).includes(weight ?? "");
  return {
    weight: known ? weight! : base.weight,
    size: clamp(Number(size) / 100, 0.15, 1.6, base.size),
    trackingEm: clamp(Number(track) / 1000, -0.08, 0.9, base.trackingEm),
    leading: clamp(Number(leading) / 100, 0.28, 1.6, base.leading),
    align: ALIGN[align ?? ""] ?? base.align,
  };
}

export function draftToQuery(draft: Draft) {
  const params = new URLSearchParams();
  params.set("f", draft.family);
  params.set("t", draft.text);
  params.set("n", draft.night ? "1" : "0");
  params.set("k", draft.copper ? "1" : "0");
  params.set("v", draft.compare ? "1" : "0");
  params.set("z", draft.styles.map(encodeLine).join(";"));
  if (!draft.family.startsWith("datei:")) {
    params.set("src", fontLinks(draft.family).google);
    params.set("dir", "fonts.json");
  }
  return params.toString();
}

export function draftFromQuery(search: string): Draft {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const text = (params.get("t") ?? MARK).slice(0, 280) || " ";
  const stored = (params.get("z") ?? "").split(";").filter(Boolean);
  const count = Math.min(6, Math.max(text.split("\n").length, stored.length, 1));
  return {
    family: (params.get("f") ?? "Overpass").slice(0, 80) || "Overpass",
    text,
    styles: Array.from({ length: count }, (_, i) => decodeLine(stored[i] ?? "", i)),
    night: params.get("n") !== "0",
    copper: params.get("k") !== "0",
    compare: params.get("v") !== "0",
  };
}

export function nearestWeight(want: string, open: readonly string[]) {
  const target = Number(want);
  let best = open[0] ?? want;
  let dist = Infinity;
  for (const weight of open) {
    const next = Math.abs(Number(weight) - target);
    if (next < dist) {
      dist = next;
      best = weight;
    }
  }
  return best;
}

const ALIGN_DE: Record<Align, string> = { left: "links", center: "mittig", right: "rechts" };

export function draftText(draft: Draft, url: string) {
  const rows = draft.text.split("\n");
  const lines = draft.styles.map((style, index) =>
    [
      `Zeile ${index + 1}: ${rows[index]?.trim() || "leer"}`,
      `  Schnitt: ${style.weight}`,
      `  Größe: ${Math.round(style.size * 100)}%`,
      `  Laufweite: ${Math.round(style.trackingEm * 1000)}`,
      `  Zeilenhöhe: ${Math.round(style.leading * 100)}`,
      `  Ausrichtung: ${ALIGN_DE[style.align]}`,
    ].join("\n"),
  );
  const page = new URL(url);
  const base = `${page.origin}${page.pathname.replace(/\/?$/, "/")}`;
  const links = draft.family.startsWith("datei:") ? null : fontLinks(draft.family);
  return [
    "Senkrecht",
    `Schrift: ${draft.family}`,
    links ? `Quelle: ${links.google}` : "Quelle: hochgeladene Datei",
    links ? `Repo: ${links.repo}` : "",
    links ? `Lizenz: ${links.license}` : "",
    `Verzeichnis: ${base}fonts.json`,
    `Liste: ${base}FONTS.md`,
    `Nacht: ${draft.night ? "ja" : "nein"}`,
    `Kupfer: ${draft.copper ? "ja" : "nein"}`,
    `Vergleich: ${draft.compare ? "an" : "aus"}`,
    "",
    ...lines,
    "",
    `URL: ${url}`,
    "",
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");
}
