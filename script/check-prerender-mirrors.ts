// Post-build gate for the static crawlable body mirrors in
// client/src/lib/seo-static-html.ts.
//
// The mirrors exist so crawlers that do not run JavaScript see each
// marketing page's real copy, and the one rule is that a mirror carries the
// SAME text as the rendered page - different text for crawlers is cloaking.
// Nothing at runtime compares the two, so this script does, from bytes the
// mirror author did not write:
//
//  1. H1 check: the <h1> text extracted from each page COMPONENT source must
//     appear in that route's built dist/public/*.html file.
//  2. Verbatim check: every text chunk in a mirror (12+ chars) must appear
//     word for word in its page component's source.
//
// Run standalone with `npx tsx script/check-prerender-mirrors.ts` (after a
// build), or let script/build.ts run it as part of `npm run build`.
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { STATIC_HTML } from "../client/src/lib/seo-static-html";
import { PRERENDER_ROUTES, ROUTE_SEO, hreflangAlternates, pageUrl } from "../client/src/lib/seo-routes";
import { DEFAULT_MARKET, MARKETS, inline, type Market } from "../client/src/lib/pricing";
import { pageFile } from "../vite-plugin-prerender-meta";
import { countryRedirects, sitemapEntries, type Redirect } from "./market-routing";
import { checkRouting } from "./check-routing";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Which source files carry each mirrored route's copy: the page component
// first (its <h1> is the one checked), then any shared component whose text
// the page renders. A new mirror without an entry here fails the check rather
// than going unverified.
const SHARED = {
  header: "client/src/components/site-header.tsx",
  pricing: "client/src/components/pricing-block.tsx",
  closing: "client/src/components/closing-call.tsx",
  quotes: "client/src/components/testimonial.tsx",
  form: "client/src/components/ask-for-call-form.tsx",
  person: "client/src/components/person-block.tsx",
  ai: "client/src/components/ai-change.tsx",
  prices: "client/src/lib/pricing.ts",
  tradeSections: "client/src/components/trade-sections.tsx",
  tradeFaq: "client/src/lib/trade-faq.ts",
  faq: "client/src/lib/faq.ts",
  footer: "client/src/components/site-footer.tsx",
};
const PAGE_COMPONENTS: Record<string, string[]> = {
  "/": ["client/src/pages/home.tsx", SHARED.header, SHARED.ai, SHARED.pricing, SHARED.prices, SHARED.quotes, SHARED.person, SHARED.closing],
  "/how-it-works": ["client/src/pages/how-it-works.tsx", SHARED.header, SHARED.pricing, SHARED.prices, SHARED.quotes, SHARED.closing],
  "/pricing": ["client/src/pages/pricing.tsx", SHARED.header, SHARED.pricing, SHARED.prices, SHARED.closing],
  "/faq": ["client/src/pages/faq.tsx", SHARED.header, SHARED.faq, SHARED.prices, SHARED.closing],
  "/reviews": ["client/src/pages/reviews.tsx", SHARED.header, SHARED.quotes, SHARED.closing],
  "/our-work": ["client/src/pages/our-work.tsx", SHARED.header, SHARED.closing],
  "/about": ["client/src/pages/about.tsx", SHARED.header, SHARED.prices, SHARED.quotes],
  "/industries": ["client/src/pages/industries.tsx", SHARED.header, SHARED.closing],
  "/window-and-door-software": ["client/src/pages/window-and-door-software.tsx", SHARED.header, SHARED.tradeSections, SHARED.tradeFaq, SHARED.prices, SHARED.closing],
  "/made-to-order-windows-joinery": ["client/src/pages/made-to-order-windows-joinery.tsx", SHARED.header, SHARED.tradeSections, SHARED.tradeFaq, SHARED.prices, SHARED.closing],
  "/pest-control-app": ["client/src/pages/pest-control-app.tsx", SHARED.header, SHARED.tradeSections, SHARED.tradeFaq, SHARED.prices, SHARED.quotes, SHARED.closing],
  "/engineering-firm-software": ["client/src/pages/engineering-firm-software.tsx", SHARED.header, SHARED.tradeSections, SHARED.tradeFaq, SHARED.prices, SHARED.quotes, SHARED.closing],
  "/laboratory-sample-collection-app": ["client/src/pages/laboratory-sample-collection-app.tsx", SHARED.header, SHARED.tradeSections, SHARED.tradeFaq, SHARED.prices, SHARED.closing],
  "/contact": ["client/src/pages/contact.tsx", SHARED.header, SHARED.form],
  "/404": ["client/src/pages/not-found.tsx", SHARED.header],
};

