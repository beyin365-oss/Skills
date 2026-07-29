import { useGetWeeklyReports, useGetOutcomeMetrics } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Reports() {
  const { data: metrics, isLoading: loadingMetrics } = useGetOutcomeMetrics();
  const { data: reports, isLoading: loadingReports } = useGetWeeklyReports();

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  if (loadingMetrics || loadingReports) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8 animate-pulse flex flex-col">
        <div className="h-10 bg-muted w-1/3 rounded"></div>
        <div className="h-32 bg-muted rounded w-full"></div>
        <div className="h-[400px] bg-muted rounded w-full"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Outcomes</h1>
        <p className="text-muted-foreground mt-1">Measure the impact and efficiency of your AI operations.</p>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider text-[11px]">Overall Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono text-foreground">{(Number(metrics.completionRate) * 100).toFixed(0)}%</div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider text-[11px]">Draft Usage Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono text-foreground">{(Number(metrics.draftUsageRate) * 100).toFixed(0)}%</div>
            </CardContent>
          </Card>
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-primary uppercase tracking-wider text-[11px]">Estimated Hours Saved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono text-primary">{metrics.estimatedHoursSaved || 0}h</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Action Items Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {metrics?.weeklyTrend && metrics.weeklyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} 
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" name="Generated" dataKey="generated" stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Completed" dataKey="completed" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Not enough data to display trend.</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Top Action Types</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {metrics?.topActionTypes && metrics.topActionTypes.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.topActionTypes}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="type"
                    stroke="hsl(var(--card))"
                    strokeWidth={2}
                  >
                    {metrics.topActionTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    formatter={(value: number, name: string) => [value, name.replace(/_/g, ' ')]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No action items completed yet.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Weekly Report History</CardTitle>
        </CardHeader>
        <div className="divide-y divide-border/50">
          {reports && reports.length > 0 ? reports.map(report => (
            <div key={report.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-accent/20 transition-colors">
              <div>
                <div className="font-semibold text-lg text-foreground">Week of {new Date(report.weekStartDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  <span className="font-mono text-foreground">{report.completedItems}</span> completed out of <span className="font-mono text-foreground">{report.totalItems}</span> generated
                </div>
              </div>
              <Badge variant={report.status === 'completed' ? 'success' : 'secondary'} className="w-fit uppercase tracking-wider text-[10px] px-3 py-1">
                {report.status}
              </Badge>
            </div>
          )) : (
            <div className="p-8 text-center text-muted-foreground text-sm">No weekly reports generated yet.</div>
          )}
        </div>
      </Card>
    </div>
  );
}