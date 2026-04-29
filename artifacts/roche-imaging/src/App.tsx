import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import Overview from "@/pages/overview";
import Onboarding from "@/pages/onboarding";
import Ingestion from "@/pages/ingestion";
import Fair from "@/pages/fair";
import Lakehouse from "@/pages/lakehouse";
import AiFactory from "@/pages/ai-factory";
import Assistant from "@/pages/assistant";
import Governance from "@/pages/governance";
import Architecture from "@/pages/architecture";
import BusinessValue from "@/pages/business-value";
import Roadmap from "@/pages/roadmap";
import Streaming from "@/pages/streaming";
import Catalog from "@/pages/catalog";
import Observability from "@/pages/observability";
import ControlTower from "@/pages/control-tower";
import Agentic from "@/pages/agentic";
import QualityChecks from "@/pages/quality-checks";
import Dashboards from "@/pages/dashboards";
import Annotation from "@/pages/annotation";
import Viewer from "@/pages/viewer";
import MedGemma from "@/pages/medgemma";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/ingestion" component={Ingestion} />
        <Route path="/streaming" component={Streaming} />
        <Route path="/fair" component={Fair} />
        <Route path="/quality-checks" component={QualityChecks} />
        <Route path="/lakehouse" component={Lakehouse} />
        <Route path="/viewer" component={Viewer} />
        <Route path="/catalog" component={Catalog} />
        <Route path="/ai-factory" component={AiFactory} />
        <Route path="/agentic" component={Agentic} />
        <Route path="/medgemma" component={MedGemma} />
        <Route path="/assistant" component={Assistant} />
        <Route path="/dashboards" component={Dashboards} />
        <Route path="/governance" component={Governance} />
        <Route path="/observability" component={Observability} />
        <Route path="/annotation" component={Annotation} />
        <Route path="/control-tower" component={ControlTower} />
        <Route path="/architecture" component={Architecture} />
        <Route path="/business-value" component={BusinessValue} />
        <Route path="/roadmap" component={Roadmap} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
