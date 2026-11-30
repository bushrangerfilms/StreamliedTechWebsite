// The parts of vercel.json and the sitemap that follow from the markets, worked
// out from the one pricing config in client/src/lib/pricing.ts.
//
//   npx tsx script/market-routing.ts --write   rewrites the country redirects in
//                                              vercel.json and client/public/sitemap.xml
//
// script/check-prerender-mirrors.ts fails the build if either differs from this,
// so they cannot drift.
//
// Each market's pages are plain files at their own addresses, so there are no
// rewrites at all: an address with no file is a real 404 (404.html). The only
// routing is a temporary redirect that sends a visitor who asks for a default
// (Ireland and EU) address from another country to the same page in their
// market. Rules it keeps:
//   - only default addresses are ever redirected, never a market address, so a
//     loop is impossible and a market address shows the same to everyone;
//   - crawlers and link previewers are never redirected;
//   - a request with no country stays where it is.
// Vercel reads the visitor's country from its own x-vercel-ip-country header; a
// visitor cannot set it.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DEFAULT_MARKET, MARKETS, MARKET_COUNTRIES, MARKET_PATHS, type Market } from "../client/src/lib/pricing";
import { PRERENDER_ROUTES, pageUrl } from "../client/src/lib/seo-routes";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const COUNTRY_HEADER = "x-vercel-ip-country";

/** User agents that are shown exactly the address they ask for. */
export const CRAWLER_AGENTS =
  ".*([Bb]ot|BOT|[Cc]rawl|[Ss]pider|Slurp|facebookexternalhit|Google-|GoogleOther|Mediapartners-Google|Chrome-Lighthouse|WhatsApp|SkypeUriPreview|Embedly|Preview|Iframely|ImgProxy|Favicon|ChatGPT-User|Claude-User|Perplexity-User).*";

type Condition = { type: "header"; key: string; value: string };
export type Redirect = {
  source: string;
  has?: Condition[];
  missing?: Condition[];
  destination: string;
  permanent?: boolean;
  statusCode?: number;
};

const header = (key: string, value: string): Condition => ({ type: "header", key, value });
const oneOf = (countries: string[]) => (countries.length === 1 ? countries[0] : `(${countries.join("|")})`);

export function countryRedirects(): Redirect[] {
  const pages = PRERENDER_ROUTES.map((r) => r.path.replace(/^\//, "")).filter(Boolean).join("|");
  const named = MARKET_COUNTRIES.flatMap((m) => m.countries ?? []);
  const out: Redirect[] = [];
  for (const { market, countries } of MARKET_COUNTRIES) {
    if (market === DEFAULT_MARKET) continue;
    const prefix = MARKET_PATHS[market];
    const conditions = {
      // "Everywhere else" is any country at all (".+": a value is given on
      // purpose, or Vercel adds the header to the address as a query string)
      // that no market names.
      has: [header(COUNTRY_HEADER, countries ? oneOf(countries) : ".+")],
      missing: [
        ...(countries ? [] : [header(COUNTRY_HEADER, oneOf(named))]),
        header("user-agent", CRAWLER_AGENTS),
      ],
    };
    out.push({ source: "/", ...conditions, destination: prefix, permanent: false });
    out.push({ source: `/:page(${pages})`, ...conditions, destination: `${prefix}/:page`, permanent: false });
  }
  return out;
}

/** The retired addresses (no country test), then the country redirects. */
export function expectedRedirects(current: Redirect[]): Redirect[] {
  return [...current.filter((r) => !r.has), ...countryRedirects()];
}

/** Every address that should be indexed: each page in each market, the default first. */
export function sitemapEntries(): { url: string; defaultUrl: string; priority: string }[] {
  const priority = (p: string) =>
    p === "/" ? "1.0" : ["/how-it-works", "/our-work", "/pricing", "/faq"].includes(p) ? "0.8" : p === "/privacy" || p === "/terms" ? "0.3" : p.includes("-") ? "0.7" : "0.6";
  const markets = [DEFAULT_MARKET, ...(Object.keys(MARKETS) as Market[]).filter((m) => m !== DEFAULT_MARKET)];
  return markets.flatMap((market) =>
    PRERENDER_ROUTES.map((r) => ({ url: pageUrl(market, r.path), defaultUrl: pageUrl(DEFAULT_MARKET, r.path), priority: priority(r.path) })),
  );
}

/** The sitemap, keeping each address's lastmod and priority where it already has them. */
function sitemapXml(current: string, today: string): string {
  const known = new Map(
    Array.from(current.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<priority>([^<]+)<\/priority>/g), (m) => [m[1], { lastmod: m[2], priority: m[3] }]),
  );
  const urls = sitemapEntries().map(({ url, defaultUrl, priority }) => {
    const lastmod = known.get(url)?.lastmod ?? today;
    return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${known.get(url)?.priority ?? known.get(defaultUrl)?.priority ?? priority}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const vercelFile = path.join(REPO_ROOT, "vercel.json");
  const sitemapFile = path.join(REPO_ROOT, "client", "public", "sitemap.xml");
  const config = JSON.parse(readFileSync(vercelFile, "utf-8"));
  if (process.argv.includes("--write")) {
    config.redirects = expectedRedirects(config.redirects);
    delete config.rewrites;
    writeFileSync(vercelFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    writeFileSync(sitemapFile, sitemapXml(readFileSync(sitemapFile, "utf-8"), new Date().toISOString().slice(0, 10)), "utf-8");
    console.log(`[market-routing] wrote ${config.redirects.length} redirects to vercel.json and ${sitemapEntries().length} addresses to the sitemap`);
  } else {
    console.log(JSON.stringify(countryRedirects(), null, 2));
  }
}
