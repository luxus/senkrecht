import { createFileRoute } from "@tanstack/react-router";
import { parse, type Font } from "opentype.js/dist/opentype.mjs";
import { useEffect, useMemo, useState } from "react";
import { Download, Moon, Search, Sun } from "lucide-react";
import { CATALOG, CATEGORIES, PRESETS, WEIGHTS, type Category } from "@/lib/catalog";
import { downloadFont, downloadSvg } from "@/lib/download";
import { blockViewBox, layoutText, warpFor, type Block, type LineStyle } from "@/lib/layout-text";
import { previewPathPrefix } from "@/lib/preview-path-prefix";

export const Route = createFileRoute("/")({ component: Home });

const faces = new Map<string, Promise<Font>>();

const MARK = "MARENA CUTZ\nMODERN BARBER";

function defaultStyle(index: number): LineStyle {
  if (index === 1) return { trackingEm: 0.46, size: 0.4, align: "center", leading: 0.9, weight: "100" };
  return { trackingEm: 0, size: 1, align: "left", leading: 0.7, weight: "100" };
}

function fitStyles(text: string, prev: LineStyle[]): LineStyle[] {
  const count = Math.min(6, Math.max(text.split("\n").length, 1));
  return Array.from({ length: count }, (_, i) => {
    const base = prev[i] ?? defaultStyle(i);
    const fallback = defaultStyle(i);
    return {
      trackingEm: base.trackingEm ?? fallback.trackingEm,
      size: base.size ?? fallback.size,
      align: base.align ?? fallback.align,
      leading: base.leading ?? fallback.leading,
      weight: base.weight ?? fallback.weight,
    };
  });
}

function loadFace(family: string, weight: string) {
  const key = `${family}@@${weight}`;
  let pending = faces.get(key);
  if (!pending) {
    const prefix =
      typeof window === "undefined"
        ? ""
        : (previewPathPrefix(window.location.hostname, window.location.pathname) ?? "");
    pending = fetch(`${prefix}/api/font?family=${encodeURIComponent(family)}&weight=${weight}`).then(
      async (res) => {
        if (!res.ok) throw new Error((await res.text()) || "Schrift nicht gefunden");
        return parse(await res.arrayBuffer());
      },
    );
    pending.catch(() => faces.delete(key));
    faces.set(key, pending);
  }
  return pending;
}

