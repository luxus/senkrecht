import { createFileRoute, Link } from "@tanstack/react-router";
import { type Font } from "opentype.js/dist/opentype.mjs";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Download, Link2, Moon, Search, Star, Sun, Upload } from "lucide-react";
import { Specimen } from "@/components/specimen";
import { CATALOG, CATEGORIES, PRESETS, WEIGHTS, fontLinks, type Category } from "@/lib/catalog";
import { downloadFontZip, downloadSvg, senkrechtBytes, specimenPng, specimenSvg } from "@/lib/download";
import { draftFromQuery, draftText, draftToQuery, nearestWeight, type Draft } from "@/lib/draft-url";
import { favStamp, readFavs, writeFavs } from "@/lib/favorites";
import { fileWeight, loadCatalogFace, parseFontFile, probeFamily } from "@/lib/font-source";
import { layoutText, warpFor, type LineStyle } from "@/lib/layout-text";

export const Route = createFileRoute("/")({
  loader: ({ location }) => draftFromQuery(location.searchStr),
  component: Home,
});

const faces = new Map<string, Promise<Font>>();

const MARK = "MARENA CUTZ\nMODERN BARBER";

type BlindSection = {
  id: string;
  label: string;
  text: string;
  size: number;
  track: number;
  weight: string;
  on: boolean;
};

const BLIND: BlindSection[] = [
  { id: "h1", label: "Titel", text: "DER LETZTE KUNDE", size: 56, track: 0, weight: "700", on: true },
  { id: "h2", label: "Zwischentitel", text: "Eine kurze Geschichte aus dem Stuhl", size: 28, track: 0, weight: "500", on: true },
  {
    id: "text",
    label: "Text",
    text: "Herr Alder kam ohne Termin.\nAuf dem Kopf ein Hut, der seit 1987 dieselbe Meinung hatte.\nEr setzte sich in den ersten Stuhl, als gehöre ihm der Laden, und wollte nur die Spitzen.\nMarena schnitt. Der Hut blieb auf dem Knie. Alder schlief ein, bevor die Schere warm war.\nAls er aufwachte, war der Bart weg, der Hut noch da, und draussen regnete es genau richtig.\nEr liess den Hut da, als Anzahlung für das nächste Mal.",
    size: 16,
    track: 0,
    weight: "400",
    on: true,
  },
  { id: "fuss", label: "Fusszeile", text: "MARENA CUTZ  ·  Walk-ins, solange der Stuhl warm ist", size: 11, track: 0, weight: "400", on: true },
];

function defaultStyle(index: number): LineStyle {
  if (index === 1) return { trackingEm: 0.46, size: 0.4, align: "left", leading: 0.9, weight: "100" };
  return { trackingEm: 0, size: 1, align: "left", leading: 0.7, weight: "100" };
}

