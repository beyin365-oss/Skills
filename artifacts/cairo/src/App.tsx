import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { queryClient } from '@/lib/query-client';
import { Layout } from '@/components/layout';

import Dashboard from '@/pages/dashboard';
import Skills from '@/pages/skills';
import Reports from '@/pages/reports';
import Queue from '@/pages/queue';
import QueueDetail from '@/pages/queue-detail';
import Approvals from '@/pages/approvals';
import Settings from '@/pages/settings';

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/skills" component={Skills} />
        <Route path="/reports" component={Reports} />
        <Route path="/queue/:id" component={QueueDetail} />
        <Route path="/queue" component={Queue} />
        <Route path="/approvals" component={Approvals} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;