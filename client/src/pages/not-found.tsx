import { Link } from "wouter";
import { useSeo } from "@/hooks/use-seo";
import { ROUTE_SEO } from "@/lib/seo-routes";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  // An address with no page is answered with status 404 and 404.html, which
  // carries the same words (client/src/lib/seo-static-html.ts, "/404"). This
  // is also what a client-side move to a missing address shows.
  useSeo(ROUTE_SEO.notFound);

  return (
    <div className="st-page">
      <SiteHeader />
      <main>
        <section className="st-hero st-hero--page">
          <div className="st-wrap">
            <h1>Page not found</h1>
            <p className="st-lede">
              That page does not exist, or it has moved. <Link href="/">Head back to the home page</Link>, or{" "}
              <Link href="/contact">ask for a call</Link>.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
