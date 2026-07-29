import { useGetDashboard } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Activity, Zap, CheckCircle2, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'wouter';

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto animate-pulse flex space-y-8 flex-col">
        <div className="h-10 bg-muted w-1/4 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
        <div className="h-64 bg-muted rounded w-full"></div>
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-muted-foreground mt-1">System status and action queue overview.</p>
        </div>
        <Link href="/queue" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm h-9 px-4 py-2 gap-2">
          Open Queue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-foreground">{dashboard.pendingActions}</div>
            {dashboard.urgentActions !== undefined && dashboard.urgentActions > 0 && (
              <p className="text-xs text-destructive mt-1 font-medium">{dashboard.urgentActions} urgent</p>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-foreground">{(Number(dashboard.completionRate) * 100).toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground mt-1">last 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" /> Active Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-foreground">{dashboard.activeSkills}</div>
            <p className="text-xs text-muted-foreground mt-1">monitoring silently</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-500" /> Last Run
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold truncate text-foreground font-mono">
              {dashboard.lastRunAt ? new Date(dashboard.lastRunAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {dashboard.lastRunAt ? new Date(dashboard.lastRunAt).toLocaleDateString() : 'No recent runs'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {dashboard.weeklyBrief && (
             <Card className="bg-primary/5 border-primary/20">
               <CardHeader>
                 <CardTitle className="flex items-center gap-2 text-primary">
                   <Activity className="w-5 h-5" /> Intelligence Brief
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-sm leading-relaxed text-foreground/90">{dashboard.weeklyBrief}</p>
               </CardContent>
             </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50">
              <CardTitle>Top Action Items</CardTitle>
              <Link href="/queue" className="text-sm text-primary hover:underline font-medium">View all</Link>
            </CardHeader>
            <div className="divide-y divide-border/50">
              {dashboard.topItems && dashboard.topItems.length > 0 ? (
                dashboard.topItems.map(item => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-accent/30 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <Badge variant={item.score > 80 ? 'destructive' : 'default'} className="font-mono">{item.score}</Badge>
                        <span className="font-semibold text-foreground/90">{item.subject || item.type.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">{item.reason}</p>
                    </div>
                    <Link href={`/queue/${item.id}`} className="shrink-0 ml-4 inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-3 text-xs font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground">
                      Review
                    </Link>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">No items currently require your attention.</div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Connection Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(dashboard.connectionStatus || {}).map(([provider, status]) => (
                <div key={provider} className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize text-foreground/90">{provider.replace('_', ' ')}</span>
                  {status === 'active' ? (
                    <Badge variant="success" className="gap-1.5"><CheckCircle className="w-3 h-3"/> Active</Badge>
                  ) : status === 'syncing' ? (
                    <Badge variant="warning" className="gap-1.5 animate-pulse"><Activity className="w-3 h-3"/> Syncing</Badge>
                  ) : status === 'disconnected' ? (
                    <Badge variant="secondary" className="gap-1.5 text-muted-foreground"><XCircle className="w-3 h-3"/> Disconnected</Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1.5"><XCircle className="w-3 h-3"/> Error</Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}