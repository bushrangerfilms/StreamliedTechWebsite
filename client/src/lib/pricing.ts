/**
 * Prices by market: the ONE place a price or its tax wording is written.
 *
 * Pete, 18 Nov 2026: show prices in the visitor's local currency, picked from
 * Vercel's country header (x-vercel-ip-country). There is no live exchange
 * rate: each market has fixed, rounded price points, set here by hand.
 *
 * Each market has its own addresses (Pete, 30 Nov 2026: "Separate page per
 * country with hreflang"), so one address never shows two prices:
 *   - "eur-vat": Ireland and the rest of the EU. Euro, "+ VAT". The default:
 *                no prefix ("/", "/pricing"), and what x-default points at.
 *   - "gbp":     the UK, under /uk. Pounds, "+ VAT".
 *   - "usd":     the US, under /us. Dollars, no tax wording.
 *   - "aud":     Australia, under /aus ("/au" is a retired address that still
 *                redirects home). Australian dollars, "excl. GST".
 *   - "eur":     everywhere else, under /intl. Euro, no tax wording.
 *
 * How it reaches the page: the build writes every page once per market, at
 * that market's address, with its prices already in the HTML (so a price shows
 * with no JavaScript). The app reads its market from the address. A visitor
 * who asks for a default address from another country is sent (307) to their
 * market's copy by the redirects in vercel.json, using Vercel's country header
 * (x-vercel-ip-country). Crawlers are redirected
 * exactly as people are (Pete, 30 Nov 2026: "Keep redirecting everyone,
 * crawler included"), and a market address is never redirected, so there is
 * no loop. Nothing here needs a setting in Vercel. The build fails if
 * vercel.json or the sitemap drift from this file, or if the redirects treat a
 * crawler differently, move a market address or loop
 * (script/check-prerender-mirrors.ts).
 *
 * EVERY FIGURE IN THE TABLE IS APPROVED BY PETE. The euro build and Whole
 * Business figures are his (17 Nov 2026); the GBP, USD and AUD build and Whole
 * Business points he approved on 18 Nov 2026 at 13:19; all five monthly
 * points he approved on 22 Nov 2026 at 13:57. The euro figures must not change.
 *
 * The monthly fee includes hosting, human support and ongoing app refinements.
 * Its tax wording follows the same market rules as the build fee.
 */

export type Market = "eur" | "eur-vat" | "gbp" | "usd" | "aud";

export const DEFAULT_MARKET: Market = "eur-vat";

/** The prefix each market's addresses carry. The default market has none. */
export const MARKET_PATHS: Record<Market, string> = {
  "eur-vat": "",
  gbp: "/uk",
  usd: "/us",
  aud: "/aus",
  eur: "/intl",
};

/** The market an address belongs to, from its first segment. Unprefixed means the default. */
export function marketFromPath(pathname: string): Market {
  const first = `/${pathname.split("/")[1] ?? ""}`;
  const found = (Object.keys(MARKET_PATHS) as Market[]).find((m) => MARKET_PATHS[m] !== "" && MARKET_PATHS[m] === first);
  return found ?? DEFAULT_MARKET;
}

/** A page's address in a market: ("gbp", "/pricing") is "/uk/pricing", ("gbp", "/") is "/uk". */
export function marketPath(market: Market, path: string): string {
  const prefix = MARKET_PATHS[market];
  if (!prefix) return path;
  return path === "/" ? prefix : `${prefix}${path}`;
}

export const MARKETS: Record<Market, { currency: string; build: string; whole: string; monthly: string }> = {
  eur: { currency: "EUR", build: "From €4,900", whole: "From €120,000", monthly: "From €120 a month" },
  "eur-vat": { currency: "EUR", build: "From €4,900 + VAT", whole: "From €120,000 + VAT", monthly: "From €120 a month + VAT" },
  gbp: { currency: "GBP", build: "From £4,200 + VAT", whole: "From £100,000 + VAT", monthly: "From £100 a month + VAT" },
  usd: { currency: "USD", build: "From $5,500", whole: "From $130,000", monthly: "From $135 a month" },
  aud: { currency: "AUD", build: "From A$8,500 excl. GST", whole: "From A$200,000 excl. GST", monthly: "From A$210 a month excl. GST" },
};

/** The same wording with a lower-case first letter, for the middle of a sentence ("then from €120 a month"). */
export function inline(price: string): string {
  return price.charAt(0).toLowerCase() + price.slice(1);
}

/**
 * The approved monthly wording for a market, e.g. "From €120 a month + VAT".
 * `inline: true` gives it for the middle of a sentence ("from €120 a month + VAT").
 * Defaults to the visitor's market. Never write a monthly figure anywhere else.
 */
export function monthlyDisplay(options: { market?: Market; inline?: boolean } = {}): string {
  const text = MARKETS[options.market ?? currentMarket()].monthly;
  return options.inline ? inline(text) : text;
}

/** The 27 EU member states, as two-letter country codes. */
export const EU_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
];

/**
 * Country to market, in the order the country redirects in vercel.json test
 * them. A market with `countries: null` takes every country not matched above
 * it. A request with no country at all stays on the default market.
 */
export const MARKET_COUNTRIES: { market: Market; countries: string[] | null }[] = [
  { market: "gbp", countries: ["GB"] },
  { market: "usd", countries: ["US"] },
  { market: "aud", countries: ["AU"] },
  { market: "eur-vat", countries: EU_COUNTRIES },
  { market: "eur", countries: null },
];

/** The market of the address the visitor is on (see the header comment). */
export function currentMarket(): Market {
  if (typeof window === "undefined") return DEFAULT_MARKET;
  return marketFromPath(window.location.pathname);
}

export function currentPrices() {
  return MARKETS[currentMarket()];
}

/** Text written with the default market's prices (a description, a whole page) in another market's. */
export function localisePrices(text: string, market: Market): string {
  const from = MARKETS[DEFAULT_MARKET];
  const to = MARKETS[market];
  return (["whole", "build", "monthly"] as const).reduce(
    (out, key) => out.split(from[key]).join(to[key]).split(inline(from[key])).join(inline(to[key])),
    text,
  );
}