/**
 * Addresses that must have no page: they were live 200 copies of the home page
 * before 30 Nov 2026 (job website-seo-fixes-1130), or are close to a market
 * prefix. Vercel answers each with 404.html and status 404 only if no built
 * file matches it, which is what this checks.
 */
const MUST_NOT_EXIST = ["/blog", "/book", "/dev", "/ads.txt", "/this-page-does-not-exist-xyz", "/uk/blog", "/us/dev", "/aus/x", "/intl/book", "/eur", "/gb"];
// (/index is left out: with cleanUrls Vercel redirects it to /.)

/** The retired addresses, each a 301 that must survive any change here. */
const RETIRED: [string, string][] = [
  ["/privacy-policy", "/privacy"], ["/terms--conditions", "/terms"], ["/home-8692-4637", "/"], ["/business", "/"],
  ["/galway", "/"], ["/contractors", "/"], ["/installers", "/"], ["/australia", "/"], ["/mining", "/"], ["/au", "/"],
  ["/ai-training", "/"], ["/guide/set-up-ai-for-business-ireland", "/"], ["/guide/:path*", "/"], ["/ai-employees", "/"],
  ["/ai-employees/:region", "/"], ["/details", "/"], ["/details/thanks", "/"], ["/products", "/our-work"],
];

/** The trade pages: each shows the build price (never the whole-business one). */
const TRADE_PAGES = ["/window-and-door-software", "/made-to-order-windows-joinery", "/pest-control-app", "/engineering-firm-software", "/laboratory-sample-collection-app"];

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

/** JSX source, normalised so copy reads contiguously: {" "} becomes a space. */
function normalisedComponentSource(rel: string): string {
  return collapse(readFileSync(path.join(REPO_ROOT, rel), "utf-8").replace(/\{"\s*"\}/g, " "));
}

/** The H1 text from the component's <h1>...</h1>, tags stripped. */
function componentH1s(source: string): string[] {
  const m = source.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!m) return [];
  const text = collapse(m[1].replace(/\{"\s*"\}/g, " ").replace(/<[^>]+>/g, " "));
  return text ? [text] : [];
}

/** Mirror text nodes, trimmed of edge punctuation, short scraps dropped. */
function mirrorChunks(html: string): string[] {
  return html
    .split(/<[^>]+>/)
    .map((t) => collapse(t).replace(/^[^A-Za-z0-9€£$]+|[^A-Za-z0-9€£$]+$/g, ""))
    .filter((t) => t.length >= 12);
}

