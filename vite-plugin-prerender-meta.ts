import type { Plugin } from "vite";
import fs from "fs";
import path from "path";
import { PRERENDER_ROUTES, ROUTE_SEO, SITE_ORIGIN, hreflangAlternates, pageUrl, type RouteSeo } from "./client/src/lib/seo-routes";
import { STATIC_HTML } from "./client/src/lib/seo-static-html";
import { DEFAULT_MARKET, MARKETS, inline, localisePrices, marketPath, type Market } from "./client/src/lib/pricing";

/**
 * Writes one static HTML file per route with that route's meta baked in.
 *
 * The app is a client-rendered SPA, so `useSeo` sets titles, descriptions and
 * OG tags only after JavaScript runs. Google renders JS and sees them, but the
 * Facebook and LinkedIn scrapers do not, so every shared link was pulling the
 * homepage's card no matter which page was shared.
 *
 * Marketing routes also get a static text mirror of the page's rendered copy
 * baked inside <div id="root"> (from seo-static-html.ts), because many
 * crawlers and most AI answer engines read raw HTML without executing
 * JavaScript. The mirror is the same copy every visitor sees once React
 * mounts, never different text, so this is not cloaking: crawlers get the
 * words, visitors get the same words rendered by the client.
 */
export function prerenderMetaPlugin(): Plugin {
  let outDir = "";
  let refused = false;

  return {
    name: "vite-plugin-prerender-meta",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    buildStart() {
      try {
        refuseDraftLegalPagesInProduction();
      } catch (err) {
        refused = true;
        throw err;
      }
    },
    closeBundle() {
      // closeBundle still runs after a failed build. Say nothing more, so
      // the refusal above is the error the build log shows.
      if (refused) return;
      const shellPath = path.join(outDir, "index.html");
      if (!fs.existsSync(shellPath)) {
        console.warn("[prerender-meta] no index.html in outDir, skipping");
        return;
      }

      const shell = fs.readFileSync(shellPath, "utf-8");

      // Every page is written once per market, at that market's own address,
      // with its prices already in the HTML (client/src/lib/pricing.ts). The
      // default market's "/" is index.html; /uk is uk.html and /uk/pricing is
      // uk/pricing.html (vercel.json sets cleanUrls).
      for (const market of Object.keys(MARKETS) as Market[]) {
        for (const route of PRERENDER_ROUTES) {
          const html = forMarket(applyMeta(shell, route, market), market, route.path);
          const target = path.join(outDir, pageFile(market, route.path));
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.writeFileSync(target, html, "utf-8");
        }
        console.log(`[prerender-meta] wrote ${marketPath(market, "/")} (${market}, ${PRERENDER_ROUTES.length} pages)`);
      }
      // The page Vercel serves, with status 404, for any address with no file.
      fs.writeFileSync(path.join(outDir, "404.html"), applyMeta(shell, ROUTE_SEO.notFound, DEFAULT_MARKET), "utf-8");
      console.log("[prerender-meta] wrote 404.html");
    },
  };
}

/**
 * The privacy, terms and About pages are checked before a production build.
 * Any [PETE TO CONFIRM] marker or draft box left in them (the drafts Pete
 * reads on a preview) stops the build, so a draft never reaches the live site.
 * It lives in this plugin because Vercel builds the site with `vite build`,
 * not `npm run build`. Previews and local builds pass.
 */
function refuseDraftLegalPagesInProduction(): void {
  if (process.env.VERCEL_ENV !== "production") return;
  const pagesDir = path.join(import.meta.dirname, "client", "src", "pages");
  const open: string[] = [];
  for (const page of ["privacy.tsx", "terms.tsx", "about.tsx"]) {
    const text = fs.readFileSync(path.join(pagesDir, page), "utf-8");
    const markers = text.split("PETE TO CONFIRM").length - 1;
    const draftBox = text.includes("st-draft");
    if (markers > 0 || draftBox) {
      open.push(`${page}: ${markers} [PETE TO CONFIRM] marker(s)${draftBox ? ", draft box still present" : ""}`);
    }
  }
  if (open.length) {
    throw new Error(
      `[prerender-meta] Production build refused: the legal pages or the About page are still drafts.\n  - ${open.join("\n  - ")}\n` +
        "Pete fills each [PETE TO CONFIRM] fact and approves the wording, and the draft box is removed, before go-live.",
    );
  }
}

/** Where a page's file goes under the build folder. */
export function pageFile(market: Market, routePath: string): string {
  const address = marketPath(market, routePath);
  return address === "/" ? "index.html" : `${address.slice(1)}.html`;
}

/** The static body's links to the site's own pages, kept inside the market. */
function marketLinks(body: string, market: Market): string {
  const pages = new Set(PRERENDER_ROUTES.map((r) => r.path));
  return body.replace(/(<a href=")(\/[^"]*)(")/g, (whole, open: string, href: string, close: string) =>
    pages.has(href) ? `${open}${marketPath(market, href)}${close}` : whole,
  );
}

