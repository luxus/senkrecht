import { createFileRoute, Link } from "@tanstack/react-router";
import { type Font } from "opentype.js/dist/opentype.mjs";
import { GripVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Specimen } from "@/components/specimen";
import { WEIGHTS } from "@/lib/catalog";
import { draftToQuery, nearestWeight } from "@/lib/draft-url";
import { favLabel, readFavs, writeFavs, type Favorite } from "@/lib/favorites";
import { loadCatalogFace, probeFamily } from "@/lib/font-source";
import { layoutText, type Block } from "@/lib/layout-text";

export const Route = createFileRoute("/favoriten")({
  component: FavoritesPage,
});

function FavoritesPage() {
  const [favs, setFavs] = useState<Favorite[]>([]);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState<Favorite | "all" | null>(null);
  const [hint, setHint] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);
  const dragId = useRef<string | null>(null);

  useEffect(() => {
    setFavs(readFavs());
    setReady(true);
    const timer = window.setTimeout(() => setHint(false), 2800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeFavs(favs);
  }, [favs, ready]);

  useEffect(() => {
    if (!pending) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setPending(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending]);

  function openFav(item: Favorite) {
    const qs = draftToQuery({
      family: item.family,
      text: item.text,
      styles: item.styles,
      night: true,
      copper: item.copper,
      compare: false,
    });
    const path = window.location.pathname.replace(/\/favoriten\/?$/, "/") || "/";
    window.location.assign(`${path}?${qs}`);
  }

  function moveTo(id: string, clientY: number) {
    const rows = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-fav]") ?? [])];
    const over = rows.find((row) => {
      const box = row.getBoundingClientRect();
      return clientY >= box.top && clientY <= box.bottom;
    });
    const overId = over?.dataset.fav;
    if (!overId || overId === id) return;
    setFavs((prev) => {
      const from = prev.findIndex((item) => item.id === id);
      const to = prev.findIndex((item) => item.id === overId);
      if (from < 0 || to < 0 || from === to) return prev;
      const next = prev.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="px-5 pt-5 lg:px-10">
        <Link
          to="/"
          className={`inline-flex min-h-11 items-center gap-3 text-xs tracking-widest uppercase ${
            hint ? "hint-blink text-copper" : "text-muted"
          }`}
        >
          Senkrecht
          {hint ? <span>Zurück</span> : null}
        </Link>
      </header>
      <main className="px-5 pt-8 pb-20 lg:px-10">
        {!ready || !favs.length ? (
          <p className="max-w-md pt-16 text-sm text-muted">
            {ready ? "Noch nichts gemerkt." : "Lädt…"}
          </p>
        ) : (
          <div ref={listRef}>
            {favs.map((item) => (
              <article key={item.id} data-fav={item.id} className="py-14">
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <p
                    className="flex cursor-grab touch-none items-center gap-2 text-[10px] tracking-[0.28em] text-muted uppercase select-none"
                    onPointerDown={(event) => {
                      event.currentTarget.setPointerCapture(event.pointerId);
                      dragId.current = item.id;
                    }}
                    onPointerMove={(event) => {
                      if (dragId.current !== item.id) return;
                      moveTo(item.id, event.clientY);
                    }}
                    onPointerUp={() => {
                      dragId.current = null;
                    }}
                    onPointerCancel={() => {
                      dragId.current = null;
                    }}
                  >
                    {hint ? <GripVertical className="hint-blink h-4 w-4 text-copper" /> : null}
                    {favLabel(item.family)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPending(item)}
                    className="text-[10px] tracking-[0.18em] text-muted uppercase"
                  >
                    Entfernen
                  </button>
                </div>
                <button type="button" onClick={() => openFav(item)} className="block w-full text-left">
                  <FavMark fav={item} />
                </button>
              </article>
            ))}
          </div>
        )}
        {ready && favs.length ? (
          <div className="pt-16">
            <button
              type="button"
              onClick={() => setPending("all")}
              className="min-h-12 rounded-full border border-line px-5 text-sm text-muted"
            >
              Alle Favoriten löschen
            </button>
          </div>
        ) : null}
      </main>
      {pending ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-4 sm:items-center"
          onClick={() => setPending(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="fav-delete-title"
            className="w-full max-w-sm rounded-3xl bg-paper p-5 text-ink"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="fav-delete-title" className="font-display text-3xl">
              {pending === "all" ? "Alle Favoriten löschen?" : "Favorit löschen?"}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {pending === "all"
                ? "Die ganze Liste verschwindet aus diesem Browser."
                : `${favLabel(pending.family)} verschwindet aus der Liste.`}
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setPending(null)}
                className="min-h-12 flex-1 rounded-full bg-ink text-paper"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pending === "all") setFavs([]);
                  else setFavs((prev) => prev.filter((item) => item.id !== pending.id));
                  setPending(null);
                }}
                className="min-h-12 flex-1 rounded-full bg-copper text-paper"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <style>{`
        @keyframes senkrecht-hint {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
        .hint-blink { animation: senkrecht-hint 0.7s ease-in-out 4; }
      `}</style>
    </div>
  );
}

function FavMark({ fav }: { fav: Favorite }) {
  const [block, setBlock] = useState<Block | null>(null);
  useEffect(() => {
    let cancel = false;
    const run = async () => {
      const cuts =
        fav.family.startsWith("upload:") || fav.family.startsWith("datei:") ? null : await probeFamily(fav.family);
      const open = cuts ? WEIGHTS.filter((weight) => cuts[weight]) : null;
      const styles = fav.styles.map((style) =>
        open && open.length > 0 && !open.some((weight) => weight === style.weight)
          ? { ...style, weight: nearestWeight(style.weight, open) }
          : style,
      );
      const map = new Map<string, Font>();
      for (const weight of [...new Set(styles.map((style) => style.weight))]) {
        try {
          map.set(weight, await loadCatalogFace(fav.family, weight));
        } catch {
          /* Schnitt fehlt */
        }
      }
      if (cancel) return;
      setBlock(map.size ? layoutText(map, fav.text.trim() || " ", styles, true) : null);
    };
    void run();
    return () => {
      cancel = true;
    };
  }, [fav]);
  if (!block) return <p className="font-display text-4xl">{favLabel(fav.family)}</p>;
  return <Specimen block={block} refWidth={block.width} copper={fav.copper} label={fav.text} />;
}
