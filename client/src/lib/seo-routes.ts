import { DEFAULT_MARKET, EU_COUNTRIES, MARKETS, inline, marketPath, type Market } from "./pricing";
import { faqPlainText as siteFaqPlainText } from "./faq";
import { AREA_SERVED, faqPlainText, type TradeKey } from "./trade-faq";

export const SITE_ORIGIN = "https://streamlinedai.tech";
export const ORG_ID = `${SITE_ORIGIN}/#organization`;
export const FOUNDER_LINKEDIN = "https://www.linkedin.com/in/peter-harris-62b05a57/";

const ABOUT_DESCRIPTION =
  "About Streamlined Tech: custom apps for trade and service businesses. How we started, how we work, what we stand for, what it costs, who's behind it and what clients say.";

/** A page's full address in a market. */
export function pageUrl(market: Market, path: string): string {
  return `${SITE_ORIGIN}${marketPath(market, path)}`;
}

/**
 * The hreflang set every indexable page carries, the same on all of a page's
 * market copies. Each EU country is listed against the default (euro + VAT)
 * address, matching who is shown it; "en" is everywhere else; x-default is the
 * default address.
 */
export function hreflangAlternates(path: string): { hreflang: string; href: string }[] {
  const to = (hreflang: string, market: Market) => ({ hreflang, href: pageUrl(market, path) });
  return [
    to("en-IE", DEFAULT_MARKET),
    ...EU_COUNTRIES.filter((c) => c !== "IE").map((c) => to(`en-${c}`, DEFAULT_MARKET)),
    to("en-GB", "gbp"),
    to("en-US", "usd"),
    to("en-AU", "aud"),
    to("en", "eur"),
    to("x-default", DEFAULT_MARKET),
  ];
}

export interface RouteSeo {
  /** Path the crawler requests. Also the prerendered file's name. */
  path: string;
  title: string;
  description: string;
  /**
   * Path only, without a market prefix (pageUrl adds it). Aliased routes point
   * at the path they should be indexed under. Empty means no canonical.
   */
  canonical: string;
  /** Keep out of results. Crawling stays allowed so the tag is seen. */
  noindex?: boolean;
  /**
   * Path of a 1200x630 share image, when a route should not use the shell's
   * generic card. Only the prerendered head uses it: link scrapers never run
   * the client, so there is no runtime counterpart.
   */
  image?: string;
  /**
   * LCP image preloads for this route. The prerender plugin strips the
   * shell's image preloads and injects these instead, so a route
   * preloads only what it needs.
   */
  preloads?: { href: string; media?: string }[];
  /**
   * Route-specific JSON-LD, injected into the prerendered head alongside
   * the shell's organisation node. Baked at build time on purpose: AI and
   * search crawlers that read raw HTML without running JavaScript still
   * see it.
   */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /**
   * Static crawlable body mirrors used to be a `staticHtml` field here.
   * They now live in seo-static-html.ts, keyed by path, so they stay out
   * of the client bundle (every page imports this file at runtime; the
   * mirrors are build-time-only bytes). The prerender plugin reads them
   * from there. Keep each mirror a faithful copy of its page's rendered
   * text - script/check-prerender-mirrors.ts enforces it at build time.
   */
}

/**
 * One source of truth for per-route metadata.
 *
 * Both consumers read from here on purpose. The runtime `useSeo` hook sets
 * these for real visitors, and the prerender build step bakes the same values
 * into a static file per route for crawlers that do not run JavaScript
 * (Facebook and LinkedIn among them). Keeping one table means the two cannot
 * drift, which is the failure this whole thing exists to prevent.
 */
/**
 * Structured data for a trade page: one Service and one FAQPage. No Offer,
 * price field, rating, review or award, ever. The FAQ answers are the visible
 * answers word for word (client/src/lib/trade-faq.ts). The cost answer carries
 * the default market's price here; the build swaps in each market's own when
 * it writes that market's copy of the page (vite-plugin-prerender-meta.ts).
 */
function tradeJsonLd(trade: TradeKey, name: string, serviceType: string, description: string) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name,
      serviceType,
      description,
      provider: { "@type": "ProfessionalService", name: "Streamlined Tech", url: `${SITE_ORIGIN}/` },
      areaServed: AREA_SERVED.map((country) => ({ "@type": "Country", name: country })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqPlainText(trade, MARKETS[DEFAULT_MARKET].build, inline(MARKETS[DEFAULT_MARKET].monthly)).map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];
}

