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
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function specimenSvg(
  fonts: ReadonlyMap<string, Font>,
  text: string,
  styles: LineStyle[],
  night: boolean,
  copper: boolean,
) {
  const block = layoutText(fonts, text, styles, true);
  if (!block) return null;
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
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}" width="1600" height="${Math.max(1, Math.round((1600 * vb.h) / vb.w))}">
  <rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="${bg}"/>
  <g transform="scale(1,-1)">${groups}</g>
</svg>`;
}

export function downloadSvg(
  fonts: ReadonlyMap<string, Font>,
  text: string,
  styles: LineStyle[],
  night: boolean,
  copper: boolean,
) {
  const svg = specimenSvg(fonts, text, styles, night, copper);
  if (!svg) return;
  save(new Blob([svg], { type: "image/svg+xml" }), "senkrecht.svg");
}

export async function specimenPng(svg: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Screenshot fehlgeschlagen"));
      img.src = url;
    });
    const width = 1600;
    const height = Math.max(1, Math.round((img.naturalHeight / Math.max(img.naturalWidth, 1)) * width));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Screenshot fehlgeschlagen");
    ctx.drawImage(img, 0, 0, width, height);
    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((next) => (next ? resolve(next) : reject(new Error("Screenshot fehlgeschlagen"))), "image/png");
    });
    return png.arrayBuffer();
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function senkrechtBytes(font: Font, weight: string): ArrayBuffer {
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
    return font.toArrayBuffer();
  } finally {
    glyph.path = prevPath;
    glyph.advanceWidth = prevAdv;
    Object.assign(tables, saved);
  }
}

export function downloadFont(font: Font, weight: string) {
  const buf = senkrechtBytes(font, weight);
  save(new Blob([buf], { type: "font/otf" }), `Senkrecht-${weight}.otf`);
}

export function downloadFontZip(files: { name: string; data: ArrayBuffer }[]) {
  const packed = files.map((file) => ({ name: file.name, data: new Uint8Array(file.data) }));
  const zipped = zipStore(packed);
  const copy = new ArrayBuffer(zipped.byteLength);
  new Uint8Array(copy).set(zipped);
  save(new Blob([copy], { type: "application/zip" }), "Senkrecht.zip");
}

function zipStore(files: { name: string; data: Uint8Array }[]) {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = enc.encode(file.name);
    const crc = crc32(file.data);
    const local = new Uint8Array(30 + name.length);
    const view = new DataView(local.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, file.data.length, true);
    view.setUint32(22, file.data.length, true);
    view.setUint16(26, name.length, true);
    local.set(name, 30);
    parts.push(local, file.data);
    const cen = new Uint8Array(46 + name.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, file.data.length, true);
    cv.setUint32(24, file.data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cen.set(name, 46);
    central.push(cen);
    offset += local.length + file.data.length;
  }
  let centralSize = 0;
  for (const part of central) centralSize += part.length;
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + end.length);
  let cursor = 0;
  for (const part of [...parts, ...central, end]) {
    out.set(part, cursor);
    cursor += part.length;
  }
  return out;
}

function crc32(data: Uint8Array) {
  let crc = ~0;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i]!;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return ~crc >>> 0;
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
