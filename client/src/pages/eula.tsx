import { AppWindow, Building2, FileText, Gavel, KeyRound, Link2, Mail, Power, RefreshCw, Scale, ShieldCheck, UserCheck } from "lucide-react";
import { useSeo } from "@/hooks/use-seo";
import { ROUTE_SEO } from "@/lib/seo-routes";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LegalContents } from "@/components/legal-contents";

// End-user licence agreement for the private apps Streamlined Tech builds for
// its business clients (first needed for the Lambstongue QuickBooks app, whose
// Intuit production settings ask for a EULA link). Pete, 2 Dec 2026: "yes, put
// it on streamlinedai.tech/eula". Wording from the draft in
// ~/grokbot/lt-intuit-prod-1202/EULA-DRAFT.md; company facts match terms.tsx.

// The titles must match the <h2> headings below word for word.
const SECTIONS = [
  { n: 1, title: "Who we are", icon: Building2 },
  { n: 2, title: "Who this agreement is for", icon: UserCheck },
  { n: 3, title: "Your licence", icon: AppWindow },
  { n: 4, title: "Logins", icon: KeyRound },
  { n: 5, title: "Connecting QuickBooks and other services", icon: Link2 },
  { n: 6, title: "Your data", icon: ShieldCheck },
  { n: 7, title: "Fair use", icon: FileText },
  { n: 8, title: "Availability and changes", icon: RefreshCw },
  { n: 9, title: "Our liability", icon: Scale },
  { n: 10, title: "When this licence ends", icon: Power },
  { n: 11, title: "Governing law and courts", icon: Gavel },
  { n: 12, title: "Contact", icon: Mail },
];

export default function Eula() {
  useSeo(ROUTE_SEO.eula);

  return (
    <div className="st-page">
      <SiteHeader />
      <main>
        <article className="st-legal" data-testid="article-legal">
          <div className="st-wrap st-narrow">
          <h1 data-testid="text-hero-headline">End-User Licence Agreement</h1>
          <LegalContents sections={SECTIONS} />
          <p>
            <strong>Last updated:</strong> 2 December 2026
          </p>
          <p>
            This agreement covers your use of an app that Streamlined Tech has built for the business you work for or with (the "app"). By signing in to the app, you agree to it.
          </p>
          <h2 id="section-1">1. Who we are</h2>
          <p>
            The app is supplied by Streamlined Digital Tech Limited, trading as Streamlined Tech ("we", "us", "our").
          </p>
          <ul>
            <li>Registered in Ireland, company number 805162</li>
            <li>Registered office: Castleblakeney, Ballinasloe, Co. Galway, H53 YA97</li>
            <li>Email: peter@streamlinedai.tech</li>
          </ul>
          <h2 id="section-2">2. Who this agreement is for</h2>
          <p>
            Each app is a private app, built for one business (the "client") under a separate written agreement between that business and us. This agreement covers the people the client allows to use the app ("you").
          </p>
          <p>
            If anything in this agreement differs from the client's written agreement with us, the client's agreement prevails.
          </p>
          <h2 id="section-3">3. Your licence</h2>
          <p>
            We give the client and the people it allows a licence to use the app for the client's own business, for as long as the client's agreement with us is in force. The licence is not exclusive and cannot be transferred.
          </p>
          <p>
            You may not resell the app, share access with anyone outside the client's business, copy it, or try to take it apart to see how it works.
          </p>
          <h2 id="section-4">4. Logins</h2>
          <p>
            Each person has their own login. Keep your login details to yourself, and tell the client's administrator straight away if you think someone else has used them.
          </p>
          <h2 id="section-5">5. Connecting QuickBooks and other services</h2>
          <p>
            Some apps can connect to the client's QuickBooks Online company using Intuit's own sign-in. Only someone the client has authorised can make that connection, and it can be disconnected at any time from the app's settings or from the client's QuickBooks account.
          </p>
          <p>
            QuickBooks is a product of Intuit Inc. Your use of QuickBooks is covered by Intuit's own terms, and we are not responsible for QuickBooks itself. The same applies to any other outside service the client chooses to connect.
          </p>
          <h2 id="section-6">6. Your data</h2>
          <p>
            The client owns its data. We use it only to run the app for the client, as set out in our <a href="/privacy">privacy policy</a> and in the client's agreement with us.
          </p>
          <p>
            Connection keys for services such as QuickBooks are held on our servers and are never shown in your browser. Data from the client's QuickBooks company is only used for that client, and is not used to train any AI model.
          </p>
          <h2 id="section-7">7. Fair use</h2>
          <p>
            Do not use the app to break the law, to upload anything harmful, to try to reach data you are not entitled to see, or to interfere with how the app runs.
          </p>
          <h2 id="section-8">8. Availability and changes</h2>
          <p>
            We work to keep the app available and secure, but we cannot promise it will always be available or free of errors. We may update the app from time to time.
          </p>
          <h2 id="section-9">9. Our liability</h2>
          <p>
            Nothing in this agreement limits any liability that cannot be limited under Irish law.
          </p>
          <p>
            Otherwise, our liability is as set out in the client's written agreement with us, and we are not liable for any indirect or consequential loss.
          </p>
          <h2 id="section-10">10. When this licence ends</h2>
          <p>
            Your licence ends when the client's agreement with us ends, when the client removes your access, or earlier if you break this agreement. When it ends, you must stop using the app. The client's right to a copy of its data is set out in its agreement with us.
          </p>
          <h2 id="section-11">11. Governing law and courts</h2>
          <p>
            This agreement, and any dispute or claim arising from it, is governed by the laws of Ireland. The courts of Ireland have exclusive jurisdiction over any such dispute or claim.
          </p>
          <h2 id="section-12">12. Contact</h2>
          <p>
            If you have a question about this agreement, email peter@streamlinedai.tech or write to:
          </p>
          <p>
            Streamlined Digital Tech Limited, Castleblakeney, Ballinasloe, Co. Galway, H53 YA97
          </p>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
