// Part of the build gate (script/check-prerender-mirrors.ts): plays requests
// through the redirects in vercel.json the way Vercel applies them (in order,
// first match wins) and fails the build if
//   - a crawler gets a different status or Location from a person,
//   - a market address (/uk, /us, /aus, /intl) is redirected at all,
//   - a default address is not sent once to the visitor's market (or kept, for
//     Ireland, the EU and no country), or
//   - any redirect loops.
// Pete, 30 Nov 2026: "Keep redirecting everyone, crawler included."
import { existsSync } from "node:fs";
import path from "node:path";
import { DEFAULT_MARKET, EU_COUNTRIES, MARKETS, marketPath, type Market } from "../client/src/lib/pricing";
import { PRERENDER_ROUTES } from "../client/src/lib/seo-routes";
import { COUNTRY_HEADER, type Redirect } from "./market-routing";

export type VercelConfig = { redirects?: Redirect[]; headers?: { has?: unknown; missing?: unknown }[]; routes?: unknown };

const PERSON = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const CRAWLERS = [
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  "WhatsApp/2.23.20.0",
];

/** The market each country belongs to, written out here so the routing is checked against the decision, not against itself. */
const COUNTRY_MARKETS: [string | undefined, Market][] = [
  [undefined, DEFAULT_MARKET],
  ...EU_COUNTRIES.map((c): [string, Market] => [c, DEFAULT_MARKET]),
  ["GB", "gbp"],
  ["US", "usd"],
  ["AU", "aud"],
  ...["NZ", "CA", "IN", "CH", "NO", "ZA"].map((c): [string, Market] => [c, "eur"]),
];

type Answer = { status: number; location?: string };

/** A vercel.json source as a pattern. Only the forms this site uses; anything else fails the gate. */
function sourcePattern(source: string): { regex: RegExp; names: string[] } {
  const names: string[] = [];
  const parts = source.split("/").slice(1).map((part) => {
    const param = part.match(/^:(\w+)(?:\(([\w|-]+)\)|(\*))?$/);
    if (param) {
      names.push(param[1]);
      return param[3] ? "(.*)" : `(${param[2] ?? "[^/]+"})`;
    }
    if (!/^[\w.-]*$/.test(part)) throw new Error(`the routing check cannot read the redirect source ${source}`);
    return part.replace(/\./g, "\\.");
  });
  return { regex: new RegExp(`^/${parts.join("/")}$`), names };
}

/** What Vercel answers before it looks for a file: the first matching redirect, or 200 here. */
function answer(redirects: Redirect[], address: string, headers: Record<string, string>): Answer {
  const holds = (c: { type: string; key: string; value?: string }) => {
    if (c.type !== "header") throw new Error(`the routing check cannot read a "${c.type}" condition`);
    const got = headers[c.key.toLowerCase()];
    return got !== undefined && (c.value === undefined || new RegExp(`^${c.value}$`).test(got));
  };
  for (const r of redirects) {
    const { regex, names } = sourcePattern(r.source);
    const hit = address.match(regex);
    if (!hit || !(r.has ?? []).every(holds) || (r.missing ?? []).some(holds)) continue;
    const location = names.reduce((to, name, i) => to.replace(new RegExp(`:${name}\\*?`), hit[i + 1]), r.destination);
    return { status: r.statusCode ?? (r.permanent === false ? 307 : 308), location };
  }
  return { status: 200 };
}

const show = (a: Answer) => (a.location ? `${a.status} ${a.location}` : String(a.status));

export function checkRouting(vercel: VercelConfig, repoRoot: string): string[] {
  const errors = new Set<string>();
  const redirects = vercel.redirects ?? [];

  // Nothing but the visitor's country may change what an address answers.
  for (const r of redirects) {
    for (const c of [...(r.has ?? []), ...(r.missing ?? [])] as { type: string; key: string }[]) {
      if (c.type !== "header" || c.key.toLowerCase() !== COUNTRY_HEADER) {
        errors.add(`redirect ${r.source} -> ${r.destination} tests ${c.key}: only ${COUNTRY_HEADER} may be tested, so a crawler is treated like a person`);
      }
    }
  }
  if (vercel.routes) errors.add("vercel.json has routes: use redirects, which this check reads");
  if ((vercel.headers ?? []).some((h) => h.has || h.missing)) errors.add("vercel.json has a conditional header rule: every visitor and crawler must get the same answer");
  for (const file of ["middleware.ts", "middleware.js"]) {
    if (existsSync(path.join(repoRoot, file))) errors.add(`${file} exists: this check cannot see what it answers to a crawler`);
  }
  if (errors.size) return Array.from(errors);

  const markets = Object.keys(MARKETS) as Market[];
  const pages = PRERENDER_ROUTES.map((r) => r.path);
  const live = new Set(markets.flatMap((m) => pages.map((p) => marketPath(m, p))));
  // Every page in every market, plus a concrete address for each retired redirect.
  const retired = redirects.filter((r) => !r.has).map((r) => r.source.replace(/:\w+(\([^)]*\)|\*)?/g, "x"));

  try {
    for (const [country, market] of COUNTRY_MARKETS) {
      const where = country ?? "no country";
      const ask = (address: string, agent: string) =>
        answer(redirects, address, { "user-agent": agent, ...(country ? { [COUNTRY_HEADER]: country } : {}) });

      for (const address of [...Array.from(live), ...retired]) {
        const person = ask(address, PERSON);
        for (const agent of CRAWLERS) {
          const crawler = ask(address, agent);
          if (show(crawler) !== show(person)) {
            errors.add(`${address} from ${where}: a person gets ${show(person)} but a crawler (${agent}) gets ${show(crawler)}`);
          }
        }
        for (const agent of [PERSON, ...CRAWLERS]) {
          const seen = new Set<string>([address]);
          let at = address;
          for (let step = ask(at, agent); step.location; step = ask(at, agent)) {
            at = step.location;
            if (seen.has(at) || seen.size > 5) {
              errors.add(`${address} from ${where}: redirect loop (${[...Array.from(seen), at].join(" -> ")})`);
              break;
            }
            seen.add(at);
          }
          if (!ask(at, agent).location && !live.has(at)) errors.add(`${address} from ${where}: ends at ${at}, which is not a page`);
        }
      }

      for (const page of pages) {
        for (const m of markets) {
          const address = marketPath(m, page);
          // A default address moves to the visitor's market; a market address never moves.
          const to = m === DEFAULT_MARKET ? marketPath(market, page) : address;
          const want: Answer = to === address ? { status: 200 } : { status: 307, location: to };
          for (const agent of [PERSON, ...CRAWLERS]) {
            const got = ask(address, agent);
            if (show(got) !== show(want)) errors.add(`${address} from ${where}: must answer ${show(want)}, answers ${show(got)} (${agent})`);
          }
        }
      }
    }
  } catch (err) {
    errors.add(err instanceof Error ? err.message : String(err));
  }
  return Array.from(errors);
}