function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "Alle">("Alle");
  const [family, setFamily] = useState("Overpass");
  const [text, setText] = useState(MARK);
  const [lineStyles, setLineStyles] = useState<LineStyle[]>(() => fitStyles(MARK, []));
  const [compare, setCompare] = useState(true);
  const [night, setNight] = useState(true);
  const [copper, setCopper] = useState(true);
  const [fonts, setFonts] = useState<Record<string, Font>>({});
  const [missing, setMissing] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const styles = fitStyles(text, lineStyles);
  const weights = [...new Set(styles.map((style) => style.weight))];
  const weightKey = weights.join("|");

  useEffect(() => {
    let cancel = false;
    Promise.all(
      weights.map(async (weight) => {
        try {
          return [weight, await loadFace(family, weight)] as const;
        } catch (err) {
          return [weight, err instanceof Error ? err.message : "Schnitt fehlt"] as const;
        }
      }),
    ).then((entries) => {
      if (cancel) return;
      const fail: Record<string, string> = {};
      const ok: Record<string, Font> = {};
      for (const [weight, value] of entries) {
        const key = `${family}@@${weight}`;
        if (typeof value === "string") fail[key] = value;
        else ok[key] = value;
      }
      setFonts((prev) => ({ ...prev, ...ok }));
      setMissing((prev) => {
        const next = { ...prev };
        for (const weight of weights) {
          const key = `${family}@@${weight}`;
          if (fail[key]) next[key] = fail[key];
          else delete next[key];
        }
        return next;
      });
      setError(Object.keys(ok).length ? "" : (Object.values(fail)[0] ?? "Schrift nicht gefunden"));
    });
    return () => {
      cancel = true;
    };
  }, [family, weightKey]);

  const fontMap = useMemo(() => {
    const map = new Map<string, Font>();
    for (const weight of weights) {
      const font = fonts[`${family}@@${weight}`];
      if (font) map.set(weight, font);
    }
    return map;
  }, [fonts, family, weightKey]);
  const waiting = weights.some((weight) => !fontMap.has(weight) && !missing[`${family}@@${weight}`]);
  const phase = waiting ? "loading" : fontMap.size ? "ready" : "error";

  const sample = text.trim() ? text : " ";
  const warped = useMemo(
    () => (fontMap.size ? layoutText(fontMap, sample, styles, true) : null),
    [fontMap, sample, lineStyles, text],
  );
  const plain = useMemo(
    () => (fontMap.size && compare ? layoutText(fontMap, sample, styles, false) : null),
    [fontMap, sample, lineStyles, text, compare],
  );
  const firstFont = fontMap.get(styles[0]?.weight ?? "100") ?? fontMap.values().next().value;
  const warp = firstFont ? warpFor(firstFont) : null;
  const aCount = (text.match(/A/g) ?? []).length;
  const refWidth = Math.max(warped?.width ?? 1, plain?.width ?? 1);

  const q = query.trim().toLowerCase();
  const list = CATALOG.filter(
    (face) =>
      (category === "Alle" || face.category === category) &&
      face.family.toLowerCase().includes(q),
  );
  const custom = query.trim();
  const known = CATALOG.some((face) => face.family.toLowerCase() === custom.toLowerCase());

  function pickFamily(next: string) {
    const clean = next.trim();
    if (!clean) return;
    setFamily(clean);
    setNote("");
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-line lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:border-r lg:border-b-0">
        <header className="flex items-center gap-3 px-4 pt-4 pb-3 lg:px-5 lg:pt-6">
          <Mark className="h-9 w-9 shrink-0 text-ink" />
          <div>
            <p className="font-display text-2xl leading-none tracking-tight">Senkrecht</p>
            <p className="mt-1 text-sm text-muted">Großes A, oben nach rechts geschert.</p>
          </div>
        </header>

        <form
          className="px-4 pb-3 lg:px-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!custom) return;
            const hit = CATALOG.find((face) => face.family.toLowerCase() === custom.toLowerCase());
            pickFamily(hit?.family ?? custom);
          }}
        >
          <label className="relative block">
            <span className="sr-only">Schrift suchen</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Schrift suchen"
              className="h-11 w-full rounded-full border border-line bg-sheet pr-4 pl-10 text-sm outline-none"
            />
          </label>
        </form>

        <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:px-5">
          <Chip active={category === "Alle"} onClick={() => setCategory("Alle")}>
            Alle
          </Chip>
          {CATEGORIES.map((item) => (
            <Chip key={item} active={category === item} onClick={() => setCategory(item)}>
              {item}
            </Chip>
          ))}
        </div>

        <ul className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:px-3 lg:pb-6">
          {!known && custom ? (
            <li className="shrink-0 lg:px-2">
              <button
                type="button"
                onClick={() => pickFamily(custom)}
                className="min-h-11 rounded-full border border-copper px-4 text-left text-sm text-copper lg:w-full lg:rounded-lg"
              >
                „{custom}“ von Google Fonts laden
              </button>
            </li>
          ) : null}
          {list.map((face) => {
            const active = face.family === family;
            return (
              <li key={face.family} className="shrink-0 lg:px-1">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickFamily(face.family)}
                  className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-full px-4 text-left text-sm lg:rounded-lg ${
                    active ? "bg-ink text-paper" : "text-ink hover:bg-sheet"
                  }`}
                >
                  <span className="whitespace-nowrap">{face.family}</span>
                  <span className={active ? "text-paper/70" : "text-muted"}>{face.category}</span>
                </button>
              </li>
            );
          })}
          {list.length === 0 && !custom ? (
            <li className="px-4 text-sm text-muted">Keine Schrift dazu.</li>
          ) : null}
        </ul>
      </aside>

      <main className="min-w-0 px-4 py-4 lg:px-8 lg:py-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={compare}
              onClick={() => setCompare((value) => !value)}
              className={`min-h-11 rounded-full px-4 text-sm ${compare ? "bg-ink text-paper" : "bg-sheet text-ink"}`}
            >
              Vergleich
            </button>
            <button
              type="button"
              aria-pressed={night}
              onClick={() => setNight((value) => !value)}
              className="flex min-h-11 items-center gap-2 rounded-full bg-sheet px-4 text-sm"
            >
              {night ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {night ? "Nacht" : "Papier"}
            </button>
          </div>
        </div>

        <section
          className={`mt-4 rounded-3xl border px-5 py-6 lg:px-10 lg:py-10 ${
            night ? "border-paper/15 bg-ink text-paper" : "border-line bg-sheet text-ink"
          }`}
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 text-xs tracking-widest uppercase">
            <span className={night ? "text-paper/60" : "text-muted"}>
              {family}
            </span>
            <span className="text-copper">
              {warp ? `${aCount} A lotrecht` : phase === "ready" ? "A bleibt original" : "lädt"}
            </span>
          </div>

          {phase === "error" ? (
            <p className="font-display text-3xl text-copper">{error}</p>
          ) : phase === "loading" || !warped ? (
            <p className="font-display text-4xl">Lädt {family}…</p>
          ) : (
            <Specimen
              block={warped}
              refWidth={refWidth}
              copper={copper}
              label={`${text}, rechtes Bein des A senkrecht`}
            />
          )}

          {compare && plain && phase === "ready" ? (
            <div className={`mt-8 border-t pt-5 ${night ? "border-paper/15 text-paper/45" : "border-line text-muted"}`}>
              <p className="mb-3 text-xs tracking-widest uppercase">Original</p>
              <Specimen block={plain} refWidth={refWidth} copper={false} label={`${text}, original`} />
            </div>
          ) : null}
        </section>

        <div className="mt-4 flex flex-col gap-2">
          {styles.map((style, index) => (
            <LineTune
              key={index}
              index={index}
              preview={(text.split("\n")[index] ?? "").trim() || "leer"}
              style={style}
              problem={missing[`${family}@@${style.weight}`]}
              onChange={(next) =>
                setLineStyles((prev) => {
                  const copy = fitStyles(text, prev);
                  copy[index] = next;
                  return copy;
                })
              }
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={copper}
            onClick={() => setCopper((value) => !value)}
            className={`min-h-11 rounded-full px-4 text-sm ${copper ? "bg-copper text-paper" : "bg-sheet text-ink"}`}
          >
            Zweite Zeile Kupfer
          </button>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setText(preset.text);
                setLineStyles((prev) => fitStyles(preset.text, prev));
              }}
              className="min-h-11 rounded-full bg-sheet px-4 text-sm"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="sr-only">Text</span>
          <textarea
            value={text}
            onChange={(event) => {
              const next = event.target.value.slice(0, 280);
              setText(next);
              setLineStyles((prev) => fitStyles(next, prev));
            }}
            rows={3}
            spellCheck={false}
            className="w-full resize-y rounded-2xl border border-line bg-sheet px-4 py-3 text-base leading-relaxed outline-none"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!fontMap.size || phase !== "ready"}
            onClick={() => fontMap.size && downloadSvg(fontMap, sample, styles, night, copper)}
            className="flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm text-paper disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            SVG
          </button>
          <button
            type="button"
            disabled={!fontMap.size || !warp || phase !== "ready"}
            onClick={() => {
              setNote("");
              try {
                const seen = new Set<string>();
                for (const style of styles) {
                  if (seen.has(style.weight)) continue;
                  seen.add(style.weight);
                  const face = fontMap.get(style.weight);
                  if (face) downloadFont(face, style.weight);
                }
              } catch (err) {
                setNote(err instanceof Error ? err.message : "Export fehlgeschlagen");
              }
            }}
            className="flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Font
          </button>
        </div>
        <p className="mt-3 max-w-xl text-sm text-muted">
          {note ||
            (warp
              ? "Kleinbuchstaben und Umlaute bleiben original. Stehen mehrere Schnitte im Text, lädt der Font-Knopf jeden davon."
              : "Handschriften und sehr runde A ohne klaren rechten Balken bleiben original.")}
        </p>
      </main>
    </div>
  );
}

function Specimen({
  block,
  refWidth,
  copper,
  label,
}: {
  block: Block;
  refWidth: number;
  copper: boolean;
  label: string;
}) {
  const pad = block.em * 0.08;
  const vb = blockViewBox(block, pad);
  const pct = Math.min(100, Math.max(12, (Math.max(block.width, 1) / refWidth) * 100));
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      role="img"
      aria-label={label}
      className="block h-auto max-w-full"
      style={{ width: `${pct}%` }}
    >
      <g transform="scale(1,-1)">
        {block.lines.map((line, i) => (
          <g
            key={i}
            transform={`translate(${line.shift} ${line.baseline}) scale(${line.scale})`}
            fill="currentColor"
            className={i === 1 && copper ? "text-copper" : undefined}
          >
            {line.glyphs.map((glyph, j) => (
              <path key={j} d={glyph.d} transform={`translate(${glyph.x} 0)`} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}

function LineTune({
  index,
  preview,
  style,
  problem,
  onChange,
}: {
  index: number;
  preview: string;
  style: LineStyle;
  problem?: string;
  onChange: (next: LineStyle) => void;
}) {
  const track = Math.round(style.trackingEm * 1000);
  const leading = Math.round(style.leading * 100);
  return (
    <div className="rounded-2xl border border-line bg-sheet px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs tracking-widest text-muted uppercase">Zeile {index + 1}</span>
        <span className="min-w-0 flex-1 truncate text-sm">{preview}</span>
        <div className="flex rounded-full bg-paper p-0.5">
          {(
            [
              ["left", "Links"],
              ["center", "Mitte"],
              ["right", "Rechts"],
            ] as const
          ).map(([align, label]) => (
            <button
              key={align}
              type="button"
              aria-pressed={style.align === align}
              onClick={() => onChange({ ...style, align })}
              className={`min-h-9 rounded-full px-3 text-sm ${
                style.align === align ? "bg-ink text-paper" : "text-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {WEIGHTS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={style.weight === item}
            onClick={() => onChange({ ...style, weight: item })}
            className={`min-h-9 min-w-9 rounded-full px-2 text-sm tabular-nums ${
              style.weight === item ? "bg-ink text-paper" : "text-muted"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      {problem ? <p className="mt-2 text-sm text-copper">{problem}</p> : null}
      <label className="mt-3 flex items-center gap-3 text-sm text-muted">
        <span className="w-32 shrink-0 tabular-nums">Größe {Math.round(style.size * 100)}</span>
        <input
          type="range"
          min={15}
          max={160}
          value={Math.round(style.size * 100)}
          aria-label={`Größe Zeile ${index + 1}`}
          onChange={(event) => onChange({ ...style, size: Number(event.target.value) / 100 })}
        />
      </label>
      <label className="mt-1 flex items-center gap-3 text-sm text-muted">
        <span className="w-32 shrink-0 tabular-nums">
          Laufweite {track >= 0 ? "+" : ""}
          {track}
        </span>
        <input
          type="range"
          min={-80}
          max={900}
          value={track}
          aria-label={`Laufweite Zeile ${index + 1}`}
          onChange={(event) => onChange({ ...style, trackingEm: Number(event.target.value) / 1000 })}
        />
      </label>
      <label className="mt-1 flex items-center gap-3 text-sm text-muted">
        <span className="w-32 shrink-0 tabular-nums">Zeilenhöhe {leading}</span>
        <input
          type="range"
          min={28}
          max={160}
          value={leading}
          aria-label={`Zeilenhöhe Zeile ${index + 1}`}
          onChange={(event) => onChange({ ...style, leading: Number(event.target.value) / 100 })}
        />
      </label>
    </div>
  );
}
function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-3 text-sm ${active ? "bg-copper text-paper" : "text-muted"}`}
    >
      {children}
    </button>
  );
}

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path fill="currentColor" d="M5.2 28.5 14.2 5.2h3.7V28.5h-3.5V16.2H9.1L5.2 28.5Z" />
    </svg>
  );
}
