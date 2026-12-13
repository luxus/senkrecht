import type { Font, PathCommand } from "opentype.js/dist/opentype.mjs";
import { verticalizeA, type Warp } from "./vertical-a";

export type Align = "left" | "center" | "right";

export type LineStyle = {
  trackingEm: number;
  size: number;
  align: Align;
  leading: number;
  weight: string;
};

export type LineLayout = {
  glyphs: { d: string; x: number }[];
  width: number;
  baseline: number;
  scale: number;
  shift: number;
};

export type Block = {
  lines: LineLayout[];
  width: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  em: number;
};

const cache = new WeakMap<Font, Warp | null>();

export function warpFor(font: Font): Warp | null {
  const hit = cache.get(font);
  if (hit !== undefined) return hit;
  const glyph = font.charToGlyph("A");
  const warp =
    glyph.unicode === 65
      ? verticalizeA(glyph.path.commands as PathCommand[], glyph.advanceWidth || 0)
      : null;
  cache.set(font, warp);
  return warp;
}

function pathD(commands: PathCommand[], dx: number): string {
  let d = "";
  for (const c of commands) {
    if (c.type === "M" && c.x != null && c.y != null) d += `M${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
    else if (c.type === "L" && c.x != null && c.y != null) d += `L${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
    else if (c.type === "Q" && c.x != null && c.y != null && c.x1 != null && c.y1 != null) {
      d += `Q${(c.x1 + dx).toFixed(1)} ${c.y1.toFixed(1)} ${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
    } else if (
      c.type === "C" &&
      c.x != null &&
      c.y != null &&
      c.x1 != null &&
      c.y1 != null &&
      c.x2 != null &&
      c.y2 != null
    ) {
      d += `C${(c.x1 + dx).toFixed(1)} ${c.y1.toFixed(1)} ${(c.x2 + dx).toFixed(1)} ${c.y2.toFixed(1)} ${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
    } else if (c.type === "Z") d += "Z";
  }
  return d;
}

export function layoutText(
  fonts: ReadonlyMap<string, Font>,
  text: string,
  styles: LineStyle[],
  warpA: boolean,
): Block | null {
  const first = fonts.values().next().value as Font | undefined;
  if (!first) return null;
  const refEm = first.unitsPerEm;
  const rawLines = text.split("\n").slice(0, 6);
  const drafted: {
    glyphs: { d: string; x: number; x1: number; y1: number; x2: number; y2: number }[];
    pen: number;
    scale: number;
    align: Align;
    leading: number;
    em: number;
  }[] = [];

  rawLines.forEach((line, lineIndex) => {
    const style = styles[lineIndex] ?? {
      trackingEm: 0,
      size: 1,
      align: "left" as const,
      leading: 0.9,
      weight: "100",
    };
    const font = fonts.get(style.weight);
    const em = font?.unitsPerEm ?? refEm;
    const scale = clamp(style.size, 0.15, 1.6) * (refEm / em);
    const leading = clamp(style.leading, 0.25, 1.8);
    const track = style.trackingEm * em;
    const glyphs: { d: string; x: number; x1: number; y1: number; x2: number; y2: number }[] = [];
    let x = 0;
    if (font) {
      const warp = warpA ? warpFor(font) : null;
      for (const ch of Array.from(line).slice(0, 180)) {
        if (ch === " ") {
          const sp = font.charToGlyph(" ");
          x += (sp.advanceWidth || em * 0.33) + track;
          continue;
        }
        const glyph = font.charToGlyph(ch);
        const useWarp = ch === "A" && warp;
        const d = useWarp ? pathD(warp.commands as PathCommand[], 0) : pathD(glyph.path.commands, 0);
        const box = glyph.getBoundingBox();
        const x1 = useWarp ? warp.minX : Number.isFinite(box.x1) ? box.x1 : 0;
        const y1 = useWarp ? warp.minY : Number.isFinite(box.y1) ? box.y1 : font.descender;
        const x2 = useWarp ? warp.maxX : Number.isFinite(box.x2) ? box.x2 : em;
        const y2 = useWarp ? warp.maxY : Number.isFinite(box.y2) ? box.y2 : font.ascender;
        if (d) glyphs.push({ d, x, x1, y1, x2, y2 });
        const adv = useWarp ? warp.advance : glyph.advanceWidth || em * 0.5;
        x += adv + track;
      }
    }
    drafted.push({
      glyphs,
      pen: x,
      scale,
      align: style.align === "center" || style.align === "right" ? style.align : "left",
      leading,
      em,
    });
  });

  const width = Math.max(1, ...drafted.map((line) => line.pen * line.scale));
  const lines: LineLayout[] = [];
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  let baseline = 0;

  drafted.forEach((line) => {
    const ink = line.pen * line.scale;
    const shift =
      line.align === "center" ? (width - ink) / 2 : line.align === "right" ? width - ink : 0;
    lines.push({ glyphs: line.glyphs, width: ink, baseline, scale: line.scale, shift });

    for (const glyph of line.glyphs) {
      const gMinX = shift + (glyph.x + glyph.x1) * line.scale;
      const gMaxX = shift + (glyph.x + glyph.x2) * line.scale;
      const gMinY = baseline + glyph.y1 * line.scale;
      const gMaxY = baseline + glyph.y2 * line.scale;
      if (gMinX < minX) minX = gMinX;
      if (gMaxX > maxX) maxX = gMaxX;
      if (gMinY < minY) minY = gMinY;
      if (gMaxY > maxY) maxY = gMaxY;
    }
    if (shift < minX) minX = shift;
    if (shift + ink > maxX) maxX = shift + ink;

    baseline -= line.scale * line.em * line.leading;
  });

  if (!Number.isFinite(minY)) minY = first.descender;
  if (!Number.isFinite(maxY) || maxY <= minY) maxY = first.ascender;
  return { lines, width, minX, minY, maxX, maxY, em: refEm };
}

export function blockViewBox(block: Block, pad: number) {
  const left = Math.min(block.minX, 0);
  const right = Math.max(block.maxX, block.width, 1);
  const x = left - pad;
  const y = -(block.maxY + pad);
  const w = right - left + pad * 2;
  const h = Math.max(block.maxY - block.minY, 1) + pad * 2;
  return { x, y, w, h };
}

function clamp(n: number, lo: number, hi: number) {
  if (!Number.isFinite(n)) return 1;
  return Math.min(hi, Math.max(lo, n));
}
