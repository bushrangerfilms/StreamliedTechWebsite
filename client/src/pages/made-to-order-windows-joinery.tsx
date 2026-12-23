import { Link } from "wouter";
import { useSeo } from "@/hooks/use-seo";
import { ROUTE_SEO } from "@/lib/seo-routes";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ClosingCall } from "@/components/closing-call";
import { ScreenShot } from "@/components/screen-shot";
import { TradeChange, TradeCost, TradeFaq } from "@/components/trade-sections";

// A trade page (Pete, 23 Dec 2026: "Go with your best recommendations for max
// traffic", approving the held fifth page). Copy on this page is mirrored word
// for word in client/src/lib/seo-static-html.ts. Change both together: the
// build fails if they drift.
//
// Rules: strictly generic for made-to-order windows and joinery businesses.
// The facts used are surveying, custom specs, workshop tracking, fitting
// schedules, quotes and invoices, and nothing more. No client, town, trade
// heritage, figure, result or claim is added, and nothing here may point at
// the one firm this was built for. Prices come only from
// client/src/lib/pricing.ts. The sample screens are the existing made-up ones;
// never a client app screen. One call button only: the ClosingCall at the end.
// No client is named on this page and it carries no testimonial.

export default function MadeToOrderWindowsJoinery() {
  useSeo(ROUTE_SEO.madeToOrder);

  return (
    <div className="st-page">
      <SiteHeader />
      <main>
        <section className="st-hero st-hero--page" data-testid="section-hero">
          <div className="st-wrap">
            <h1 data-testid="text-hero-headline">Software for made-to-order windows and joinery</h1>
            <p className="st-lede">
              If your made-to-order windows and joinery business runs on notebooks, a spreadsheet and a lot of phone calls, we can build you one app for all of it.
            </p>
            <p>
              Every job from the first survey to the final invoice, what each custom spec needs, and who is fitting where tomorrow.
            </p>
            <p>
              It is built around how your workshop already works, so you don't have to bend to someone else's software.
            </p>
          </div>
        </section>

        <section className="st-section" data-testid="section-board">
          <div className="st-wrap">
            <h2>What goes on your board</h2>
            <p className="st-narrow">
              We have built an app for a made-to-order windows and joinery business. This is the kind of thing that goes on the board.
            </p>
            <div className="st-beside">
              <div>
                <h3>Surveys and custom specs</h3>
                <p>
                  The survey details and the custom spec for each job are kept on that job, so the workshop works from what was agreed.
                </p>
                <h3>Where every job is</h3>
                <p>
                  Every job sits on one board, from the first enquiry to fitted. You can see what is waiting on a quote, what is in the workshop and what is booked for fitting.
                </p>
              </div>
              <ScreenShot screen="jobBoard" />
            </div>
            <div className="st-beside">
              <div>
                <h3>Fitting schedules</h3>
                <p>
                  Fitting sits on a calendar, so you can see who is fitting where tomorrow.
                </p>
                <p>
                  The sample screens on this page come from apps for other kinds of business. They show the sort of screen we mean. Yours is built around your own jobs and specs.
                </p>
              </div>
              <ScreenShot screen="calendar" />
            </div>
            <div className="st-beside">
              <div>
                <h3>Quotes and invoices</h3>
                <p>
                  Quotes and invoices come from the same job, and you can see the profit on each finished job.
                </p>
              </div>
              <ScreenShot screen="invoices" />
            </div>
          </div>
        </section>

        <TradeChange />
        <TradeCost />
        <TradeFaq trade="madeToOrder" />

        <section className="st-section st-section--tint" data-testid="section-more">
          <div className="st-wrap st-narrow">
            <p>
              We have also built <Link href="/window-and-door-software">software for window and door companies</Link>. See all the <Link href="/industries">industries we build custom apps for</Link>.
            </p>
          </div>
        </section>

        <ClosingCall />
      </main>
      <SiteFooter />
    </div>
  );
}