/** One page's HTML for one market: its prices swapped in and its market marked. */
function forMarket(html: string, market: Market, routePath: string): string {
  const from = MARKETS[DEFAULT_MARKET];
  // Each figure appears in its capitalised form ("From €4,900") and in its
  // sentence-middle form ("from €4,900"); both are counted and both swapped.
  const count = (text: string) => html.split(text).length - 1 + (html.split(inline(text)).length - 1);
  const builds = count(from.build);
  const wholes = count(from.whole);
  const monthlies = count(from.monthly);
  // A trade page carries the build price and the monthly wording three times
  // each: the cost section, the visible FAQ answer and the same answer in the
  // FAQPage structured data. /pricing carries them in the page and in the
  // description, og:description and twitter:description. /faq carries them in
  // the cost answer and in its structured data. /about shows each price once,
  // in its cost section.
  const expected: Record<string, [number, number, number]> = {
    "/": [1, 1, 1],
    "/how-it-works": [2, 1, 2],
    "/about": [1, 1, 1],
    "/pricing": [4, 1, 5],
    "/faq": [2, 0, 2],
    "/window-and-door-software": [3, 0, 3],
    "/made-to-order-windows-joinery": [3, 0, 3],
    "/pest-control-app": [3, 0, 3],
    "/engineering-firm-software": [3, 0, 3],
    "/laboratory-sample-collection-app": [3, 0, 3],
  };
  const want = expected[routePath] ?? [0, 0, 0];
  if (builds !== want[0] || wholes !== want[1] || monthlies !== want[2]) {
    throw new Error(
      `[prerender-meta] ${routePath}: expected ${want[0]} build price(s), ${want[1]} whole-business price(s) and ${want[2]} monthly price(s) in the page, found ${builds}, ${wholes} and ${monthlies}. A price must come from client/src/lib/pricing.ts and nowhere else.`,
    );
  }
  const priced = localisePrices(html, market);
  const marked = priced.replace(/<\/head>/i, `  <meta name="st-market" content="${market}" />\n  </head>`);
  if (marked === priced) throw new Error(`[prerender-meta] ${routePath}: no </head> to mark the market in`);
  return marked;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceMetaContent(html: string, attr: string, name: string, content: string): string {
  const pattern = new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`, "i");
  if (pattern.test(html)) {
    return html.replace(pattern, `$1${escapeAttr(content)}$2`);
  }
  // Tag absent from the shell, so add it rather than silently dropping it.
  return html.replace(
    /<\/head>/i,
    `  <meta ${attr}="${name}" content="${escapeAttr(content)}" />\n  </head>`,
  );
}

function applyMeta(shell: string, route: RouteSeo, market: Market): string {
  const canonicalUrl = route.canonical ? pageUrl(market, route.canonical) : "";
  let html = shell;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeAttr(route.title)}</title>`,
  );

  html = replaceMetaContent(html, "name", "description", route.description);
  html = replaceMetaContent(html, "property", "og:title", route.title);
  html = replaceMetaContent(html, "property", "og:description", route.description);
  html = replaceMetaContent(html, "name", "twitter:title", route.title);
  html = replaceMetaContent(html, "name", "twitter:description", route.description);
  if (route.image) {
    const imageUrl = `${SITE_ORIGIN}${route.image}`;
    html = replaceMetaContent(html, "property", "og:image", imageUrl);
    html = replaceMetaContent(html, "name", "twitter:image", imageUrl);
  }

  const canonicalTag = /[ \t]*<link\s+rel="canonical"\s+href="[^"]*"\s*\/>\r?\n?/i;
  if (!canonicalTag.test(html)) throw new Error(`[prerender-meta] ${route.path}: the shell has no canonical link to replace`);
  if (canonicalUrl) {
    // A self canonical in this market, and the same page's address in every market.
    html = replaceMetaContent(html, "property", "og:url", canonicalUrl);
    const links = [
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
      ...hreflangAlternates(route.canonical).map(
        (a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${escapeAttr(a.href)}" />`,
      ),
    ];
    html = html.replace(canonicalTag, links.map((link) => `    ${link}\n`).join(""));
  } else {
    // The 404 page is no page's canonical copy.
    html = html.replace(canonicalTag, "").replace(/[ \t]*<meta\s+property="og:url"[^>]*\/>\r?\n?/i, "");
  }

  if (route.noindex) {
    html = html.replace(
      /<\/head>/i,
      `  <meta name="robots" content="noindex, follow" />\n  </head>`,
    );
  }

  // Static crawlable body for crawlers that do not run JavaScript.
  // createRoot replaces it the moment React mounts. A mirror that cannot be
  // injected is a route that silently ships an empty body to AI crawlers,
  // so fail the build rather than warn.
  const staticHtml = STATIC_HTML[route.path];
  if (staticHtml) {
    const withBody = html.replace(
      /<div id="root"><\/div>/i,
      `<div id="root">${marketLinks(staticHtml, market)}</div>`,
    );
    if (withBody === html) {
      throw new Error(
        `[prerender-meta] ${route.path}: shell has no empty <div id="root"></div> to inject the static body mirror into`,
      );
    }
    html = withBody;
  }

  // Route-specific JSON-LD, alongside the shell's organisation node. The
  // < escape keeps any '<' in values from terminating the script tag.
  if (route.jsonLd) {
    const json = JSON.stringify(route.jsonLd).replace(/</g, "\\u003c");
    html = html.replace(
      /<\/head>/i,
      `  <script type="application/ld+json">${json}</script>\n  </head>`,
    );
  }

  // Strip any image preloads the shell carries and inject this route's
  // own, so a route preloads only what it needs.
  html = html.replace(/[ \t]*<link\s+rel="preload"\s+as="image"[^>]*\/>\r?\n?/gi, "");
  if (route.preloads?.length) {
    const tags = route.preloads
      .map((p) => {
        const media = p.media ? ` media="${escapeAttr(p.media)}"` : "";
        return `    <link rel="preload" as="image" href="${escapeAttr(p.href)}"${media} fetchpriority="high" />\n`;
      })
      .join("");
    html = html.replace(/<link rel="preconnect"/i, `${tags}    <link rel="preconnect"`);
  }

  return html;
}
