import { createFileRoute } from "@tanstack/react-router";

const FAMILY = /^[A-Za-z0-9][A-Za-z0-9 .'-]{0,60}$/;
const WEIGHTS = new Set(["100", "200", "300", "400", "500", "600", "700", "800", "900"]);
const UA = "Mozilla/5.0 (Windows NT 6.1; WOW64; rv:27.0) Gecko/20100101 Firefox/27.0";

export const Route = createFileRoute("/api/font")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const family = (url.searchParams.get("family") ?? "").trim();
        const weight = url.searchParams.get("weight") ?? "400";
        if (!FAMILY.test(family) || !WEIGHTS.has(weight)) {
          return new Response("Ungültige Schrift.", { status: 400 });
        }
        const familyParam = encodeURIComponent(family).replace(/%20/g, "+");
        const cssUrl = `https://fonts.googleapis.com/css?family=${familyParam}:${weight}`;
        const cssRes = await fetch(cssUrl, { headers: { "User-Agent": UA } });
        if (!cssRes.ok) {
          return new Response("Dieser Schnitt liegt nicht bei Google Fonts.", { status: 404 });
        }
        const css = await cssRes.text();
        const match = css.match(/url\((https:[^)]+)\)/);
        if (!match?.[1]) {
          return new Response("Dieser Schnitt liegt nicht bei Google Fonts.", { status: 404 });
        }
        const fontRes = await fetch(match[1]);
        if (!fontRes.ok) {
          return new Response("Schrift konnte nicht geladen werden.", { status: 502 });
        }
        const bytes = await fontRes.arrayBuffer();
        return new Response(bytes, {
          headers: {
            "Content-Type": "font/woff",
            "Cache-Control": "public, max-age=86400",
          },
        });
      },
    },
  },
});
