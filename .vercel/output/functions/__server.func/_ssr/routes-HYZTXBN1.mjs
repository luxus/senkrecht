import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Download, i as Moon, n as Sun, r as Search } from "../_libs/lucide-react.mjs";
import { n as previewPathPrefix } from "./router--wOjvyFJ.mjs";
import { n as path_default, t as parseBuffer } from "../_libs/opentype.js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-HYZTXBN1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATALOG = [
	{
		family: "Overpass",
		category: "Grotesk"
	},
	{
		family: "Inter",
		category: "Grotesk"
	},
	{
		family: "Roboto",
		category: "Grotesk"
	},
	{
		family: "Manrope",
		category: "Grotesk"
	},
	{
		family: "DM Sans",
		category: "Grotesk"
	},
	{
		family: "Source Sans 3",
		category: "Grotesk"
	},
	{
		family: "Work Sans",
		category: "Grotesk"
	},
	{
		family: "Nunito Sans",
		category: "Grotesk"
	},
	{
		family: "Figtree",
		category: "Grotesk"
	},
	{
		family: "IBM Plex Sans",
		category: "Grotesk"
	},
	{
		family: "Barlow",
		category: "Grotesk"
	},
	{
		family: "Archivo",
		category: "Grotesk"
	},
	{
		family: "Karla",
		category: "Grotesk"
	},
	{
		family: "Public Sans",
		category: "Grotesk"
	},
	{
		family: "Outfit",
		category: "Geometrisch"
	},
	{
		family: "Montserrat",
		category: "Geometrisch"
	},
	{
		family: "Poppins",
		category: "Geometrisch"
	},
	{
		family: "Josefin Sans",
		category: "Geometrisch"
	},
	{
		family: "Space Grotesk",
		category: "Geometrisch"
	},
	{
		family: "Syne",
		category: "Geometrisch"
	},
	{
		family: "Unbounded",
		category: "Geometrisch"
	},
	{
		family: "Raleway",
		category: "Geometrisch"
	},
	{
		family: "Urbanist",
		category: "Geometrisch"
	},
	{
		family: "Jost",
		category: "Geometrisch"
	},
	{
		family: "Sora",
		category: "Geometrisch"
	},
	{
		family: "League Spartan",
		category: "Geometrisch"
	},
	{
		family: "Playfair Display",
		category: "Serif"
	},
	{
		family: "Fraunces",
		category: "Serif"
	},
	{
		family: "Bodoni Moda",
		category: "Serif"
	},
	{
		family: "Libre Baskerville",
		category: "Serif"
	},
	{
		family: "Cinzel",
		category: "Serif"
	},
	{
		family: "EB Garamond",
		category: "Serif"
	},
	{
		family: "Lora",
		category: "Serif"
	},
	{
		family: "Newsreader",
		category: "Serif"
	},
	{
		family: "Cormorant Garamond",
		category: "Serif"
	},
	{
		family: "Spectral",
		category: "Serif"
	},
	{
		family: "Bebas Neue",
		category: "Display"
	},
	{
		family: "Anton",
		category: "Display"
	},
	{
		family: "Oswald",
		category: "Display"
	},
	{
		family: "Staatliches",
		category: "Display"
	},
	{
		family: "Archivo Black",
		category: "Display"
	},
	{
		family: "Teko",
		category: "Display"
	},
	{
		family: "Big Shoulders Display",
		category: "Display"
	},
	{
		family: "Russo One",
		category: "Display"
	}
];
var CATEGORIES = [
	"Grotesk",
	"Geometrisch",
	"Serif",
	"Display"
];
var WEIGHTS = [
	"300",
	"400",
	"500",
	"600",
	"700",
	"800",
	"900"
];
var PRESETS = [
	{
		id: "mark",
		label: "Wordmark",
		text: "MARENACUTZ\nMODERN BARBER"
	},
	{
		id: "alpha",
		label: "Alphabet",
		text: "ABCDEFGHIJKLM\nNOPQRSTUVWXYZ"
	},
	{
		id: "satz",
		label: "Satz",
		text: "AM ANFANG WAR DAS Ä"
	},
	{
		id: "probe",
		label: "Probe",
		text: "AVALANCHE\nHAMBURGEVONS"
	}
];
function verticalizeA(commands, advanceWidth) {
	const all = flatten(commands, 10);
	if (!all.length) return null;
	const accents = splitAccents(all);
	const contours = all.filter((c) => !accents.includes(c));
	if (!contours.length) return null;
	let fullMaxX = -Infinity;
	for (const c of all) for (const p of c) if (p.x > fullMaxX) fullMaxX = p.x;
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const c of contours) for (const p of c) {
		if (p.x < minX) minX = p.x;
		if (p.y < minY) minY = p.y;
		if (p.x > maxX) maxX = p.x;
		if (p.y > maxY) maxY = p.y;
	}
	const height = maxY - minY;
	const width = maxX - minX;
	if (!(height > 8) || !(width > 8)) return null;
	const samples = [];
	const steps = 140;
	for (let i = 1; i < steps; i++) {
		const y = minY + height * i / steps;
		const runs = runsAt(contours, y);
		if (runs.length < 2) continue;
		const right = runs[runs.length - 1];
		if (right.w > width * .46 || right.w < width * .015) continue;
		if (right.l < minX + width * .28) continue;
		samples.push({
			y,
			inner: right.l,
			outer: right.r
		});
	}
	if (samples.length < 10) return null;
	const ys = samples.map((s) => s.y).sort((a, b) => a - b);
	const yLo = ys[Math.floor(ys.length * .12)];
	const yHi = ys[Math.floor(ys.length * .88)];
	const mid = samples.filter((s) => s.y >= yLo && s.y <= yHi);
	const fitSrc = mid.length >= 6 ? mid : samples;
	const outerLine = fitLine(fitSrc.map((s) => ({
		y: s.y,
		x: s.outer
	})));
	const innerLine = fitLine(fitSrc.map((s) => ({
		y: s.y,
		x: s.inner
	})));
	const widths = fitSrc.map((s) => s.outer - s.inner).filter((w) => w > 0).sort((a, b) => a - b);
	const stemWidth = widths[Math.floor(widths.length / 2)];
	if (stemWidth == null || !(stemWidth > 1)) return null;
	const yTop = Math.max(...fitSrc.map((s) => s.y));
	const targetOuter = outerLine.a + outerLine.b * yTop;
	const targetInner = targetOuter - stemWidth;
	if (!(targetOuter > targetInner)) return null;
	const slop = Math.max(stemWidth * .22, 6);
	const warpX = (x, y) => {
		const inner = innerLine.a + innerLine.b * y;
		const outer = outerLine.a + outerLine.b * y;
		const span = outer - inner;
		if (!(span > .5)) return x;
		if (x < inner - slop) return x;
		if (x >= outer) return x + (targetOuter - outer);
		const t = Math.min(1, Math.max(0, (x - inner) / span));
		return targetInner + t * stemWidth;
	};
	const warped = contours.map((c) => c.map((p) => ({
		x: warpX(p.x, p.y),
		y: p.y
	})));
	if (rightSpan(warped, minY + height * .16, minY + height * .9) > Math.max(8, stemWidth * .2)) return null;
	let bodyMax = -Infinity;
	let bodyMin = Infinity;
	for (const c of warped) for (const p of c) {
		if (p.x > bodyMax) bodyMax = p.x;
		if (p.x < bodyMin) bodyMin = p.x;
	}
	const oldMid = (minX + maxX) / 2;
	const shift = (Math.min(bodyMin, minX) + bodyMax) / 2 - oldMid;
	const movedAccents = accents.map((c) => c.map((p) => ({
		x: p.x + shift,
		y: p.y
	})));
	let nMaxX = bodyMax;
	for (const c of movedAccents) for (const p of c) if (p.x > nMaxX) nMaxX = p.x;
	const rightBearing = advanceWidth - fullMaxX;
	const advance = Math.max(1, Math.round(nMaxX + rightBearing));
	return {
		contours: warped.concat(movedAccents),
		advance,
		stemWidth
	};
}
function splitAccents(contours) {
	let minY = Infinity;
	let maxY = -Infinity;
	const boxes = contours.map((c) => {
		let y0 = Infinity;
		let y1 = -Infinity;
		for (const p of c) {
			if (p.y < y0) y0 = p.y;
			if (p.y > y1) y1 = p.y;
			if (p.y < minY) minY = p.y;
			if (p.y > maxY) maxY = p.y;
		}
		return {
			y0,
			y1
		};
	});
	const height = maxY - minY;
	if (!(height > 8)) return [];
	const accents = [];
	contours.forEach((c, i) => {
		const b = boxes[i];
		const tall = b.y1 - b.y0;
		if (b.y0 > minY + height * .72 && tall < height * .34) accents.push(c);
	});
	return accents;
}
function rightSpan(contours, y0, y1) {
	const xs = [];
	for (let i = 0; i < 10; i++) {
		const y = y0 + (y1 - y0) * i / 9;
		let best = -Infinity;
		for (const poly of contours) {
			const n = poly.length;
			for (let k = 0; k < n; k++) {
				const a = poly[k];
				const b = poly[(k + 1) % n];
				if (a.y <= y && b.y > y || b.y <= y && a.y > y) {
					const t = (y - a.y) / (b.y - a.y);
					const x = a.x + t * (b.x - a.x);
					if (x > best) best = x;
				}
			}
		}
		if (Number.isFinite(best)) xs.push(best);
	}
	if (xs.length < 6) return Infinity;
	return Math.max(...xs) - Math.min(...xs);
}
function fitLine(pts) {
	const n = pts.length;
	let sy = 0;
	let sx = 0;
	let syy = 0;
	let sxy = 0;
	for (const p of pts) {
		sy += p.y;
		sx += p.x;
		syy += p.y * p.y;
		sxy += p.y * p.x;
	}
	const denom = n * syy - sy * sy;
	if (Math.abs(denom) < .001) return {
		a: sx / n,
		b: 0
	};
	const b = (n * sxy - sy * sx) / denom;
	return {
		a: (sx - b * sy) / n,
		b
	};
}
function runsAt(contours, y) {
	const hits = [];
	for (const poly of contours) {
		const n = poly.length;
		for (let i = 0; i < n; i++) {
			const a = poly[i];
			const b = poly[(i + 1) % n];
			if (a.y === b.y) continue;
			if (a.y <= y && b.y > y || b.y <= y && a.y > y) {
				const t = (y - a.y) / (b.y - a.y);
				hits.push({
					x: a.x + t * (b.x - a.x),
					dir: b.y > a.y ? 1 : -1
				});
			}
		}
	}
	hits.sort((p, q) => p.x - q.x);
	const runs = [];
	let wind = 0;
	let start = null;
	for (const h of hits) {
		const prev = wind;
		wind += h.dir;
		if (prev === 0 && wind !== 0) start = h.x;
		else if (prev !== 0 && wind === 0 && start != null) {
			if (h.x - start > .4) runs.push({
				l: start,
				r: h.x,
				w: h.x - start
			});
			start = null;
		}
	}
	return runs;
}
function flatten(cmds, steps) {
	const contours = [];
	let cur = [];
	let cx = 0;
	let cy = 0;
	let sx = 0;
	let sy = 0;
	const push = (x, y) => cur.push({
		x,
		y
	});
	const quad = (x0, y0, x1, y1, x2, y2) => {
		for (let i = 1; i <= steps; i++) {
			const t = i / steps;
			const m = 1 - t;
			push(m * m * x0 + 2 * m * t * x1 + t * t * x2, m * m * y0 + 2 * m * t * y1 + t * t * y2);
		}
	};
	const cube = (x0, y0, x1, y1, x2, y2, x3, y3) => {
		for (let i = 1; i <= steps; i++) {
			const t = i / steps;
			const m = 1 - t;
			push(m * m * m * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x3, m * m * m * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y3);
		}
	};
	for (const cmd of cmds) if (cmd.type === "M" && cmd.x != null && cmd.y != null) {
		if (cur.length) contours.push(cur);
		cur = [{
			x: cmd.x,
			y: cmd.y
		}];
		cx = sx = cmd.x;
		cy = sy = cmd.y;
	} else if (cmd.type === "L" && cmd.x != null && cmd.y != null) {
		push(cmd.x, cmd.y);
		cx = cmd.x;
		cy = cmd.y;
	} else if (cmd.type === "Q" && cmd.x != null && cmd.y != null && cmd.x1 != null && cmd.y1 != null) {
		quad(cx, cy, cmd.x1, cmd.y1, cmd.x, cmd.y);
		cx = cmd.x;
		cy = cmd.y;
	} else if (cmd.type === "C" && cmd.x != null && cmd.y != null && cmd.x1 != null && cmd.y1 != null && cmd.x2 != null && cmd.y2 != null) {
		cube(cx, cy, cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
		cx = cmd.x;
		cy = cmd.y;
	} else if (cmd.type === "Z") {
		if (cur.length) contours.push(cur);
		cur = [];
		cx = sx;
		cy = sy;
	}
	if (cur.length) contours.push(cur);
	return contours.filter((c) => c.length > 2);
}
var A_CHARS$1 = /* @__PURE__ */ new Set([
	"A",
	"À",
	"Á",
	"Â",
	"Ã",
	"Ä",
	"Å",
	"Ā",
	"Ă",
	"Ą"
]);
var cache = /* @__PURE__ */ new WeakMap();
function warpFor(font, ch = "A") {
	let map = cache.get(font);
	if (!map) {
		map = /* @__PURE__ */ new Map();
		cache.set(font, map);
	}
	const hit = map.get(ch);
	if (hit !== void 0) return hit;
	const glyph = font.charToGlyph(ch);
	const warp = A_CHARS$1.has(ch) && glyph.unicode ? verticalizeA(glyph.path.commands, glyph.advanceWidth || 0) : null;
	map.set(ch, warp);
	return warp;
}
function pathD(commands, dx) {
	let d = "";
	for (const c of commands) if (c.type === "M" && c.x != null && c.y != null) d += `M${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
	else if (c.type === "L" && c.x != null && c.y != null) d += `L${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
	else if (c.type === "Q" && c.x != null && c.y != null && c.x1 != null && c.y1 != null) d += `Q${(c.x1 + dx).toFixed(1)} ${c.y1.toFixed(1)} ${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
	else if (c.type === "C" && c.x != null && c.y != null && c.x1 != null && c.y1 != null && c.x2 != null && c.y2 != null) d += `C${(c.x1 + dx).toFixed(1)} ${c.y1.toFixed(1)} ${(c.x2 + dx).toFixed(1)} ${c.y2.toFixed(1)} ${(c.x + dx).toFixed(1)} ${c.y.toFixed(1)}`;
	else if (c.type === "Z") d += "Z";
	return d;
}
function contourD(contours, dx) {
	let d = "";
	for (const c of contours) {
		c.forEach((p, i) => {
			d += `${i === 0 ? "M" : "L"}${(p.x + dx).toFixed(1)} ${p.y.toFixed(1)}`;
		});
		d += "Z";
	}
	return d;
}
function layoutText(font, text, trackingEm, warpA) {
	const track = trackingEm * font.unitsPerEm;
	const rawLines = text.split("\n").slice(0, 6);
	const lines = [];
	let minX = 0;
	let minY = 0;
	let maxX = 0;
	let maxY = 0;
	const lineHeight = font.unitsPerEm * 1.05;
	rawLines.forEach((line, lineIndex) => {
		const glyphs = [];
		let x = 0;
		const yShift = -lineIndex * lineHeight;
		for (const ch of Array.from(line).slice(0, 80)) {
			if (ch === " ") {
				const sp = font.charToGlyph(" ");
				x += (sp.advanceWidth || font.unitsPerEm * .33) + track;
				continue;
			}
			const glyph = font.charToGlyph(ch);
			const shaped = warpA && A_CHARS$1.has(ch) ? warpFor(font, ch) : null;
			const d = shaped ? contourD(shaped.contours, 0) : pathD(glyph.path.commands, 0);
			if (d) glyphs.push({
				d,
				x
			});
			const adv = shaped ? shaped.advance : glyph.advanceWidth || font.unitsPerEm * .5;
			const box = glyph.getBoundingBox();
			const gMinX = (Number.isFinite(box.x1) ? box.x1 : 0) + x;
			const gMaxX = (shaped ? shaped.advance : Number.isFinite(box.x2) ? box.x2 : adv) + x;
			const gMinY = (Number.isFinite(box.y1) ? box.y1 : 0) + yShift;
			const gMaxY = (Number.isFinite(box.y2) ? box.y2 : font.ascender) + yShift;
			if (gMinX < minX) minX = gMinX;
			if (gMaxX > maxX) maxX = gMaxX;
			if (gMinY < minY) minY = gMinY;
			if (gMaxY > maxY) maxY = gMaxY;
			x += Math.max(adv + track, font.unitsPerEm * .08);
		}
		if (x > maxX) maxX = x;
		lines.push({
			glyphs,
			width: x
		});
	});
	const width = Math.max(...lines.map((l) => l.width), 1);
	if (!Number.isFinite(minY)) minY = font.descender;
	if (!Number.isFinite(maxY) || maxY <= minY) maxY = font.ascender;
	return {
		lines,
		width,
		minX,
		minY,
		maxX,
		maxY
	};
}
function blockViewBox(block, pad) {
	const left = Math.min(block.minX, 0);
	const right = Math.max(block.maxX, block.width, 1);
	return {
		x: left - pad,
		y: -(block.maxY + pad),
		w: right - left + pad * 2,
		h: Math.max(block.maxY - block.minY, 1) + pad * 2
	};
}
var A_CHARS = [
	"A",
	"À",
	"Á",
	"Â",
	"Ã",
	"Ä",
	"Å",
	"Ā",
	"Ă",
	"Ą"
];
function token(name, fallback) {
	if (typeof document === "undefined") return fallback;
	return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}
function save(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function downloadSvg(font, text, trackingEm, night, copper) {
	const block = layoutText(font, text, trackingEm, true);
	const vb = blockViewBox(block, font.unitsPerEm * .08);
	const lineHeight = font.unitsPerEm * 1.05;
	const ink = night ? token("--color-paper", "#efeae2") : token("--color-ink", "#1c1915");
	const accent = token("--color-copper", "#c15a34");
	const bg = night ? token("--color-ink", "#1c1915") : token("--color-sheet", "#f7f4ee");
	const groups = block.lines.map((line, i) => {
		const fill = i === 1 && copper ? accent : ink;
		const paths = line.glyphs.map((g) => `<path d="${g.d}" transform="translate(${g.x.toFixed(1)} 0)"/>`).join("");
		return `<g fill="${fill}" transform="translate(0 ${(-i * lineHeight).toFixed(1)})">${paths}</g>`;
	}).join("");
	const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}" width="1600">
  <rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="${bg}"/>
  <g transform="scale(1,-1)">${groups}</g>
</svg>`;
	save(new Blob([svg], { type: "image/svg+xml" }), "senkrecht.svg");
}
function downloadFont(font, weight) {
	const edits = [];
	for (const ch of A_CHARS) {
		const warp = warpFor(font, ch);
		if (!warp) continue;
		const glyph = font.charToGlyph(ch);
		if (!glyph.unicode) continue;
		const path = new path_default();
		for (const contour of warp.contours) {
			contour.forEach((p, i) => i === 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y));
			path.close();
		}
		edits.push({
			glyph,
			path: glyph.path,
			adv: glyph.advanceWidth
		});
		glyph.path = path;
		glyph.advanceWidth = warp.advance;
	}
	if (!edits.length) throw new Error("Dieses A lässt sich nicht stellen.");
	const tables = font.tables;
	const saved = {
		gsub: tables.gsub,
		gpos: tables.gpos,
		gdef: tables.gdef,
		fvar: tables.fvar,
		gvar: tables.gvar,
		avar: tables.avar,
		cvar: tables.cvar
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
		for (const edit of edits) {
			edit.glyph.path = edit.path;
			edit.glyph.advanceWidth = edit.adv;
		}
		Object.assign(tables, saved);
	}
}
function stamp(font, weight) {
	const family = "Senkrecht";
	const full = `Senkrecht ${weight}`;
	const ps = `Senkrecht-${weight}`;
	for (const table of Object.values(font.names)) {
		if (!table) continue;
		const set = (key, value) => {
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
var faces = /* @__PURE__ */ new Map();
function loadFace(family, weight) {
	const key = `${family}@@${weight}`;
	let pending = faces.get(key);
	if (!pending) {
		const prefix = typeof window === "undefined" ? "" : previewPathPrefix(window.location.hostname, window.location.pathname) ?? "";
		pending = fetch(`${prefix}/api/font?family=${encodeURIComponent(family)}&weight=${weight}`).then(async (res) => {
			if (!res.ok) throw new Error(await res.text() || "Schrift nicht gefunden");
			return parseBuffer(await res.arrayBuffer());
		});
		pending.catch(() => faces.delete(key));
		faces.set(key, pending);
	}
	return pending;
}
function Home() {
	const [query, setQuery] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Alle");
	const [family, setFamily] = (0, import_react.useState)("Overpass");
	const [weight, setWeight] = (0, import_react.useState)("400");
	const [text, setText] = (0, import_react.useState)("MARENACUTZ\nMODERN BARBER");
	const [tracking, setTracking] = (0, import_react.useState)(0);
	const [compare, setCompare] = (0, import_react.useState)(true);
	const [night, setNight] = (0, import_react.useState)(true);
	const [copper, setCopper] = (0, import_react.useState)(true);
	const [font, setFont] = (0, import_react.useState)(null);
	const [phase, setPhase] = (0, import_react.useState)("loading");
	const [error, setError] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let cancel = false;
		setPhase("loading");
		setError("");
		loadFace(family, weight).then((next) => {
			if (cancel) return;
			setFont(next);
			setPhase("ready");
		}).catch((err) => {
			if (cancel) return;
			setPhase("error");
			setError(err instanceof Error ? err.message : "Schrift nicht gefunden");
		});
		return () => {
			cancel = true;
		};
	}, [family, weight]);
	const sample = text.trim() ? text : " ";
	const warped = (0, import_react.useMemo)(() => font ? layoutText(font, sample, tracking, true) : null, [
		font,
		sample,
		tracking
	]);
	const plain = (0, import_react.useMemo)(() => font && compare ? layoutText(font, sample, tracking, false) : null, [
		font,
		sample,
		tracking,
		compare
	]);
	const warp = font ? warpFor(font) : null;
	const aCount = (text.match(/A/g) ?? []).length;
	const refWidth = Math.max(warped?.width ?? 1, plain?.width ?? 1);
	const q = query.trim().toLowerCase();
	const list = CATALOG.filter((face) => (category === "Alle" || face.category === category) && face.family.toLowerCase().includes(q));
	const custom = query.trim();
	const known = CATALOG.some((face) => face.family.toLowerCase() === custom.toLowerCase());
	function pickFamily(next) {
		const clean = next.trim();
		if (!clean) return;
		setFamily(clean);
		setNote("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col border-b border-line lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:border-r lg:border-b-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center gap-3 px-4 pt-4 pb-3 lg:px-5 lg:pt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "h-9 w-9 shrink-0 text-ink" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl leading-none tracking-tight",
						children: "Senkrecht"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Großes A, rechter Balken lotrecht."
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
					className: "px-4 pb-3 lg:px-5",
					onSubmit: (event) => {
						event.preventDefault();
						if (!custom) return;
						pickFamily(CATALOG.find((face) => face.family.toLowerCase() === custom.toLowerCase())?.family ?? custom);
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Schrift suchen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "Schrift suchen",
								className: "h-11 w-full rounded-full border border-line bg-sheet pr-4 pl-10 text-sm outline-none"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 overflow-x-auto px-4 pb-3 lg:px-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						active: category === "Alle",
						onClick: () => setCategory("Alle"),
						children: "Alle"
					}), CATEGORIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						active: category === item,
						onClick: () => setCategory(item),
						children: item
					}, item))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:px-3 lg:pb-6",
					children: [
						!known && custom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "shrink-0 lg:px-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => pickFamily(custom),
								className: "min-h-11 rounded-full border border-copper px-4 text-left text-sm text-copper lg:w-full lg:rounded-lg",
								children: [
									"„",
									custom,
									"“ von Google Fonts laden"
								]
							})
						}) : null,
						list.map((face) => {
							const active = face.family === family;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "shrink-0 lg:px-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": active,
									onClick: () => pickFamily(face.family),
									className: `flex min-h-11 w-full items-center justify-between gap-3 rounded-full px-4 text-left text-sm lg:rounded-lg ${active ? "bg-ink text-paper" : "text-ink hover:bg-sheet"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "whitespace-nowrap",
										children: face.family
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: active ? "text-paper/70" : "text-muted",
										children: face.category
									})]
								})
							}, face.family);
						}),
						list.length === 0 && !custom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "px-4 text-sm text-muted",
							children: "Keine Schrift dazu."
						}) : null
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "min-w-0 px-4 py-4 lg:px-8 lg:py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [WEIGHTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": weight === item,
						onClick: () => setWeight(item),
						className: `min-h-11 min-w-11 rounded-full px-3 text-sm tabular-nums ${weight === item ? "bg-ink text-paper" : "bg-sheet text-ink"}`,
						children: item
					}, item)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": compare,
							onClick: () => setCompare((value) => !value),
							className: `min-h-11 rounded-full px-4 text-sm ${compare ? "bg-ink text-paper" : "bg-sheet text-ink"}`,
							children: "Vergleich"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": night,
							onClick: () => setNight((value) => !value),
							className: "flex min-h-11 items-center gap-2 rounded-full bg-sheet px-4 text-sm",
							children: [night ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-4 w-4" }), night ? "Nacht" : "Papier"]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-4 flex items-center gap-4 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0",
						children: [
							"Laufweite ",
							tracking >= 0 ? "+" : "",
							Math.round(tracking * 1e3)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "range",
						min: -40,
						max: 220,
						value: Math.round(tracking * 1e3),
						onChange: (event) => setTracking(Number(event.target.value) / 1e3)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: `mt-4 rounded-3xl border px-5 py-6 lg:px-10 lg:py-10 ${night ? "border-paper/15 bg-ink text-paper" : "border-line bg-sheet text-ink"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex flex-wrap items-baseline justify-between gap-2 text-xs tracking-widest uppercase",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: night ? "text-paper/60" : "text-muted",
								children: [
									family,
									" · ",
									weight
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-copper",
								children: warp ? `${aCount} A lotrecht` : phase === "ready" ? "A bleibt original" : "lädt"
							})]
						}),
						phase === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl text-copper",
							children: error
						}) : phase === "loading" || !font || !warped ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-4xl",
							children: [
								"Lädt ",
								family,
								"…"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Specimen, {
							font,
							block: warped,
							refWidth,
							copper,
							label: `${text}, rechtes Bein des A senkrecht`
						}),
						compare && plain && font && phase === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `mt-8 border-t pt-5 ${night ? "border-paper/15 text-paper/45" : "border-line text-muted"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-3 text-xs tracking-widest uppercase",
								children: "Original"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Specimen, {
								font,
								block: plain,
								refWidth,
								copper: false,
								label: `${text}, original`
							})]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": copper,
						onClick: () => setCopper((value) => !value),
						className: `min-h-11 rounded-full px-4 text-sm ${copper ? "bg-copper text-paper" : "bg-sheet text-ink"}`,
						children: "Zweite Zeile Kupfer"
					}), PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setText(preset.text),
						className: "min-h-11 rounded-full bg-sheet px-4 text-sm",
						children: preset.label
					}, preset.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-4 block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Text"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: text,
						onChange: (event) => setText(event.target.value.slice(0, 280)),
						rows: 3,
						spellCheck: false,
						className: "w-full resize-y rounded-2xl border border-line bg-sheet px-4 py-3 text-base leading-relaxed outline-none"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !font || phase !== "ready",
						onClick: () => font && downloadSvg(font, sample, tracking, night, copper),
						className: "flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm text-paper disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), "SVG"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !font || !warp || phase !== "ready",
						onClick: () => {
							if (!font) return;
							setNote("");
							try {
								downloadFont(font, weight);
							} catch (err) {
								setNote(err instanceof Error ? err.message : "Export fehlgeschlagen");
							}
						},
						className: "flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), "Font"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-xl text-sm text-muted",
					children: note || (warp ? "Kleinbuchstaben bleiben. Ä und Å bekommen denselben Balken, die Akzente bleiben sitzen." : "Handschriften und sehr runde A ohne klaren rechten Balken bleiben original.")
				})
			]
		})]
	});
}
function Specimen({ font, block, refWidth, copper, label }) {
	const vb = blockViewBox(block, font.unitsPerEm * .08);
	const lineHeight = font.unitsPerEm * 1.05;
	const pct = Math.min(100, Math.max(12, Math.max(block.width, 1) / refWidth * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}`,
		role: "img",
		"aria-label": label,
		className: "block h-auto max-w-full",
		style: { width: `${pct}%` },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			transform: "scale(1,-1)",
			children: block.lines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				transform: `translate(0 ${-i * lineHeight})`,
				fill: "currentColor",
				className: i === 1 && copper ? "text-copper" : void 0,
				children: line.glyphs.map((glyph, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: glyph.d,
					transform: `translate(${glyph.x} 0)`
				}, j))
			}, i))
		})
	});
}
function Chip({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": active,
		onClick,
		className: `min-h-11 shrink-0 rounded-full px-3 text-sm ${active ? "bg-copper text-paper" : "text-muted"}`,
		children
	});
}
function Mark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 32 32",
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "currentColor",
			d: "M5.2 28.5 14.2 5.2h3.7V28.5h-3.5V16.2H9.1L5.2 28.5Z"
		})
	});
}
//#endregion
export { Home as component };
