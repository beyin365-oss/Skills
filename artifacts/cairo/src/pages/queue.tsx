import { useState } from 'react';
import { useListActionItems, useGetActionItemSummary, useSubmitFeedback } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLocation } from 'wouter';
import { Check, Clock, X, Search, Filter, AlertTriangle } from 'lucide-react';
import { queryClient } from '@/lib/query-client';

export default function Queue() {
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [, setLocation] = useLocation();
  
  const { data: summary } = useGetActionItemSummary();
  const { data: list, isLoading } = useListActionItems({ status: statusFilter === 'all' ? undefined : statusFilter as any, type: typeFilter === 'all' ? undefined : typeFilter });
  const feedbackMutation = useSubmitFeedback();

  const handleFeedback = (id: number, type: 'done' | 'snoozed' | 'ignored', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    feedbackMutation.mutate({ id, data: { feedbackType: type } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/action-items'] });
        queryClient.invalidateQueries({ queryKey: ['/api/action-items/summary'] });
      }
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Action Queue</h1>
          <p className="text-muted-foreground mt-1">Review and process AI-generated actions.</p>
        </div>
        <div className="flex gap-2">
          {summary && (
            <>
              <Badge variant="secondary" className="px-3 py-1 text-sm bg-background border-border/50 text-foreground font-mono">
                <span className="text-muted-foreground mr-2 font-sans">Pending:</span> {summary.pending}
              </Badge>
              <Badge variant="success" className="px-3 py-1 text-sm font-mono bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                <span className="mr-2 opacity-80 font-sans">Done:</span> {summary.done}
              </Badge>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-border/50 pb-6">
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full sm:w-auto">
          <TabsList className="bg-muted/50 border border-border/50 p-1">
            <TabsTrigger value="all" className="px-4">All</TabsTrigger>
            <TabsTrigger value="pending" className="px-4">Pending</TabsTrigger>
            <TabsTrigger value="done" className="px-4">Done</TabsTrigger>
            <TabsTrigger value="snoozed" className="px-4">Snoozed</TabsTrigger>
            <TabsTrigger value="ignored" className="px-4">Ignored</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 bg-background border-border/50 shadow-none focus-visible:ring-1" placeholder="Filter by subject..." />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 border-border/50 shadow-none">
            <Filter className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading && <div className="h-64 bg-muted animate-pulse rounded-xl" />}
        
        {!isLoading && list?.items.length === 0 && (
          <div className="py-20 text-center border border-dashed border-border/60 rounded-xl bg-card/30">
            <AlertTriangle className="w-10 h-10 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground">Queue is empty</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">No action items match the current filters. Your agent might be still running.</p>
          </div>
        )}

        {list?.items.map(item => (
          <Card 
            key={item.id} 
            className="group border-border/50 hover:border-primary/50 hover:shadow-md transition-all overflow-hidden cursor-pointer bg-card"
            onClick={() => setLocation(`/queue/${item.id}`)}
          >
            <div className="flex flex-col md:flex-row p-6 gap-6">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <Badge variant={item.score > 80 ? 'destructive' : 'secondary'} className={`font-mono text-[11px] px-2 py-0.5 ${item.score > 80 ? 'bg-destructive/20 text-destructive border-destructive/30' : 'bg-muted text-muted-foreground'}`}>
                    Score: {item.score}
                  </Badge>
                  <Badge variant="outline" className="uppercase text-[10px] tracking-wider text-muted-foreground border-border/50 bg-background">
                    {item.type.replace(/_/g, ' ')}
                  </Badge>
                  {item.status !== 'pending' && (
                    <Badge variant={item.status === 'done' ? 'success' : 'secondary'} className="uppercase text-[10px] ml-auto md:hidden">
                      {item.status}
                    </Badge>
                  )}
                </div>
                
                <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.subject || 'Action Required'}
                </h3>
                
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed max-w-3xl">
                  {item.reason}
                </p>

                {(item.contactName || item.contactEmail) && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2 bg-muted/40 w-fit px-3 py-1 rounded-md border border-border/30">
                    <span className="font-medium text-foreground/80">{item.contactName}</span>
                    {item.contactEmail && <span className="opacity-70">&lt;{item.contactEmail}&gt;</span>}
                  </div>
                )}
              </div>

              <div 
                className="flex md:flex-col items-center justify-between md:justify-center gap-2 pl-0 md:pl-6 border-t md:border-t-0 md:border-l border-border/50 pt-4 md:pt-0"
                onClick={e => e.stopPropagation()}
              >
                {item.status === 'pending' ? (
                  <>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full justify-start text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10 border-border/50 transition-colors shadow-none"
                      onClick={(e) => handleFeedback(item.id, 'done', e)}
                    >
                      <Check className="w-4 h-4 mr-2" /> Mark Done
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full justify-start text-amber-500 hover:text-amber-500 hover:bg-amber-500/10 border-border/50 transition-colors shadow-none"
                      onClick={(e) => handleFeedback(item.id, 'snoozed', e)}
                    >
                      <Clock className="w-4 h-4 mr-2" /> Snooze
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 border-border/50 transition-colors shadow-none"
                      onClick={(e) => handleFeedback(item.id, 'ignored', e)}
                    >
                      <X className="w-4 h-4 mr-2" /> Ignore
                    </Button>
                  </>
                ) : (
                  <Badge variant={item.status === 'done' ? 'success' : 'secondary'} className="uppercase tracking-wider text-[11px] px-4 py-2 shadow-sm font-bold bg-muted/50 border-border/50 text-foreground">
                    {item.status}
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}