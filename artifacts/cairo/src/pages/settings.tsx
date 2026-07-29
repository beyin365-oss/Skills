import { useState, useEffect } from 'react';
import { useGetWorkspace, useUpdateWorkspace, useListConnections, useCreateConnection, useDeleteConnection } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/query-client';
import { Trash2, ShieldAlert, Mail, Calendar, MessageSquare, Github, CreditCard, Briefcase, FileText, HardDrive, CheckCircle2, Link2, Settings2 } from 'lucide-react';

export default function Settings() {
  const { data: workspace, isLoading: loadingWs } = useGetWorkspace();
  const { data: connections, isLoading: loadingConn } = useListConnections();
  const updateWorkspace = useUpdateWorkspace();
  const connectMutation = useCreateConnection();
  const disconnectMutation = useDeleteConnection();
  const { toast } = useToast();

  const [wsName, setWsName] = useState('');
  const [notificationEmail, setNotificationEmail] = useState('');

  useEffect(() => {
    if (workspace) {
      setWsName(workspace.name);
      setNotificationEmail(workspace.notificationEmail || '');
    }
  }, [workspace]);

  const handleSaveWorkspace = () => {
    updateWorkspace.mutate({ data: { name: wsName, notificationEmail } }, {
      onSuccess: () => {
        toast({ title: 'Workspace settings updated' });
        queryClient.invalidateQueries({ queryKey: ['/api/workspace'] });
      }
    });
  };

  const handleConnect = (provider: any) => {
    connectMutation.mutate({ data: { provider } }, {
      onSuccess: () => {
        toast({ title: `${provider.replace('_', ' ')} connected successfully` });
        queryClient.invalidateQueries({ queryKey: ['/api/connections'] });
      }
    });
  };

  const handleDisconnect = (id: number) => {
    disconnectMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: 'Connection removed' });
        queryClient.invalidateQueries({ queryKey: ['/api/connections'] });
      }
    });
  };

  const providers = [
    { id: 'gmail', name: 'Gmail', icon: Mail, desc: 'Analyze inbound emails and draft responses.' },
    { id: 'google_calendar', name: 'Google Calendar', icon: Calendar, desc: 'Track meetings and prepare briefings.' },
    { id: 'slack', name: 'Slack', icon: MessageSquare, desc: 'Monitor channels and direct messages.' },
    { id: 'github', name: 'GitHub', icon: Github, desc: 'Track PRs, issues, and code reviews.' },
    { id: 'stripe', name: 'Stripe', icon: CreditCard, desc: 'Monitor payments and subscription health.' },
    { id: 'crm', name: 'CRM (Salesforce/HubSpot)', icon: Briefcase, desc: 'Keep deal stages and contacts synced.' },
    { id: 'notion', name: 'Notion', icon: FileText, desc: 'Read internal documentation and notes.' },
    { id: 'google_drive', name: 'Google Drive', icon: HardDrive, desc: 'Access shared files and documents.' },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage workspace preferences and external data connections.</p>
      </div>

      <Card className="border-border/50 bg-card/50 shadow-none">
        <CardHeader className="border-b border-border/50 bg-muted/20 pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-muted-foreground" /> Workspace Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {loadingWs ? (
            <div className="h-32 bg-muted animate-pulse rounded-lg" />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Workspace Name</label>
                  <Input 
                    value={wsName} 
                    onChange={e => setWsName(e.target.value)} 
                    placeholder="Acme Corp" 
                    className="h-10 bg-background border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notification Email</label>
                  <Input 
                    value={notificationEmail} 
                    onChange={e => setNotificationEmail(e.target.value)} 
                    placeholder="admin@example.com" 
                    type="email"
                    className="h-10 bg-background border-border/50"
                  />
                </div>
              </div>
              <Button 
                onClick={handleSaveWorkspace} 
                disabled={updateWorkspace.isPending || (workspace?.name === wsName && workspace?.notificationEmail === notificationEmail)}
                className="px-8 font-semibold shadow-sm"
              >
                {updateWorkspace.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/50 shadow-none">
        <CardHeader className="border-b border-border/50 bg-muted/20 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Link2 className="w-5 h-5 text-muted-foreground" /> Integrations
            </CardTitle>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Connect external tools to give Skills access to your data. Connections are required for most skills to function.</p>
        </CardHeader>
        <CardContent className="pt-6">
          {loadingConn ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="h-24 bg-muted animate-pulse rounded-xl"/><div className="h-24 bg-muted animate-pulse rounded-xl"/></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providers.map(p => {
                const conn = connections?.find(c => c.provider === p.id);
                return (
                  <div key={p.id} className={`flex flex-col p-5 rounded-xl border transition-all duration-200 ${conn ? 'bg-primary/5 border-primary/30 shadow-[0_0_15px_rgba(96,165,250,0.05)]' : 'bg-background border-border/50 hover:border-primary/50'}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg flex items-center justify-center border ${conn ? 'bg-primary/20 text-primary border-primary/30' : 'bg-muted/50 text-muted-foreground border-border/50'}`}>
                          <p.icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground tracking-tight">{p.name}</h4>
                          {conn && (
                            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-1">
                              <CheckCircle2 className="w-3 h-3" /> Connected
                            </span>
                          )}
                        </div>
                      </div>
                      {conn ? (
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8" onClick={() => handleDisconnect(conn.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" className="h-8 text-xs bg-card hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-colors" onClick={() => handleConnect(p.id)} disabled={connectMutation.isPending}>
                          Connect
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5 shadow-none">
        <CardHeader className="border-b border-destructive/20 pb-4">
          <CardTitle className="text-destructive flex items-center gap-2 text-lg">
            <ShieldAlert className="w-5 h-5" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-sm text-foreground/80 mb-6 max-w-2xl leading-relaxed">Deleting your workspace will permanently remove all data, action items, and connection credentials. This action cannot be undone.</p>
          <Button variant="destructive" className="bg-destructive/90 text-destructive-foreground hover:bg-destructive shadow-sm border border-destructive px-6 font-semibold">
            Delete Workspace
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}