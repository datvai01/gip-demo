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
        <Route path="/fair" component={Fair} />
        <Route path="/lakehouse" component={Lakehouse} />
        <Route path="/ai-factory" component={AiFactory} />
        <Route path="/assistant" component={Assistant} />
        <Route path="/governance" component={Governance} />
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
