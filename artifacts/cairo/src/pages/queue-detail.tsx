import { useParams, useLocation } from 'wouter';
import { useGetActionItem, useSubmitFeedback, useRegenerateDraft } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Check, Clock, X, RefreshCw, Mail, Calendar, MessageSquare, Briefcase, ExternalLink, ThumbsUp, ThumbsDown, ArrowRight } from 'lucide-react';
import { queryClient } from '@/lib/query-client';

export default function QueueDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();

  const { data: item, isLoading } = useGetActionItem(id, { query: { enabled: !!id, queryKey: ['/api/action-items', id] } });
  const feedbackMutation = useSubmitFeedback();
  const regenerateMutation = useRegenerateDraft();

  if (isLoading || !item) {
    return <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse"><div className="h-10 bg-muted w-1/4 rounded"></div><div className="h-64 bg-muted w-full rounded-xl"></div></div>;
  }

  const handleFeedback = (type: 'done' | 'snoozed' | 'ignored' | 'useful' | 'not_useful') => {
    feedbackMutation.mutate({ id, data: { feedbackType: type } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/action-items', id] });
        if (['done', 'snoozed', 'ignored'].includes(type)) {
          setLocation('/queue');
        }
      }
    });
  };

  const getEvidenceIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4 text-blue-400" />;
      case 'calendar_event': return <Calendar className="w-4 h-4 text-purple-400" />;
      case 'slack_message': return <MessageSquare className="w-4 h-4 text-amber-400" />;
      case 'crm_note': return <Briefcase className="w-4 h-4 text-emerald-400" />;
      default: return <Briefcase className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <Button variant="ghost" onClick={() => setLocation('/queue')} className="pl-0 hover:bg-transparent hover:text-primary -ml-2 text-muted-foreground">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Queue
      </Button>

      <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="uppercase text-[10px] font-bold tracking-wider text-primary border-primary/30 bg-primary/5">{item.type.replace(/_/g, ' ')}</Badge>
            <Badge variant={item.status === 'pending' ? 'secondary' : 'success'} className="uppercase text-[10px] font-bold tracking-wider bg-background border-border/50">{item.status}</Badge>
            <span className="text-xs text-muted-foreground font-mono bg-muted/40 px-2 py-0.5 rounded border border-border/50">{new Date(item.createdAt).toLocaleString()}</span>
          </div>
          
          <h1 className="text-3xl font-bold tracking-tight text-foreground leading-tight">{item.subject || 'Action Required'}</h1>
          
          {(item.contactName || item.contactEmail) && (
            <div className="flex items-center gap-3 bg-muted/20 w-fit px-4 py-2 rounded-lg border border-border/50">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm shadow-sm">
                {(item.contactName || item.contactEmail || 'U')[0].toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold leading-none">{item.contactName}</span>
                <span className="text-xs text-muted-foreground mt-1 font-mono">{item.contactEmail}</span>
              </div>
            </div>
          )}
        </div>

        <Card className="shrink-0 w-full md:w-64 border-border/50 bg-card/50 shadow-none">
          <CardHeader className="py-3 border-b border-border/50 bg-muted/20">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-center">Priority Score</CardTitle>
          </CardHeader>
          <CardContent className="py-6 flex flex-col items-center justify-center space-y-4">
            <div className={`text-6xl font-bold font-mono tracking-tighter ${item.score > 80 ? 'text-destructive drop-shadow-[0_0_8px_rgba(248,113,113,0.3)]' : 'text-primary drop-shadow-[0_0_8px_rgba(96,165,250,0.3)]'}`}>
              {item.score}
            </div>
            <div className="w-full space-y-2 mt-2 pt-4 border-t border-border/50">
              {Object.entries(item.scoreComponents || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground capitalize font-medium">{key.replace(/_/g, ' ')}</span>
                  <span className="font-mono text-foreground bg-background px-1.5 py-0.5 rounded border border-border/50">{val as number}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden bg-card/50">
        <div className="bg-primary/5 border-b border-border/50 px-6 py-3 flex items-center gap-2">
          <ActivityIcon className="w-4 h-4 text-primary" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Intelligence Reason</h2>
        </div>
        <CardContent className="p-6">
          <p className="text-foreground/90 leading-relaxed text-lg font-medium">{item.reason}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-bold tracking-tight border-b border-border/50 pb-3 flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" /> Timeline Evidence
          </h3>
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-border/60 before:border-l before:border-border/30">
            {item.evidence?.map((ev, idx) => (
              <div key={ev.id} className="relative flex items-start gap-4 animate-in slide-in-from-bottom-4 fade-in fill-mode-both" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="absolute left-0 w-10 h-10 rounded-full border-4 border-background bg-card flex items-center justify-center mt-1 shadow-sm z-10 shadow-black/20">
                  {getEvidenceIcon(ev.type)}
                </div>
                <div className="flex-1 ml-14">
                  <Card className="border-border/50 shadow-sm text-left hover:border-primary/30 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3 border-b border-border/30 pb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{ev.type.replace('_', ' ')}</span>
                        <span className="text-[10px] text-muted-foreground font-mono bg-muted/40 px-2 py-0.5 rounded">{new Date(ev.occurredAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-foreground/90 leading-relaxed mb-3">{ev.content}</p>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                        {ev.sender && <div className="text-xs font-semibold text-foreground/70 bg-muted/50 px-2 py-1 rounded">{ev.sender}</div>}
                        {ev.sourceUrl && (
                          <a href={ev.sourceUrl} target="_blank" rel="noreferrer" className="text-[11px] text-primary hover:text-primary/80 transition-colors flex items-center gap-1 font-medium bg-primary/10 px-2 py-1 rounded ml-auto">
                            View source <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold tracking-tight border-b border-border/50 pb-3 flex items-center gap-2">
            <Check className="w-5 h-5 text-muted-foreground" /> Proposed Action
          </h3>
          {item.draftText !== null && item.draftText !== undefined ? (
            <Card className="border-primary/30 shadow-md shadow-primary/5 flex flex-col h-[600px] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-muted/20">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" /> Generated Response
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-7 text-xs px-3 gap-1.5 font-medium border-border/50 bg-background"
                  onClick={() => regenerateMutation.mutate({ id })}
                  disabled={regenerateMutation.isPending}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} /> Regenerate
                </Button>
              </div>
              <CardContent className="p-0 flex-1 relative flex flex-col bg-background">
                <Textarea 
                  className="flex-1 w-full resize-none border-0 focus-visible:ring-0 rounded-none bg-transparent p-6 text-sm font-mono leading-relaxed text-foreground/90 selection:bg-primary/30" 
                  defaultValue={item.draftText} 
                />
              </CardContent>
              <div className="p-4 border-t border-border/50 bg-card/80 flex items-center justify-between gap-4">
                 <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="h-9 w-9 border-border/50 shadow-none hover:text-emerald-500 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-colors" onClick={() => handleFeedback('useful')} title="Useful draft">
                      <ThumbsUp className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" className="h-9 w-9 border-border/50 shadow-none hover:text-destructive hover:border-destructive/50 hover:bg-destructive/10 transition-colors" onClick={() => handleFeedback('not_useful')} title="Not useful">
                      <ThumbsDown className="w-4 h-4" />
                    </Button>
                 </div>
                 <div className="flex gap-3">
                    <Button variant="outline" className="border-border/50 shadow-none" onClick={() => handleFeedback('ignored')}>Dismiss</Button>
                    <Button onClick={() => handleFeedback('done')} className="gap-2 shadow-sm shadow-primary/20 font-semibold px-6">Approve & Execute <ArrowRight className="w-4 h-4" /></Button>
                 </div>
              </div>
            </Card>
          ) : (
             <Card className="border-border/50 border-dashed bg-card/30 flex flex-col items-center justify-center p-12 text-center h-[600px]">
               <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-6 border border-border/50">
                 <Check className="w-8 h-8 text-muted-foreground" />
               </div>
               <h4 className="text-xl font-semibold text-foreground">No Draft Required</h4>
               <p className="text-sm text-muted-foreground mt-3 max-w-sm leading-relaxed">This action item requires your review, but does not need an AI-generated payload to execute.</p>
               <div className="flex gap-4 mt-8">
                  <Button variant="outline" className="border-border/50 shadow-none" onClick={() => handleFeedback('snoozed')}>Snooze for later</Button>
                  <Button onClick={() => handleFeedback('done')} className="px-8 font-semibold">Mark Complete</Button>
               </div>
             </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ActivityIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
    </svg>
  )
}