/** Capital A only: shear the whole glyph so the right stem stands vertical.
 *  Anchor is the bottom of the letter (the top moves right). Then shift
 *  back so the left edge stays where it was — the letter otherwise drifts. */

export type Cmd = {
  type: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
};

export type Pt = { x: number; y: number };

export type Warp = {
  commands: Cmd[];
  advance: number;
  stemWidth: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export function verticalizeA(commands: Cmd[], advanceWidth: number): Warp | null {
  const contours = flatten(commands, 10);
  if (!contours.length) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of contours) {
    for (const p of c) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }
  const height = maxY - minY;
  const width = maxX - minX;
  if (!(height > 8) || !(width > 8)) return null;

  const samples: { y: number; inner: number; outer: number }[] = [];
  const steps = 140;
  for (let i = 1; i < steps; i++) {
    const y = minY + (height * i) / steps;
    const runs = runsAt(contours, y);
    if (runs.length < 2) continue;
    const right = runs[runs.length - 1]!;
    if (right.w > width * 0.46 || right.w < width * 0.015) continue;
    if (right.l < minX + width * 0.28) continue;
    samples.push({ y, inner: right.l, outer: right.r });
  }
  if (samples.length < 10) return null;

  const ys = samples.map((s) => s.y).sort((a, b) => a - b);
  const yLo = ys[Math.floor(ys.length * 0.12)]!;
  const yHi = ys[Math.floor(ys.length * 0.88)]!;
  const mid = samples.filter((s) => s.y >= yLo && s.y <= yHi);
  const fitSrc = mid.length >= 6 ? mid : samples;

  const outerLine = fitLine(fitSrc.map((s) => ({ y: s.y, x: s.outer })));
  const widths = fitSrc
    .map((s) => s.outer - s.inner)
    .filter((w) => w > 0)
    .sort((a, b) => a - b);
  const stemWidth = widths[Math.floor(widths.length / 2)];
  if (stemWidth == null || !(stemWidth > 1)) return null;

  // x' = x + k * (y - minY): bottom of the box stays, top slides sideways.
  const k = -outerLine.b;
  if (!Number.isFinite(k) || Math.abs(k) > 1.4) return null;

  const sheared = contours.map((c) =>
    c.map((p) => ({ x: p.x + k * (p.y - minY), y: p.y })),
  );
  let shiftedMin = Infinity;
  for (const c of sheared) for (const p of c) if (p.x < shiftedMin) shiftedMin = p.x;
  const tx = minX - shiftedMin;

  const span = rightSpan(sheared, minY + height * 0.28, minY + height * 0.72, tx);
  if (span > Math.max(8, stemWidth * 0.22)) return null;

  const commandsOut = shearCommands(commands, k, minY, tx);
  const bounds = commandBounds(commandsOut);
  const rightBearing = advanceWidth - maxX;
  const advance = Math.max(1, Math.round(bounds.maxX + Math.max(rightBearing, 0)));
  return {
    commands: commandsOut,
    advance,
    stemWidth,
    minX: bounds.minX,
    minY: bounds.minY,
    maxX: bounds.maxX,
    maxY: bounds.maxY,
  };
}

function shearCommands(cmds: Cmd[], k: number, y0: number, tx: number): Cmd[] {
  const sx = (x: number, y: number) => x + k * (y - y0) + tx;
  return cmds.map((c) => {
    const n: Cmd = { type: c.type };
    if (c.x != null && c.y != null) {
      n.x = sx(c.x, c.y);
      n.y = c.y;
    }
    if (c.x1 != null && c.y1 != null) {
      n.x1 = sx(c.x1, c.y1);
      n.y1 = c.y1;
    }
    if (c.x2 != null && c.y2 != null) {
      n.x2 = sx(c.x2, c.y2);
      n.y2 = c.y2;
    }
    return n;
  });
}

function commandBounds(cmds: Cmd[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const take = (x?: number, y?: number) => {
    if (x == null || y == null) return;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };
  for (const c of cmds) {
    take(c.x, c.y);
    take(c.x1, c.y1);
    take(c.x2, c.y2);
  }
  return { minX, minY, maxX, maxY };
}

function rightSpan(contours: Pt[][], y0: number, y1: number, tx: number) {
  const xs: number[] = [];
  for (let i = 0; i < 10; i++) {
    const y = y0 + ((y1 - y0) * i) / 9;
    let best = -Infinity;
    for (const poly of contours) {
      const n = poly.length;
      for (let k = 0; k < n; k++) {
        const a = poly[k]!;
        const b = poly[(k + 1) % n]!;
        if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
          const t = (y - a.y) / (b.y - a.y);
          const x = a.x + t * (b.x - a.x) + tx;
          if (x > best) best = x;
        }
      }
    }
    if (Number.isFinite(best)) xs.push(best);
  }
  if (xs.length < 6) return Infinity;
  return Math.max(...xs) - Math.min(...xs);
}

function fitLine(pts: { y: number; x: number }[]) {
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
  if (Math.abs(denom) < 1e-3) return { a: sx / n, b: 0 };
  const b = (n * sxy - sy * sx) / denom;
  const a = (sx - b * sy) / n;
  return { a, b };
}

function runsAt(contours: Pt[][], y: number) {
  const hits: { x: number; dir: number }[] = [];
  for (const poly of contours) {
    const n = poly.length;
    for (let i = 0; i < n; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % n]!;
      if (a.y === b.y) continue;
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
        const t = (y - a.y) / (b.y - a.y);
        hits.push({ x: a.x + t * (b.x - a.x), dir: b.y > a.y ? 1 : -1 });
      }
    }
  }
  hits.sort((p, q) => p.x - q.x);
  const runs: { l: number; r: number; w: number }[] = [];
  let wind = 0;
  let start: number | null = null;
  for (const h of hits) {
    const prev = wind;
    wind += h.dir;
    if (prev === 0 && wind !== 0) start = h.x;
    else if (prev !== 0 && wind === 0 && start != null) {
      if (h.x - start > 0.4) runs.push({ l: start, r: h.x, w: h.x - start });
      start = null;
    }
  }
  return runs;
}

function flatten(cmds: Cmd[], steps: number): Pt[][] {
  const contours: Pt[][] = [];
  let cur: Pt[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const push = (x: number, y: number) => cur.push({ x, y });
  const quad = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number) => {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const m = 1 - t;
      push(m * m * x0 + 2 * m * t * x1 + t * t * x2, m * m * y0 + 2 * m * t * y1 + t * t * y2);
    }
  };
  const cube = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ) => {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const m = 1 - t;
      push(
        m * m * m * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x3,
        m * m * m * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y3,
      );
    }
  };
  for (const cmd of cmds) {
    if (cmd.type === "M" && cmd.x != null && cmd.y != null) {
      if (cur.length) contours.push(cur);
      cur = [{ x: cmd.x, y: cmd.y }];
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
    } else if (
      cmd.type === "C" &&
      cmd.x != null &&
      cmd.y != null &&
      cmd.x1 != null &&
      cmd.y1 != null &&
      cmd.x2 != null &&
      cmd.y2 != null
    ) {
      cube(cx, cy, cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
      cx = cmd.x;
      cy = cmd.y;
    } else if (cmd.type === "Z") {
      if (cur.length) contours.push(cur);
      cur = [];
      cx = sx;
      cy = sy;
    }
  }
  if (cur.length) contours.push(cur);
  return contours.filter((c) => c.length > 2);
}