export function checkPrerenderMirrors(distDir = "dist/public"): void {
  const errors: string[] = [];
  const prerenderPaths = new Set([...PRERENDER_ROUTES.map((r) => r.path), ROUTE_SEO.notFound.path]);

  for (const [routePath, mirror] of Object.entries(STATIC_HTML)) {
    if (!prerenderPaths.has(routePath)) {
      errors.push(`${routePath}: has a mirror but is not in PRERENDER_ROUTES, so it is never written`);
      continue;
    }
    const componentRels = PAGE_COMPONENTS[routePath];
    const componentRel = componentRels?.[0];
    if (!componentRels || !componentRel) {
      errors.push(`${routePath}: has a mirror but no PAGE_COMPONENTS entry in script/check-prerender-mirrors.ts, so it cannot be verified`);
      continue;
    }

    const pageSource = normalisedComponentSource(componentRel);
    const source = [...componentRels, SHARED.footer].map(normalisedComponentSource).join(" ");
    const h1s = componentH1s(pageSource);
    if (!h1s.length) {
      errors.push(`${routePath}: no <h1> text found in ${componentRel}`);
      continue;
    }

    // 1. The built file must carry the component's H1 text in raw HTML.
    const distFile = path.join(REPO_ROOT, distDir, routePath === ROUTE_SEO.notFound.path ? "404.html" : pageFile(DEFAULT_MARKET, routePath));
    if (!existsSync(distFile)) {
      errors.push(`${routePath}: built file ${path.relative(REPO_ROOT, distFile)} does not exist`);
    } else {
      const built = readFileSync(distFile, "utf-8");
      if (!h1s.some((h1) => built.includes(h1))) {
        errors.push(`${routePath}: built file ${path.relative(REPO_ROOT, distFile)} does not contain the page's H1 text "${h1s.join('" / "')}"`);
      }
    }

    // 2. Every mirror text chunk must exist verbatim in the page's sources.
    for (const chunk of mirrorChunks(mirror)) {
      if (!source.includes(chunk)) {
        errors.push(`${routePath}: mirror text not found in ${componentRels.join(", ")}: "${chunk}"`);
      }
    }
  }

  // 3. Every market has every page at its own address, with its own prices
  // and nobody else's, a self canonical and the full hreflang set.
  for (const market of Object.keys(MARKETS) as Market[]) {
    for (const route of PRERENDER_ROUTES) {
      const file = pageFile(market, route.path);
      const full = path.join(REPO_ROOT, distDir, file);
      if (!existsSync(full)) {
        errors.push(`market ${market}: built file ${file} does not exist`);
        continue;
      }
      const html = readFileSync(full, "utf-8");
      if (!html.includes(`<meta name="st-market" content="${market}" />`)) {
        errors.push(`market ${market}: ${file} does not carry its st-market tag`);
      }
      const canonicals = html.match(/<link rel="canonical" href="([^"]+)"/g) ?? [];
      if (canonicals.length !== 1 || !canonicals[0].includes(`"${pageUrl(market, route.path)}"`)) {
        errors.push(`market ${market}: ${file} must have one canonical, ${pageUrl(market, route.path)} (found ${canonicals.join(", ") || "none"})`);
      }
      const alternates = Array.from(html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g), (m) => `${m[1]} ${m[2]}`);
      const wantAlternates = hreflangAlternates(route.path).map((a) => `${a.hreflang} ${a.href}`);
      if (JSON.stringify(alternates) !== JSON.stringify(wantAlternates)) {
        errors.push(`market ${market}: ${file} does not carry the full hreflang set (x-default ${pageUrl(DEFAULT_MARKET, route.path)})`);
      }
      if (/<meta name="robots"/.test(html)) errors.push(`market ${market}: ${file} has a robots meta tag; every market page is indexable`);
      const money = html.match(/[Ff]rom (?:[A-Z]{0,2}[€£$])\d+(?:,\d{3})*(?: a month)?(?: \+ VAT| excl\. GST)?/g) ?? [];
      const allowed = [MARKETS[market].build, MARKETS[market].whole, MARKETS[market].monthly];
      const wrong = money.filter((m) => !allowed.some((a) => a === m || inline(a) === m));
      if (wrong.length) errors.push(`market ${market}: ${file} shows a price that is not this market's: ${wrong.join(", ")}`);
      const priced = route.path === "/" || route.path === "/how-it-works" || route.path === "/pricing";
      const buildOnly = TRADE_PAGES.includes(route.path);
      if (buildOnly && !html.includes(MARKETS[market].build)) {
        errors.push(`market ${market}: ${file} is missing its build price (${MARKETS[market].build})`);
      }
      if (route.path !== "/faq" && buildOnly && !html.includes(inline(MARKETS[market].monthly))) {
        errors.push(`market ${market}: ${file} is missing its monthly wording (${MARKETS[market].monthly})`);
      }
      if (route.path === "/faq" && !(html.includes(MARKETS[market].build) && html.includes(inline(MARKETS[market].monthly)))) {
        errors.push(`market ${market}: ${file} is missing its prices (${MARKETS[market].build} / ${inline(MARKETS[market].monthly)})`);
      }
      if (priced && !allowed.every((p) => html.includes(p))) {
        errors.push(`market ${market}: ${file} is missing one of its prices (${allowed.join(" / ")})`);
      }
    }
  }
  // 4. An address with no page is a real 404: no rewrite can turn it into a
  // page, no built file answers it, and 404.html is its own page.
  const vercel = JSON.parse(readFileSync(path.join(REPO_ROOT, "vercel.json"), "utf-8"));
  if (vercel.rewrites?.length) errors.push("vercel.json has rewrites: an unknown address could be answered with a page and status 200 again");
  if (vercel.cleanUrls !== true || vercel.trailingSlash !== false) errors.push("vercel.json must set cleanUrls: true and trailingSlash: false (each page is a file at its own address)");
  const dist = (rel: string) => path.join(REPO_ROOT, distDir, rel);
  for (const address of MUST_NOT_EXIST) {
    const rel = address.slice(1);
    const hit = [rel, `${rel}.html`, `${rel}/index.html`].find((f) => existsSync(dist(f)) && statSync(dist(f)).isFile());
    if (hit) errors.push(`${address} must be a 404, but ${distDir}/${hit} would answer it`);
  }
  const notFoundFile = dist("404.html");
  if (!existsSync(notFoundFile)) {
    errors.push(`${distDir}/404.html does not exist, so Vercel would show its own error page`);
  } else {
    const nf = readFileSync(notFoundFile, "utf-8");
    const homeH1 = componentH1s(normalisedComponentSource(PAGE_COMPONENTS["/"][0]))[0];
    if (!nf.includes("<h1>Page not found</h1>")) errors.push("404.html does not have its own H1 (Page not found)");
    const nfBody = nf.split('<div id="root">')[1] ?? "";
    const nfTitle = nf.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    if (homeH1 && (nfBody.includes(homeH1) || nfTitle.includes(homeH1.replace(/\.$/, "")))) errors.push("404.html carries the home page's H1 or title");
    if (!nf.includes('<meta name="robots" content="noindex, follow" />')) errors.push("404.html is not noindex");
    if (/<link rel="(canonical|alternate)"/.test(nf)) errors.push("404.html has a canonical or hreflang link; it must have neither");
    if (!nf.includes(`<title>${ROUTE_SEO.notFound.title}</title>`)) errors.push("404.html does not carry the not-found title");
  }
  const ico = dist("favicon.ico");
  if (!existsSync(ico) || readFileSync(ico).readUInt32LE(0) !== 0x00010000) errors.push(`${distDir}/favicon.ico is missing or is not an icon file`);

  // 5. vercel.json sends visitors to their market exactly as lib/pricing.ts
  // says, and keeps every retired address's 301.
  const redirects: Redirect[] = vercel.redirects ?? [];
  if (JSON.stringify(redirects.filter((r) => r.has)) !== JSON.stringify(countryRedirects())) {
    errors.push("vercel.json country redirects do not match client/src/lib/pricing.ts. Run: npx tsx script/market-routing.ts --write");
  }
  for (const [source, destination] of RETIRED) {
    if (!redirects.some((r) => !r.has && r.source === source && r.destination === destination && r.statusCode === 301)) {
      errors.push(`vercel.json lost the 301 from ${source} to ${destination}`);
    }
  }
  for (const r of redirects.filter((x) => x.has)) {
    if (r.statusCode === 301 || r.statusCode === 308 || r.permanent !== false) errors.push(`country redirect ${r.source} must be temporary`);
    if (/^\/(uk|us|aus|intl)(\/|$)/.test(r.source)) errors.push(`country redirect ${r.source} starts on a market address, which could loop`);
  }

  // Crawlers and people get the same answer, no market address redirects and
  // nothing loops (script/check-routing.ts).
  errors.push(...checkRouting(vercel, REPO_ROOT));

  // 6. The sitemap lists every page in every market, and nothing else.
  const sitemap = readFileSync(path.join(REPO_ROOT, "client/public/sitemap.xml"), "utf-8");
  const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  if (JSON.stringify(locs) !== JSON.stringify(sitemapEntries().map((e) => e.url))) {
    errors.push("client/public/sitemap.xml does not list exactly each page in each market. Run: npx tsx script/market-routing.ts --write");
  }

  const unmirrored = PRERENDER_ROUTES.filter((r) => !STATIC_HTML[r.path]).map((r) => r.path);
  if (unmirrored.length) {
    console.log(`[check-prerender-mirrors] routes without a body mirror (head-only prerender): ${unmirrored.join(", ")}`);
  }

  if (errors.length) {
    throw new Error(
      `[check-prerender-mirrors] ${errors.length} problem(s):\n  - ${errors.join("\n  - ")}\n` +
        `A mirror must carry the same text as its page component. Update client/src/lib/seo-static-html.ts in the same commit as the page copy.`,
    );
  }
  console.log(`[check-prerender-mirrors] OK: ${Object.keys(STATIC_HTML).length} mirrors match their page components and built files`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    checkPrerenderMirrors();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