const TRADE_DESCRIPTIONS = {
  windowDoor:
    "One app for your jobs, measuring, fitting and van loads, built around how your window and door business already runs. Free demo first if it looks like a fit.",
  pestControl:
    "An app where technicians scan each unit, log what they find and the visit report writes itself. Built around how your pest control company already works.",
  engineering:
    "Quotes that chase themselves, projects set up in one tap and every live project at a glance. Built around how your engineering firm already works.",
  madeToOrder:
    "One app for your surveys, custom specs, workshop and fitting, built around how your made-to-order windows and joinery business already runs. Free demo first if it looks like a fit.",
  laboratory:
    "Customers mark samples ready and drivers see the pickups on a map in driving order. A sample collection app built around how your laboratory already works.",
};

export const ROUTE_SEO = {
  home: {
    path: "/",
    title: "Custom Apps for Trade and Service Businesses | Streamlined Tech",
    description:
      "One board for your jobs, customers and paperwork, built around how you already work. Tell us how you run things and we'll build you a free demo.",
    canonical: "/",
    image: "/images/og-card-home.png",
  },
  howItWorks: {
    path: "/how-it-works",
    title: "How It Works | Streamlined Tech",
    description:
      "A phone call, a free demo if it fits, a price in writing, the build, two weeks of testing on your own jobs, then we look after it.",
    canonical: "/how-it-works",
  },
  ourWork: {
    path: "/our-work",
    title: "Our Work | Streamlined Tech",
    description:
      "Custom apps Streamlined Tech has built for IPM Enviro and Komplete Engineers, and what each one does.",
    canonical: "/our-work",
  },
  about: {
    path: "/about",
    title: "About Streamlined Tech",
    description: ABOUT_DESCRIPTION,
    canonical: "/about",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${SITE_ORIGIN}/about#webpage`,
        url: `${SITE_ORIGIN}/about`,
        name: "About Streamlined Tech",
        description: ABOUT_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "Streamlined Tech", url: `${SITE_ORIGIN}/` },
        about: { "@id": ORG_ID },
        mainEntity: { "@id": ORG_ID },
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": ORG_ID,
        name: "Streamlined Tech",
        legalName: "Streamlined Digital Tech Limited",
        url: `${SITE_ORIGIN}/`,
        logo: `${SITE_ORIGIN}/images/logo-mark.png`,
        description:
          "Custom apps for trade and service businesses. Your own app, built around how you already work, with everything in one place.",
        foundingDate: "2025",
        founder: {
          "@type": "Person",
          name: "Pete Harris",
          jobTitle: "Founder",
          image: `${SITE_ORIGIN}/images/pete-harris.jpg`,
          sameAs: [FOUNDER_LINKEDIN],
        },
        identifier: {
          "@type": "PropertyValue",
          name: "Company registration number",
          value: "805162",
        },
        email: "peter@streamlinedai.tech",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Castleblakeney",
          addressLocality: "Ballinasloe",
          addressRegion: "Co. Galway",
          postalCode: "H53 YA97",
          addressCountry: "IE",
        },
        areaServed: AREA_SERVED.map((name) => ({ "@type": "Country", name })),
        knowsAbout: [
          "custom apps for trade and service businesses",
          "job management",
          "service reminders",
          "job sheets",
        ],
      },
    ],
  },
  contact: {
    path: "/contact",
    title: "Ask for a Call | Streamlined Tech",
    description:
      "Ask for a call and we'll call you for 10 to 15 minutes about how your business runs. If an app wouldn't help, we'll tell you.",
    canonical: "/contact",
  },
  industries: {
    path: "/industries",
    title: "Industries We Build Custom Apps For | Streamlined Tech",
    description:
      "The kinds of business we have built custom apps for: window and door companies, made-to-order windows and joinery, pest control, engineering firms and laboratories.",
    canonical: "/industries",
  },
  pricing: {
    path: "/pricing",
    title: "Pricing | Custom App Cost for Trade Businesses | Streamlined Tech",
    // The default market's prices; the build swaps in each market's own.
    description: `A build fee ${inline(MARKETS[DEFAULT_MARKET].build)}, then ${inline(MARKETS[DEFAULT_MARKET].monthly)}, which includes hosting, human support and ongoing app refinements. You get the price in writing before anything is built.`,
    canonical: "/pricing",
  },
  faq: {
    path: "/faq",
    title: "FAQ | Custom Apps for Trade Businesses | Streamlined Tech",
    description:
      "Answers about cost, the free demo, how long a custom app takes, field testing, and who looks after it afterwards.",
    canonical: "/faq",
    // The answers are the visible answers word for word (client/src/lib/faq.ts).
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: siteFaqPlainText({
        build: MARKETS[DEFAULT_MARKET].build,
        monthly: inline(MARKETS[DEFAULT_MARKET].monthly),
      }).map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  },
  reviews: {
    path: "/reviews",
    title: "Reviews | What Trade Businesses Say | Streamlined Tech",
    description:
      "What IPM Enviro and Komplete Engineers say about the custom apps Streamlined Tech built for them.",
    canonical: "/reviews",
  },
  windowDoor: {
    path: "/window-and-door-software",
    title: "Software for Window and Door Companies | Streamlined Tech",
    description: TRADE_DESCRIPTIONS.windowDoor,
    canonical: "/window-and-door-software",
    jsonLd: tradeJsonLd("windowDoor", "Software for window and door companies", "Software for window and door companies", TRADE_DESCRIPTIONS.windowDoor),
  },
  pestControl: {
    path: "/pest-control-app",
    title: "Job Management App for Pest Control Companies | Streamlined Tech",
    description: TRADE_DESCRIPTIONS.pestControl,
    canonical: "/pest-control-app",
    jsonLd: tradeJsonLd("pestControl", "Job management app for pest control companies", "Job management app for pest control companies", TRADE_DESCRIPTIONS.pestControl),
  },
  engineering: {
    path: "/engineering-firm-software",
    title: "Project Software for Engineering Firms | Streamlined Tech",
    description: TRADE_DESCRIPTIONS.engineering,
    canonical: "/engineering-firm-software",
    jsonLd: tradeJsonLd("engineering", "Project software for engineering firms", "Project software for engineering firms", TRADE_DESCRIPTIONS.engineering),
  },
  laboratory: {
    path: "/laboratory-sample-collection-app",
    title: "Sample Collection App for Laboratories | Streamlined Tech",
    description: TRADE_DESCRIPTIONS.laboratory,
    canonical: "/laboratory-sample-collection-app",
    jsonLd: tradeJsonLd("laboratory", "Sample collection app for laboratories", "Sample collection app for laboratories", TRADE_DESCRIPTIONS.laboratory),
  },
  madeToOrder: {
    path: "/made-to-order-windows-joinery",
    title: "Software for Made-to-Order Windows and Joinery | Streamlined Tech",
    description: TRADE_DESCRIPTIONS.madeToOrder,
    canonical: "/made-to-order-windows-joinery",
    jsonLd: tradeJsonLd("madeToOrder", "Software for made-to-order windows and joinery", "Software for made-to-order windows and joinery", TRADE_DESCRIPTIONS.madeToOrder),
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy | Streamlined Tech",
    description:
      "What personal data Streamlined Tech holds, why, who it is shared with, how long it is kept and what your rights are.",
    canonical: "/privacy",
  },
  terms: {
    path: "/terms",
    title: "Website Terms of Use | Streamlined Tech",
    description: "The terms that apply to the Streamlined Tech website and to any demo we send you.",
    canonical: "/terms",
  },
  eula: {
    path: "/eula",
    title: "End-User Licence Agreement | Streamlined Tech",
    description: "The licence that covers the private apps Streamlined Tech builds for its business clients.",
    canonical: "/eula",
  },
  notFound: {
    path: "/404",
    title: "Page not found | Streamlined Tech",
    description: "That page does not exist.",
    canonical: "",
    noindex: true,
  },
} satisfies Record<string, RouteSeo>;

/**
 * Routes that get a prerendered HTML file in every market. The 404 route is
 * not one of them: it is written once, as 404.html, which Vercel serves with
 * status 404 for any address that has no file.
 */
export const PRERENDER_ROUTES: RouteSeo[] = [
  ROUTE_SEO.home,
  ROUTE_SEO.howItWorks,
  ROUTE_SEO.ourWork,
  ROUTE_SEO.about,
  ROUTE_SEO.contact,
  ROUTE_SEO.industries,
  ROUTE_SEO.pricing,
  ROUTE_SEO.faq,
  ROUTE_SEO.reviews,
  ROUTE_SEO.windowDoor,
  ROUTE_SEO.pestControl,
  ROUTE_SEO.engineering,
  ROUTE_SEO.laboratory,
  ROUTE_SEO.madeToOrder,
  ROUTE_SEO.privacy,
  ROUTE_SEO.terms,
  ROUTE_SEO.eula,
];
