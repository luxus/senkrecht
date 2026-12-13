import { parse, type Font } from "opentype.js/dist/opentype.mjs";
import { WEIGHTS } from "./catalog";

export function fontsourceId(family: string) {
  return family
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function loadCatalogFace(family: string, weight: string): Promise<Font> {
  const id = fontsourceId(family);
  const url = `https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/latin-${weight}-normal.woff`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Dieser Schnitt liegt nicht vor.");
  return parse(await res.arrayBuffer());
}

const probes = new Map<string, Promise<Record<string, boolean>>>();

export function probeFamily(family: string): Promise<Record<string, boolean>> {
  const id = fontsourceId(family);
  let pending = probes.get(id);
  if (!pending) {
    pending = Promise.all(
      WEIGHTS.map(async (weight) => {
        const url = `https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/latin-${weight}-normal.woff`;
        try {
          const res = await fetch(url, { method: "HEAD" });
          return [weight, res.ok] as const;
        } catch {
          return [weight, false] as const;
        }
      }),
    ).then((entries) => Object.fromEntries(entries));
    probes.set(id, pending);
  }
  return pending;
}

export function fileWeight(font: Font) {
  const os2 = font.tables.os2 as { usWeightClass?: number } | undefined;
  const target = os2?.usWeightClass ?? 400;
  let best: string = WEIGHTS[0];
  let dist = Infinity;
  for (const weight of WEIGHTS) {
    const next = Math.abs(Number(weight) - target);
    if (next < dist) {
      dist = next;
      best = weight;
    }
  }
  return best;
}

export async function parseFontFile(buffer: ArrayBuffer): Promise<Font> {
  try {
    const font = parse(buffer);
    if (!font.charToGlyph("A").unicode) throw new Error("Kein großes A in der Datei.");
    return font;
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (/woff2|WOFF2/i.test(message)) {
      throw new Error("WOFF2 geht nicht. Bitte TTF, OTF oder WOFF.");
    }
    throw new Error(message || "Datei ist keine lesbare Schrift.");
  }
}