function fitStyles(text: string, prev: LineStyle[]): LineStyle[] {
  const count = Math.min(6, Math.max(text.split("\n").length, 1));
  const rows = Array.from({ length: count }, (_, i) => {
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
  const align = rows[0]?.align ?? "left";
  return rows.map((row) => ({ ...row, align }));
}

type UploadFace = { id: string; name: string; font: Font };

function loadFace(family: string, weight: string, uploads: UploadFace[]) {
  const uploaded = family.startsWith("upload:")
    ? uploads.find((item) => item.id === family.slice(7))
    : undefined;
  if (uploaded) return Promise.resolve(uploaded.font);
  const key = `${family}@@${weight}`;
  let pending = faces.get(key);
  if (!pending) {
    pending = loadCatalogFace(family, weight);
    pending.catch(() => faces.delete(key));
    faces.set(key, pending);
  }
  return pending;
}

function copyFallback(url: string) {
  const area = document.createElement("textarea");
  area.value = url;
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

function bytesOf(text: string) {
  const raw = new TextEncoder().encode(text);
  const buf = new ArrayBuffer(raw.byteLength);
  new Uint8Array(buf).set(raw);
  return buf;
}

function Home() {
  const loaded = Route.useLoaderData();
  const sharedFile = loaded.family.startsWith("datei:");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "Alle">("Alle");
  const [family, setFamily] = useState(sharedFile ? "Overpass" : loaded.family);
  const [text, setText] = useState(loaded.text);
  const [lineStyles, setLineStyles] = useState<LineStyle[]>(loaded.styles);
  const [compare, setCompare] = useState(loaded.compare);
  const [night, setNight] = useState(loaded.night);
  const [copper, setCopper] = useState(loaded.copper);
  const [fonts, setFonts] = useState<Record<string, Font>>({});
  const [uploads, setUploads] = useState<UploadFace[]>([]);
  const [missing, setMissing] = useState<Record<string, string>>({});
  const [cuts, setCuts] = useState<Record<string, boolean> | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState(sharedFile ? "Die hochgeladene Datei steckt nicht im Link." : "");
  const [copied, setCopied] = useState(false);
  const [packing, setPacking] = useState(false);
  const [favs, setFavs] = useState<ReturnType<typeof readFavs>>([]);
  const [favsReady, setFavsReady] = useState(false);
  const [showMark, setShowMark] = useState(true);
  const [showLines, setShowLines] = useState(true);
  const [showBlind, setShowBlind] = useState(false);
  const [blind, setBlind] = useState<BlindSection[]>(() => BLIND.map((section) => ({ ...section })));
  const skipUrl = useRef(false);

  const wishes = fitStyles(text, lineStyles);
  const openCuts = cuts ? WEIGHTS.filter((weight) => cuts[weight]) : null;
  const styles = wishes.map((style) =>
    openCuts && openCuts.length > 0 && !openCuts.some((weight) => weight === style.weight)
      ? { ...style, weight: nearestWeight(style.weight, openCuts) }
      : style,
  );
  const blindWeights = showBlind
    ? blind.map((section) =>
        openCuts && openCuts.length > 0 && !openCuts.some((weight) => weight === section.weight)
          ? nearestWeight(section.weight, openCuts)
          : section.weight,
      )
    : [];
  const weights = [...new Set([...styles.map((style) => style.weight), ...blindWeights])];
  const weightKey = weights.join("|");

  useEffect(() => {
    let cancel = false;
    Promise.all(
      weights.map(async (weight) => {
        try {
          return [weight, await loadFace(family, weight, uploads)] as const;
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
  }, [family, weightKey, uploads]);

  useEffect(() => {
    if (family.startsWith("upload:")) {
      const face = uploads.find((item) => item.id === family.slice(7));
      const weight = face ? fileWeight(face.font) : "400";
      setCuts(Object.fromEntries(WEIGHTS.map((item) => [item, item === weight])));
      return;
    }
    let cancel = false;
    setCuts(null);
    probeFamily(family).then((next) => {
      if (!cancel) setCuts(next);
    });
    return () => {
      cancel = true;
    };
  }, [family, uploads]);

  function draftNow(): Draft {
    const file = uploads.find((item) => `upload:${item.id}` === family);
    return {
      family: file ? `datei:${file.name}` : family,
      text,
      styles: wishes,
      night,
      copper,
      compare,
    };
  }

  function publishUrl() {
    const query = draftToQuery(draftNow());
    const next = `${window.location.pathname}?${query}`;
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(window.history.state, "", next);
    }
  }

  useEffect(() => {
    if (skipUrl.current) {
      skipUrl.current = false;
      return;
    }
    publishUrl();
  });

  useEffect(() => {
    function onPop() {
      const draft = draftFromQuery(window.location.search);
      skipUrl.current = true;
      const file = draft.family.startsWith("datei:");
      setFamily(file ? "Overpass" : draft.family);
      setText(draft.text);
      setLineStyles(draft.styles);
      setNight(draft.night);
      setCopper(draft.copper);
      setCompare(draft.compare);
      setNote(file ? "Die hochgeladene Datei steckt nicht im Link." : "");
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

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
    [fontMap, sample, styles],
  );
  const firstFont = fontMap.get(styles[0]?.weight ?? "100") ?? fontMap.values().next().value;
  const warp = firstFont ? warpFor(firstFont) : null;
  const refWidth = Math.max(warped?.width ?? 1, 1);
  const familyLabel = family.startsWith("upload:")
    ? (uploads.find((item) => item.id === family.slice(7))?.name ?? "Datei")
    : family;
  const saved = favs.some((item) => favStamp(item) === favStamp({ family, text, styles: wishes, copper }));

  useEffect(() => {
    setFavs(readFavs());
    setFavsReady(true);
  }, []);

  useEffect(() => {
    if (!favsReady) return;
    writeFavs(favs);
  }, [favs, favsReady]);

  function toggleFav() {
    setFavs((prev) => {
      const stamp = favStamp({ family, text, styles: wishes, copper });
      const hit = prev.find((item) => favStamp(item) === stamp);
      if (hit) return prev.filter((item) => item.id !== hit.id);
      return [...prev, { id: Date.now().toString(36), family, text, styles: wishes, copper }];
    });
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}?${draftToQuery(draftNow())}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      copyFallback(url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function savePack(weightsToPack: string[]) {
    setPacking(true);
    setNote("");
    try {
      const files: { name: string; data: ArrayBuffer }[] = [];
      for (const weight of weightsToPack) {
        const face = fonts[`${family}@@${weight}`] ?? (await loadFace(family, weight, uploads));
        files.push({ name: `Senkrecht-${weight}.otf`, data: senkrechtBytes(face, weight) });
      }
      const svg = specimenSvg(fontMap, sample, styles, night, copper);
      if (svg) files.push({ name: "entwurf.png", data: await specimenPng(svg) });
      const url = `${window.location.origin}${window.location.pathname}?${draftToQuery(draftNow())}`;
      files.push({ name: "entwurf.txt", data: bytesOf(draftText(draftNow(), url)) });
      downloadFontZip(files);
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Export fehlgeschlagen");
    } finally {
      setPacking(false);
    }
  }

  const everyCut = cuts ? WEIGHTS.filter((weight) => cuts[weight]) : weights;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="border-b border-line px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
        <header className="flex items-center gap-3 pb-4">
          <Mark className="h-9 w-9 shrink-0 text-ink" />
          <div>
            <p className="font-display text-2xl leading-none tracking-tight">Senkrecht</p>
            <p className="mt-1 text-sm text-muted">Großes A, oben nach rechts geschert.</p>
          </div>
        </header>
        <FontSelect
          family={family}
          query={query}
          category={category}
          uploads={uploads}
          onQuery={setQuery}
          onCategory={setCategory}
          onPick={(next) => {
            setFamily(next);
            setNote("");
          }}
        />
      </aside>

      <main className="min-w-0 px-4 py-4 lg:px-8 lg:py-6">
        {showMark || showBlind ? (
          <>
            <p className="mb-3 text-xs tracking-widest text-muted/50 uppercase">
              {familyLabel}
              {family.startsWith("upload:") ? null : (
                <>
                  {" · "}
                  <a href={fontLinks(family).google} target="_blank" rel="noreferrer" className="underline decoration-current/30 underline-offset-2">
                    Google Fonts
                  </a>
                  {" · "}
                  <a href={fontLinks(family).repo} target="_blank" rel="noreferrer" className="underline decoration-current/30 underline-offset-2">
                    Repo
                  </a>
                  {" · "}
                  <a href="fonts.json" className="underline decoration-current/30 underline-offset-2">
                    fonts.json
                  </a>
                </>
              )}
            </p>
            <section
              className={`overflow-x-auto rounded-3xl border px-5 py-8 lg:px-10 lg:py-12 ${
                night ? "border-paper/15 bg-ink text-paper" : "border-line bg-sheet text-ink"
              }`}
            >
              {phase === "error" ? (
                <p className="font-display text-3xl text-copper">{error}</p>
              ) : phase === "loading" || !warped ? (
                <p className="font-display text-4xl">Lädt {familyLabel}…</p>
              ) : (
                <>
                  {showMark ? (
                    <Specimen block={warped} refWidth={refWidth} px={100} copper={copper} label={`${text}, rechtes Bein des A senkrecht`} />
                  ) : null}
                  {showBlind ? (
                    <div className={showMark ? "mt-12" : ""}>
                      <Story fontMap={fontMap} cuts={openCuts} sections={blind} />
                    </div>
                  ) : null}
                </>
              )}
            </section>
          </>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={saved}
            onClick={toggleFav}
            className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm ${saved ? "bg-copper text-paper" : "bg-sheet text-ink"}`}
          >
            <Star className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            {saved ? "Gemerkt" : "Merken"}
          </button>
          <button
            type="button"
            aria-pressed={showMark}
            onClick={() => setShowMark((value) => !value)}
            className={`min-h-11 rounded-full px-4 text-sm ${showMark ? "bg-ink text-paper" : "bg-sheet text-muted"}`}
          >
            Entwurf
          </button>
          <button
            type="button"
            aria-pressed={showLines}
            onClick={() => setShowLines((value) => !value)}
            className={`min-h-11 rounded-full px-4 text-sm ${showLines ? "bg-ink text-paper" : "bg-sheet text-muted"}`}
          >
            Zeilen
          </button>
          <button
            type="button"
            aria-pressed={showBlind}
            onClick={() => setShowBlind((value) => !value)}
            className={`min-h-11 rounded-full px-4 text-sm ${showBlind ? "bg-ink text-paper" : "bg-sheet text-muted"}`}
          >
            Blindtext
          </button>
          <Link to="/favoriten" className="flex min-h-11 items-center rounded-full bg-sheet px-4 text-sm">
            Favoriten{favs.length ? ` ${favs.length}` : ""}
          </Link>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-sheet px-4 text-sm">
            <Upload className="h-4 w-4" />
            Schrift laden
            <input
              type="file"
              accept=".ttf,.otf,.woff,font/ttf,font/otf,font/woff"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                file.arrayBuffer().then(async (buffer) => {
                  try {
                    const font = await parseFontFile(buffer);
                    const id = Date.now().toString(36);
                    setUploads((prev) => [...prev, { id, name: file.name.replace(/\.[^.]+$/, ""), font }]);
                    setFamily(`upload:${id}`);
                    setQuery("");
                  } catch (err) {
                    setNote(err instanceof Error ? err.message : "Datei nicht lesbar");
                  }
                });
              }}
            />
          </label>
          <button
            type="button"
            aria-pressed={night}
            onClick={() => setNight((value) => !value)}
            className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-sheet px-4 text-sm"
          >
            {night ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {night ? "Nacht" : "Papier"}
          </button>
        </div>

        {showLines ? (
        <>
        <div className="mt-4 flex flex-col gap-2">
          {wishes.map((style, index) => (
            <LineTune
              key={index}
              index={index}
              preview={(text.split("\n")[index] ?? "").trim() || "leer"}
              style={style}
              used={styles[index]?.weight ?? style.weight}
              cuts={cuts}
              problem={missing[`${family}@@${styles[index]?.weight ?? style.weight}`]}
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
        {showBlind ? <BlindSettings sections={blind} cuts={cuts} onChange={setBlind} /> : null}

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
        </>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void share()}
            className="flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm text-paper"
          >
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {copied ? "Kopiert" : "Entwurf teilen"}
          </button>
          <button
            type="button"
            disabled={!fontMap.size || phase !== "ready"}
            onClick={() => fontMap.size && downloadSvg(fontMap, sample, styles, night, copper)}
            className="flex min-h-11 items-center gap-2 rounded-full bg-sheet px-5 text-sm disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            SVG
          </button>
          <button
            type="button"
            disabled={!fontMap.size || !warp || packing}
            onClick={() => void savePack(weights)}
            className="flex min-h-11 items-center gap-2 rounded-full bg-sheet px-5 text-sm disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            ZIP
          </button>
          <button
            type="button"
            disabled={!warp || packing || !everyCut.length}
            onClick={() => void savePack(everyCut)}
            className="flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Alle Schnitte
          </button>
        </div>
        <p className="mt-3 max-w-xl text-sm text-muted" role="status">
          {copied
            ? "Der Link liegt in der Zwischenablage."
            : note ||
              (warp
                ? "Die Adresse ist der Entwurf. Im ZIP liegen die Schnitte, ein Screenshot und die Werte."
                : "Handschriften und sehr runde A ohne klaren rechten Balken bleiben original.")}
        </p>
      </main>
    </div>
  );
}

function BlindSettings({
  sections,
  cuts,
  onChange,
}: {
  sections: BlindSection[];
  cuts: Record<string, boolean> | null;
  onChange: (next: BlindSection[]) => void;
}) {
  const allOn = sections.every((section) => section.on);
  const open = cuts ? WEIGHTS.filter((weight) => cuts[weight]) : null;
  function patch(id: string, next: Partial<BlindSection>) {
    onChange(sections.map((section) => (section.id === id ? { ...section, ...next } : section)));
  }
  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(sections.map((section) => ({ ...section, on: !allOn })))}
          className="min-h-11 rounded-full bg-sheet px-4 text-sm"
        >
          {allOn ? "Alle aus" : "Alle ein"}
        </button>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            aria-pressed={section.on}
            onClick={() => patch(section.id, { on: !section.on })}
            className={`min-h-11 rounded-full px-4 text-sm ${section.on ? "bg-ink text-paper" : "bg-sheet text-muted"}`}
          >
            {section.label}
          </button>
        ))}
      </div>
      {sections.map((section) => {
        if (!section.on) return null;
        const used =
          open && open.length > 0 && !open.some((weight) => weight === section.weight)
            ? nearestWeight(section.weight, open)
            : section.weight;
        return (
          <div key={section.id} className="rounded-2xl border border-line bg-sheet px-3 py-3">
            <p className="text-xs tracking-widest text-muted uppercase">{section.label}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {WEIGHTS.map((item) => {
                const available = cuts ? cuts[item] === true : true;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={used === item}
                    disabled={!available}
                    title={available ? `Schnitt ${item}` : "Diesen Schnitt gibt es nicht"}
                    onClick={() => patch(section.id, { weight: item })}
                    className={`min-h-9 min-w-9 rounded-full px-2 text-sm tabular-nums ${
                      !available ? "cursor-not-allowed text-muted/40" : used === item ? "bg-ink text-paper" : "text-muted"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            {used !== section.weight ? (
              <p className="mt-2 text-xs text-muted">
                Gewünscht {section.weight}, genommen {used}. Die {section.weight} bleibt gemerkt.
              </p>
            ) : null}
            <label className="mt-3 flex items-center gap-3 text-sm text-muted">
              <span className="w-32 shrink-0 tabular-nums">Größe {section.size} px</span>
              <input
                type="range"
                min={8}
                max={200}
                value={section.size}
                aria-label={`Größe ${section.label}`}
                onChange={(event) => patch(section.id, { size: Number(event.target.value) })}
              />
            </label>
            <label className="mt-1 flex items-center gap-3 text-sm text-muted">
              <span className="w-32 shrink-0 tabular-nums">
                Laufweite {section.track >= 0 ? "+" : ""}
                {section.track}
              </span>
              <input
                type="range"
                min={-80}
                max={400}
                value={section.track}
                aria-label={`Laufweite ${section.label}`}
                onChange={(event) => patch(section.id, { track: Number(event.target.value) })}
              />
            </label>
          </div>
        );
      })}
    </div>
  );
}

function Story({
  fontMap,
  cuts,
  sections,
}: {
  fontMap: Map<string, Font>;
  cuts: string[] | null;
  sections: BlindSection[];
}) {
  return (
    <div className="flex flex-col gap-8">
      {sections.map((section) => {
        if (!section.on) return null;
        const weight =
          cuts && cuts.length > 0 && !cuts.some((item) => item === section.weight)
            ? nearestWeight(section.weight, cuts)
            : section.weight;
        const font = fontMap.get(weight);
        if (!font) return <p key={section.id} className="text-sm text-muted">Lädt…</p>;
        const lines = section.text.split("\n");
        const map = new Map<string, Font>([[weight, font]]);
        const style: LineStyle = {
          trackingEm: section.track / 1000,
          size: section.size / 100,
          align: section.id === "fuss" ? "center" : "left",
          leading: section.id === "text" ? 1.25 : 0.9,
          weight,
        };
        const block = layoutText(map, section.text, lines.map(() => style), true);
        if (!block) return null;
        return (
          <div key={section.id}>
            <Specimen block={block} refWidth={block.width} px={100} copper={false} label={section.text} />
          </div>
        );
      })}
    </div>
  );
}

function LineTune({
  index,
  preview,
  style,
  used,
  cuts,
  problem,
  onChange,
}: {
  index: number;
  preview: string;
  style: LineStyle;
  used: string;
  cuts: Record<string, boolean> | null;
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
        {index === 0 ? (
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
              className={`min-h-9 rounded-full px-3 text-sm ${style.align === align ? "bg-ink text-paper" : "text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {WEIGHTS.map((item) => {
          const open = cuts ? cuts[item] === true : true;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={used === item}
              disabled={!open}
              title={open ? `Schnitt ${item}` : "Diesen Schnitt gibt es nicht"}
              onClick={() => onChange({ ...style, weight: item })}
              className={`min-h-9 min-w-9 rounded-full px-2 text-sm tabular-nums ${
                !open ? "cursor-not-allowed text-muted/40" : used === item ? "bg-ink text-paper" : "text-muted"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      {used !== style.weight ? (
        <p className="mt-2 text-xs text-muted">
          Gewünscht {style.weight}, genommen {used}. Die {style.weight} bleibt gemerkt.
        </p>
      ) : null}
      {problem ? <p className="mt-2 text-sm text-copper">{problem}</p> : null}
      <label className="mt-3 flex items-center gap-3 text-sm text-muted">
        <span className="w-32 shrink-0 tabular-nums">Größe {Math.round(style.size * 100)} px</span>
        <input
          type="range"
          min={8}
          max={200}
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

function FontSelect({
  family,
  query,
  category,
  uploads,
  onQuery,
  onCategory,
  onPick,
}: {
  family: string;
  query: string;
  category: Category | "Alle";
  uploads: UploadFace[];
  onQuery: (value: string) => void;
  onCategory: (value: Category | "Alle") => void;
  onPick: (family: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const files = uploads.filter((item) => !q || item.name.toLowerCase().includes(q));
  const list = CATALOG.filter(
    (face) => (category === "Alle" || face.category === category) && face.family.toLowerCase().includes(q),
  );
  const known = CATALOG.some((face) => face.family.toLowerCase() === q);
  const rows = [
    ...files.map((item) => ({ key: item.id, pick: `upload:${item.id}`, name: item.name, category: "Datei" as string | undefined })),
    ...list.map((face) => ({ key: face.family, pick: face.family, name: face.family, category: face.category as string | undefined })),
    ...(q && !known ? [{ key: "custom", pick: query.trim(), name: `„${query.trim()}“ laden`, category: undefined }] : []),
  ];
  const previewKey = list.map((face) => face.family).join("|");
  const selected = family.startsWith("upload:")
    ? (uploads.find((item) => item.id === family.slice(7))?.name ?? "Datei")
    : family;

  useEffect(() => {
    setCursor(0);
  }, [q, category]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`font-row-${cursor}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor, open]);

  useEffect(() => {
    if (!open || !previewKey) return;
    let host = document.getElementById("senkrecht-font-previews");
    if (!host) {
      host = document.createElement("div");
      host.id = "senkrecht-font-previews";
      document.head.appendChild(host);
    }
    host.replaceChildren();
    const families = previewKey.split("|");
    for (let i = 0; i < families.length; i += 8) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?${families
        .slice(i, i + 8)
        .map((face) => `family=${face.replace(/ /g, "+")}:wght@400`)
        .join("&")}&display=swap`;
      host.appendChild(link);
    }
  }, [open, previewKey]);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  function choose(next: string) {
    onPick(next);
    onQuery("");
    setOpen(false);
  }

  function step(dir: number) {
    const order = [
      ...uploads.map((item) => `upload:${item.id}`),
      ...CATALOG.filter((face) => category === "Alle" || face.category === category).map((face) => face.family),
    ];
    if (!order.length) return;
    const index = order.indexOf(family);
    const next = index < 0 ? order[dir > 0 ? 0 : order.length - 1] : order[(index + dir + order.length) % order.length];
    onPick(next!);
    onQuery("");
    setOpen(false);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "TEXTAREA") return;
      if (tag === "INPUT" && target?.getAttribute("type") === "range") return;
      const field = box.current?.querySelector("input");
      if (tag === "INPUT" && target !== field) return;
      event.preventDefault();
      setOpen(false);
      step(event.key === "ArrowDown" ? 1 : -1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function showCategory(next: Category | "Alle") {
    onCategory(next);
    onQuery("");
    setOpen(true);
  }

  let seen = "";

  return (
    <div ref={box} className="relative">
      <div className="flex items-center gap-1">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Schrift suchen</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={open ? query : selected}
            onChange={(event) => {
              onQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              onQuery("");
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
              if (event.key === "Enter") {
                event.preventDefault();
                const row = rows[cursor];
                if (open && row) choose(row.pick);
                else if (q) choose(query.trim());
              }
            }}
            placeholder="Schrift suchen"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-activedescendant={open ? `font-row-${cursor}` : undefined}
            className="h-11 w-full rounded-full border border-line bg-sheet pr-4 pl-10 text-sm outline-none"
          />
        </label>
        <div className="flex shrink-0 lg:hidden">
          <button type="button" aria-label="Vorherige Schrift" onClick={() => step(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" aria-label="Nächste Schrift" onClick={() => step(1)} className="ml-1 flex h-11 w-11 items-center justify-center rounded-full border border-line">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        <Chip active={category === "Alle"} onClick={() => showCategory("Alle")}>
          Alle
        </Chip>
        {CATEGORIES.map((item) => (
          <Chip key={item} active={category === item} onClick={() => showCategory(item)}>
            {item}
          </Chip>
        ))}
      </div>
      {open ? (
        <ul className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-line bg-paper py-1 shadow-lg">
          {rows.map((row, index) => {
            const header = category === "Alle" && !q && row.category && row.category !== "Datei" && row.category !== seen ? row.category : "";
            if (row.category && row.category !== "Datei") seen = row.category;
            const active = index === cursor;
            return (
              <li key={row.key}>
                {header ? <p className="px-3 pt-3 pb-1 text-xs tracking-widest text-muted uppercase">{header}</p> : null}
                <button
                  id={`font-row-${index}`}
                  type="button"
                  className={`flex min-h-12 w-full items-baseline justify-between gap-3 px-3 text-left ${active ? "bg-ink text-paper" : "hover:bg-sheet"}`}
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => choose(row.pick)}
                >
                  <span style={{ fontFamily: row.category === "Datei" || row.key === "custom" ? undefined : `"${row.name}", sans-serif` }}>
                    {row.name}
                  </span>
                  {row.category === "Datei" || row.key === "custom" ? (
                    <span className={`text-xs ${active ? "text-paper/70" : "text-muted"}`}>{row.key === "custom" ? "laden" : "Datei"}</span>
                  ) : (
                    <span className="text-xl" style={{ fontFamily: `"${row.name}", sans-serif` }}>
                      Ag
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {!rows.length ? <li className="px-3 py-2 text-sm text-muted">Keine Schrift dazu.</li> : null}
        </ul>
      ) : null}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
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
      <path fill="currentColor" d="M16 3h11v26H16z" />
      <path fill="currentColor" d="M16 3H9L2 29h7l7-15z" />
      <path fill="#c15a34" d="M7 14h20v4.5H7z" />
    </svg>
  );
}
