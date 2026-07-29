import { useState } from 'react';
import { useListApprovals, useDecideApproval } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, X, ShieldAlert, Clock, Code2 } from 'lucide-react';
import { queryClient } from '@/lib/query-client';

export default function Approvals() {
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | 'expired'>('pending');
  const { data: approvals, isLoading } = useListApprovals({ status: statusFilter });
  const decideMutation = useDecideApproval();

  const handleDecision = (id: number, decision: 'approved' | 'rejected') => {
    decideMutation.mutate({ id, data: { decision } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/approvals'] })
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Approvals Inbox</h1>
        <p className="text-muted-foreground mt-1">Review actions requested by skills before they execute externally.</p>
      </div>

      <Tabs value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)} className="w-full">
        <TabsList className="bg-muted/50 border border-border/50 p-1 mb-6">
          <TabsTrigger value="pending" className="px-6">Pending</TabsTrigger>
          <TabsTrigger value="approved" className="px-6">Approved</TabsTrigger>
          <TabsTrigger value="rejected" className="px-6">Rejected</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 gap-6">
        {isLoading && <div className="h-64 bg-muted animate-pulse rounded-xl" />}
        
        {!isLoading && approvals?.length === 0 && (
          <div className="py-24 text-center border border-dashed border-border/60 rounded-xl bg-card/30">
            <ShieldAlert className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground">No {statusFilter} approvals</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">You're all caught up. No external actions are waiting for your permission.</p>
          </div>
        )}

        {approvals?.map(approval => (
          <Card key={approval.id} className="border-border/50 overflow-hidden bg-card/50">
            <div className="flex flex-col lg:flex-row">
              <div className="p-6 flex-1 border-b lg:border-b-0 lg:border-r border-border/50">
                <div className="flex items-center gap-3 mb-5">
                  <Badge variant="outline" className="uppercase font-bold tracking-wider text-[10px] text-primary border-primary/30 bg-primary/5 px-2 py-0.5">
                    {approval.actionType.replace(/_/g, ' ')}
                  </Badge>
                  {approval.expiresAt && (
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-500 font-medium ml-auto bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
                      <Clock className="w-3.5 h-3.5" />
                      Expires {new Date(approval.expiresAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
                
                <h3 className="text-xl font-bold mb-3 text-foreground tracking-tight">Action: {approval.actionType.split('_').map(w => w[0].toUpperCase()+w.slice(1)).join(' ')}</h3>
                {approval.impactSummary && (
                  <p className="text-sm text-foreground/90 leading-relaxed mb-6 p-4 bg-muted/40 rounded-lg border border-border/50 shadow-inner">
                    {approval.impactSummary}
                  </p>
                )}

                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Code2 className="w-4 h-4" /> Payload Details
                  </h4>
                  <div className="bg-[#0D0D12] p-4 rounded-lg border border-border/50 font-mono text-xs overflow-auto text-muted-foreground whitespace-pre-wrap max-h-64 shadow-inner">
                    <span className="text-primary/70">{'{'}</span>
                    <br/>
                    {Object.entries(approval.actionPayload || {}).map(([k, v], i, arr) => (
                      <div key={k} className="pl-4">
                        <span className="text-blue-400">"{k}"</span><span className="text-muted-foreground">: </span>
                        {typeof v === 'string' ? <span className="text-emerald-400">"{v}"</span> : <span className="text-purple-400">{JSON.stringify(v)}</span>}
                        {i < arr.length - 1 ? ',' : ''}
                      </div>
                    ))}
                    <span className="text-primary/70">{'}'}</span>
                  </div>
                </div>
              </div>

              <div className="p-8 lg:w-80 bg-muted/20 flex flex-col justify-center gap-4">
                {statusFilter === 'pending' ? (
                  <>
                    <div className="text-sm text-center text-muted-foreground mb-4">Review payload and authorize execution.</div>
                    <Button 
                      className="w-full gap-2 text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-900/20 border-0 h-12 text-base font-semibold" 
                      onClick={() => handleDecision(approval.id, 'approved')}
                      disabled={decideMutation.isPending}
                    >
                      <Check className="w-5 h-5" /> Approve & Execute
                    </Button>
                    <Button 
                      className="w-full gap-2 text-foreground border-border/50 bg-background hover:bg-destructive hover:text-white hover:border-destructive transition-colors h-12 font-medium" 
                      variant="outline"
                      onClick={() => handleDecision(approval.id, 'rejected')}
                      disabled={decideMutation.isPending}
                    >
                      <X className="w-5 h-5" /> Reject Action
                    </Button>
                  </>
                ) : (
                  <div className="text-center space-y-4">
                    <Badge variant={statusFilter === 'approved' ? 'success' : 'destructive'} className="text-sm px-6 py-2 uppercase tracking-widest shadow-sm font-bold bg-background border border-border/50">
                      {statusFilter}
                    </Badge>
                    <div className="text-xs text-muted-foreground font-mono">
                      Decided on<br/>{approval.decidedAt ? new Date(approval.decidedAt).toLocaleString() : 'N/A'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}