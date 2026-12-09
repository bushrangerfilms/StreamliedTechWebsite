import { Link } from "wouter";
import { useSeo } from "@/hooks/use-seo";
import { ROUTE_SEO } from "@/lib/seo-routes";
import { currentPrices } from "@/lib/pricing";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CLIENTS, ClientLogo, Testimonial } from "@/components/testimonial";

// Copy on this page is mirrored word for word in
// client/src/lib/seo-static-html.ts ("/about"). Change both together.
//
// Rules for this page: only IPM Enviro and Komplete Engineers are named, and
// only Eamonn Kennedy's approved quote is used. The two review slots stay
// empty until a client says their words may be used. No phone number. The
// page ends with one quiet call link instead of the ClosingCall block (Pete's
// brief site-about-upgrade-1209, 9 Dec 2026). Production builds refuse this
// page while a confirm marker or the draft box is left
// (vite-plugin-prerender-meta.ts).

export default function About() {
  useSeo(ROUTE_SEO.about);
  const prices = currentPrices();

  return (
    <div className="st-page">
      <SiteHeader />
      <main className="st-about">
        <section className="st-hero st-hero--page" data-testid="section-hero">
          <div className="st-wrap">
            <div className="st-draft" data-testid="box-draft">
              <p>
                Draft for Pete to check. The highlighted bits need your OK, and the two empty review slots need a client's permission, before this page goes live. A production build refuses this page while any of them is left.
              </p>
            </div>
            <h1 data-testid="text-hero-headline">About Streamlined Tech</h1>
            <p className="st-lede">
              We build custom apps for trade and service businesses. Your own app, built around how you already work, with everything in one place.
            </p>
            <dl className="st-facts" data-testid="list-facts">
              <div>
                <dt>Company</dt>
                <dd>Streamlined Digital Tech Limited, trading as Streamlined Tech</dd>
              </div>
              <div>
                <dt>Founder</dt>
                <dd>Pete Harris</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>Galway, Ireland, working with businesses in Ireland and overseas</dd>
              </div>
              <div>
                <dt>Started</dt>
                <dd>2025 <span className="st-confirm">[PETE TO CONFIRM]</span></dd>
              </div>
              <div>
                <dt>What we build</dt>
                <dd>Custom apps for trade and service businesses</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="st-section" data-testid="section-what">
          <div className="st-wrap st-about__row">
            <h2>What we do</h2>
            <div className="st-about__body">
              <p>
                We build each business its own app: one place for the jobs, customers and paperwork your office and crew work from. It replaces the paper, the spreadsheets and the few apps that don't talk to each other.
              </p>
              <p>What usually goes on it:</p>
              <ul className="st-list">
                <li>Every job from enquiry to invoice, and who is going where tomorrow.</li>
                <li>Job sheets and photos filled in on the phone and filed where the office can see them.</li>
                <li>Services, certs and renewals, with the reminder sent before they fall due.</li>
                <li>Fitting and visit days, with the customer reminded before you arrive.</li>
                <li>Quotes followed up after you send them, and a clear view of which invoices are due.</li>
                <li>The week's numbers on one screen.</li>
              </ul>
              <p>
                It can start as one screen for one job and grow from there. We link it to your accounting software rather than replace it: Xero links best, then QuickBooks.
              </p>
              <p>
                Once it's built, we host it, support it and keep refining it. For a business that needs more than one app, there is the Whole Business Build: a year of working alongside you and your team on the systems that run the whole business as one connected set.
              </p>
              <p>
                So far we have built for window and door companies, pest control, engineering firms and laboratories. <Link href="/industries">See the industries we build for</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="st-section" data-testid="section-story">
          <div className="st-wrap st-about__row">
            <h2>How we started, and how it has changed</h2>
            <div className="st-about__body">
              <p>
                Pete Harris started Streamlined Tech in 2025, after 17 years running video production companies. <span className="st-confirm">At first we built software and AI tools for all kinds of businesses. [PETE TO CONFIRM]</span>
              </p>
              <p>
                The work that made the clearest difference kept being the same thing: a business's own app, built around how it already runs. <span className="st-confirm">In 2026 we made that the whole business. [PETE TO CONFIRM]</span>
              </p>
              <p>
                The way we work came from the same place. Every app now starts with a phone call and a free demo built from that call. It gives you something real to react to within days, and editing is easier than creating.
              </p>
            </div>
          </div>
        </section>

        <section className="st-section st-section--tint" data-testid="section-how">
          <div className="st-wrap st-about__row">
            <h2>How it works</h2>
            <div className="st-about__body">
              <ol className="st-about__steps">
                <li>
                  <h3>A discovery call.</h3>
                  <p>10 to 15 minutes about how a job goes from the first enquiry to the invoice, and where it hurts.</p>
                </li>
                <li>
                  <h3>A free demo, built from that call.</h3>
                  <p>
                    If it looks like a fit, we build a demo of your own app, usually within a few days. It uses made-up sample data, so you can click anything. It costs you nothing.
                  </p>
                </li>
                <li>
                  <h3>A price in writing.</h3>
                  <p>A build fee and a monthly fee, in writing, before anything is built. A 50% deposit starts the build.</p>
                </li>
                <li>
                  <h3>The build.</h3>
                  <p>Done within 2 weeks of your go-ahead.</p>
                </li>
                <li>
                  <h3>Two weeks of field testing before the monthly fee starts.</h3>
                  <p>
                    You use it on your own jobs while we refine it. You pay the second half of the build once it is working for you, and the monthly fee starts after that.
                  </p>
                </li>
                <li>
                  <h3>A product manager looks after it from then on.</h3>
                  <p>Your app has a dedicated product manager, support from real people, a Feedback button and ongoing refinements.</p>
                </li>
              </ol>
              <p>
                <Link href="/how-it-works">How it works, step by step</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="st-section" data-testid="section-values">
          <div className="st-wrap st-about__row">
            <h2>What we stand for</h2>
            <div className="st-about__body">
              <ul className="st-about__values">
                <li>
                  <h3>Simple to use.</h3>
                  <p>Few clicks, every button named for what it does, and nobody has needed training so far.</p>
                </li>
                <li>
                  <h3>Built around how you work.</h3>
                  <p>The app fits your business. Your business doesn't have to fit the app.</p>
                </li>
                <li>
                  <h3>Straight answers.</h3>
                  <p>
                    If an app wouldn't help your business, we'll tell you. Sometimes a simple no-code tool is the right answer, and we'll say so.
                  </p>
                </li>
                <li>
                  <h3>The price up front.</h3>
                  <p>In writing before anything is built. No charge per user.</p>
                </li>
                <li>
                  <h3>Looked after by people.</h3>
                  <p>Tell us what isn't right through the Feedback button and we change it and let you know.</p>
                </li>
              </ul>
              <p className="st-aside-line">We're all about efficiency. That's why people come to us.</p>
            </div>
          </div>
        </section>

        <section className="st-section" data-testid="section-who">
          <div className="st-wrap st-about__row">
            <h2>Who's behind it</h2>
            <div className="st-about__body">
              <div className="st-about__founder">
                <figure className="st-person__photo">
                  <img src="/images/pete-harris.jpg" alt="Pete Harris" width="640" height="640" loading="lazy" decoding="async" />
                  <figcaption>
                    <strong>Pete Harris</strong>
                    <span>Founder, Streamlined Tech</span>
                  </figcaption>
                </figure>
                <div>
                  <p>
                    Pete Harris founded Streamlined Tech and builds the apps. He has run his own companies since 2007, most of that time in video production.
                  </p>
                  <p>
                    His work has covered video production, workplace safety and training, property, farming, pest control and engineering.
                  </p>
                  <p>Once an app is live, it has its own dedicated product manager who looks after it day to day.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="st-section st-section--tint" data-testid="section-cost">
          <div className="st-wrap st-about__row">
            <h2>What it costs</h2>
            <div className="st-about__body">
              <div className="st-about__prices">
                <div className="st-about__price">
                  <h3>One app</h3>
                  <dl className="st-about__figures">
                    <div>
                      <dt>Build</dt>
                      <dd>
                        <strong>{prices.build}</strong>
                      </dd>
                    </div>
                    <div>
                      <dt>Monthly</dt>
                      <dd>
                        <strong>{prices.monthly}</strong>
                      </dd>
                    </div>
                  </dl>
                  <p>
                    The monthly fee covers hosting, storage, support from real people and ongoing refinements to what we built. No charge per user.
                  </p>
                  <p>A genuinely new feature later is priced separately, at a fraction of the first build.</p>
                </div>
                <div className="st-about__price">
                  <h3>The Whole Business Build</h3>
                  <dl className="st-about__figures">
                    <div>
                      <dt>Build</dt>
                      <dd>
                        <strong>{prices.whole}</strong>
                      </dd>
                    </div>
                  </dl>
                  <p>
                    Twelve months working alongside you and your team, on site and off, building the systems to run the whole business as one connected set.
                  </p>
                  <p>Pete takes on no more than 2 of these a year, because he does the work himself.</p>
                </div>
              </div>
              <p>
                <Link href="/pricing">Full pricing, and what the monthly fee covers</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="st-section" data-testid="section-reviews">
          <div className="st-wrap st-about__row">
            <h2>What our clients say</h2>
            <div className="st-about__body">
              <div className="st-about__clients">
                <div className="st-about__client">
                  <ClientLogo client="ipm" small />
                  <h3>IPM Enviro</h3>
                  <p>{CLIENTS.ipm.line}</p>
                </div>
                <div className="st-about__client">
                  <ClientLogo client="komplete" small />
                  <h3>Komplete Engineers</h3>
                  <p>{CLIENTS.komplete.line}</p>
                </div>
              </div>
              <Testimonial quote="ipmMain" />
              <div className="st-about__slots">
                <div className="st-about__slot" data-testid="slot-review-1">
                  <p>
                    <span className="st-confirm">[PETE TO CONFIRM] Review slot 1:</span> kept free for a client review you are collecting. It goes live only once the client has said we can use their words.
                  </p>
                </div>
                <div className="st-about__slot" data-testid="slot-review-2">
                  <p>
                    <span className="st-confirm">[PETE TO CONFIRM] Review slot 2:</span> kept free for a client review you are collecting. It goes live only once the client has said we can use their words.
                  </p>
                </div>
              </div>
              <p className="st-small">
                We only name clients who have said we can. <Link href="/reviews">Read what our customers say</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="st-section" data-testid="section-company">
          <div className="st-wrap st-about__row">
            <h2>Company details</h2>
            <div className="st-about__body">
              <p>
                Streamlined Tech is a trading name of Streamlined Digital Tech Limited, registered in Ireland, company number 805162.
              </p>
              <p>Registered office: Castleblakeney, Ballinasloe, Co. Galway, H53 YA97.</p>
              <p>
                Email: <a href="mailto:peter@streamlinedai.tech">peter@streamlinedai.tech</a>
              </p>
              <p>Site visits by arrangement.</p>
            </div>
          </div>
        </section>

        <section className="st-about__end" data-testid="section-end">
          <div className="st-wrap">
            <p className="st-small">
              Want to talk about your own business? <Link href="/contact" data-testid="link-call-end">Ask for a call</Link> and we'll call you for 10 to 15 minutes.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
