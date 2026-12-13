import { Path, type Font } from "opentype.js/dist/opentype.mjs";
import { blockViewBox, layoutText, warpFor, type LineStyle } from "./layout-text";
import type { Cmd } from "./vertical-a";

function token(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadSvg(
  fonts: ReadonlyMap<string, Font>,
  text: string,
  styles: LineStyle[],
  night: boolean,
  copper: boolean,
) {
  const block = layoutText(fonts, text, styles, true);
  if (!block) return;
  const pad = block.em * 0.08;
  const vb = blockViewBox(block, pad);
  const ink = night ? token("--color-paper", "#efeae2") : token("--color-ink", "#1c1915");
  const accent = token("--color-copper", "#c15a34");
  const bg = night ? token("--color-ink", "#1c1915") : token("--color-sheet", "#f7f4ee");
  const groups = block.lines
    .map((line, i) => {
      const fill = i === 1 && copper ? accent : ink;
      const paths = line.glyphs
        .map((g) => `<path d="${g.d}" transform="translate(${g.x.toFixed(1)} 0)"/>`)
        .join("");
      return `<g fill="${fill}" transform="translate(${line.shift.toFixed(1)} ${line.baseline.toFixed(1)}) scale(${line.scale})">${paths}</g>`;
    })
    .join("");
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}" width="1600">
  <rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="${bg}"/>
  <g transform="scale(1,-1)">${groups}</g>
</svg>`;
  save(new Blob([svg], { type: "image/svg+xml" }), "senkrecht.svg");
}

export function downloadFont(font: Font, weight: string) {
  const warp = warpFor(font);
  if (!warp) throw new Error("Dieses A lässt sich nicht stellen.");
  const glyph = font.charToGlyph("A");
  const prevPath = glyph.path;
  const prevAdv = glyph.advanceWidth;
  const path = new Path();
  for (const c of warp.commands as Cmd[]) {
    if (c.type === "M" && c.x != null && c.y != null) path.moveTo(c.x, c.y);
    else if (c.type === "L" && c.x != null && c.y != null) path.lineTo(c.x, c.y);
    else if (c.type === "Q" && c.x != null && c.y != null && c.x1 != null && c.y1 != null) {
      path.quadraticCurveTo(c.x1, c.y1, c.x, c.y);
    } else if (
      c.type === "C" &&
      c.x != null &&
      c.y != null &&
      c.x1 != null &&
      c.y1 != null &&
      c.x2 != null &&
      c.y2 != null
    ) {
      path.curveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
    } else if (c.type === "Z") path.close();
  }
  glyph.path = path;
  glyph.advanceWidth = warp.advance;
  const tables = font.tables;
  const saved = {
    gsub: tables.gsub,
    gpos: tables.gpos,
    gdef: tables.gdef,
    fvar: tables.fvar,
    gvar: tables.gvar,
    avar: tables.avar,
    cvar: tables.cvar,
  };
  delete tables.gsub;
  delete tables.gpos;
  delete tables.gdef;
  delete tables.fvar;
  delete tables.gvar;
  delete tables.avar;
  delete tables.cvar;
  stamp(font, weight);
  try {
    const buf = font.toArrayBuffer();
    save(new Blob([buf], { type: "font/otf" }), `Senkrecht-${weight}.otf`);
  } finally {
    glyph.path = prevPath;
    glyph.advanceWidth = prevAdv;
    Object.assign(tables, saved);
  }
}

function stamp(font: Font, weight: string) {
  const family = "Senkrecht";
  const full = `Senkrecht ${weight}`;
  const ps = `Senkrecht-${weight}`;
  for (const table of Object.values(font.names)) {
    if (!table) continue;
    const set = (key: string, value: string) => {
      const rec = table[key];
      if (rec && typeof rec === "object" && "en" in rec) rec.en = value;
    };
    set("fontFamily", family);
    set("preferredFamily", family);
    set("fontSubfamily", weight);
    set("preferredSubfamily", weight);
    set("fullName", full);
    set("postScriptName", ps);
    set("uniqueID", `Senkrecht ${weight}`);
  }
}
