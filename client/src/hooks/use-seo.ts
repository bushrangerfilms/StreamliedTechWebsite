import { useEffect } from "react";
import { currentMarket, localisePrices } from "@/lib/pricing";
import { hreflangAlternates, pageUrl, type RouteSeo } from "@/lib/seo-routes";

type SeoOptions = Pick<RouteSeo, "title" | "description" | "canonical" | "noindex">;

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function addLink(attributes: Record<string, string>) {
  const el = document.createElement("link");
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  document.head.appendChild(el);
}

/**
 * The prerendered file carries the right head for the page that was opened;
 * this keeps it right as the visitor moves around. Every page calls it, so
 * each call sets the whole head for its route, in the visitor's market:
 * prices in the description, a self canonical and the hreflang set. A noindex
 * page (the 404) has neither a canonical nor hreflang.
 */
export function useSeo({ title, description, canonical, noindex }: SeoOptions) {
  useEffect(() => {
    const market = currentMarket();
    const localDescription = localisePrices(description, market);

    document.title = title;
    setMeta("name", "description", localDescription);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", localDescription);

    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta[property="og:url"], meta[name="robots"]')
      .forEach((el) => el.remove());

    if (noindex) setMeta("name", "robots", "noindex, follow");
    if (!canonical) return;
    const url = pageUrl(market, canonical);
    addLink({ rel: "canonical", href: url });
    setMeta("property", "og:url", url);
    for (const alternate of hreflangAlternates(canonical)) addLink({ rel: "alternate", ...alternate });
  }, [title, description, canonical, noindex]);
}
