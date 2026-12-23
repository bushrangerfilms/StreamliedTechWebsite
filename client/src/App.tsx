import { Switch, Route, Router as MarketRouter } from "wouter";
import { MARKET_PATHS, currentMarket } from "@/lib/pricing";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import HowItWorks from "@/pages/how-it-works";
import OurWork from "@/pages/our-work";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import Industries from "@/pages/industries";
import Pricing from "@/pages/pricing";
import Faq from "@/pages/faq";
import Reviews from "@/pages/reviews";
import WindowAndDoorSoftware from "@/pages/window-and-door-software";
import PestControlApp from "@/pages/pest-control-app";
import MadeToOrderWindowsJoinery from "@/pages/made-to-order-windows-joinery";
import EngineeringFirmSoftware from "@/pages/engineering-firm-software";
import LaboratorySampleCollectionApp from "@/pages/laboratory-sample-collection-app";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import Eula from "@/pages/eula";
import NotFound from "@/pages/not-found";

// The retired addresses (/business, /galway, /contractors, /installers,
// /australia, /mining, /au, /ai-training, the set-up-AI guide, /ai-employees
// and its regions, /details, /products) are permanent redirects in
// vercel.json, so they never reach this router in production.
//
// Each market has its own addresses (/uk, /us, /aus, /intl; none for Ireland
// and the EU), so the router's base is the prefix of the address the page was
// opened on, and every link stays inside that market. Anything else unmatched
// is the 404 page.
const noTrailingSlash = (to: string) => to.replace(/(.)\/(?=$|[?#])/, "$1");

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/our-work" component={OurWork} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/industries" component={Industries} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/faq" component={Faq} />
      <Route path="/reviews" component={Reviews} />
      <Route path="/window-and-door-software" component={WindowAndDoorSoftware} />
      <Route path="/made-to-order-windows-joinery" component={MadeToOrderWindowsJoinery} />
      <Route path="/pest-control-app" component={PestControlApp} />
      <Route path="/engineering-firm-software" component={EngineeringFirmSoftware} />
      <Route path="/laboratory-sample-collection-app" component={LaboratorySampleCollectionApp} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/eula" component={Eula} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {/* "/" inside a market is "/uk", not "/uk/". */}
        <MarketRouter
          base={MARKET_PATHS[currentMarket()]}
          hrefs={noTrailingSlash}
          aroundNav={(navigate, to, options) => navigate(noTrailingSlash(String(to)), options)}
        >
          <Router />
        </MarketRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
