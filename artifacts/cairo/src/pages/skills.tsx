import { useState } from 'react';
import { 
  useListSkills, 
  useListSkillInstallations, 
  useInstallSkill, 
  useUninstallSkill, 
  useTriggerSkillRun, 
  useUpdateSkillInstallation 
} from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Pause, Power, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/query-client';

export default function Skills() {
  const [tab, setTab] = useState<'catalogue'|'installed'>('catalogue');
  const { data: skills, isLoading: loadingSkills } = useListSkills();
  const { data: installations, isLoading: loadingInstalls } = useListSkillInstallations();
  const installMutation = useInstallSkill();
  const uninstallMutation = useUninstallSkill();
  const updateMutation = useUpdateSkillInstallation();
  const triggerMutation = useTriggerSkillRun();
  const { toast } = useToast();

  const handleInstall = (skillId: string) => {
    installMutation.mutate({ data: { skillId } }, {
      onSuccess: () => {
        toast({ title: 'Skill installed successfully' });
        queryClient.invalidateQueries({ queryKey: ['/api/skills'] });
        queryClient.invalidateQueries({ queryKey: ['/api/skill-installations'] }); // approximate key invalidation
      }
    });
  };

  const handleToggle = (id: number, currentStatus: string) => {
    updateMutation.mutate({ id, data: { status: currentStatus === 'active' ? 'paused' : 'active' } }, {
      onSuccess: () => {
        toast({ title: `Skill ${currentStatus === 'active' ? 'paused' : 'resumed'}` });
        queryClient.invalidateQueries({ queryKey: ['/api/skill-installations'] });
      }
    });
  };

  const handleRun = (skillId: string) => {
    triggerMutation.mutate({ data: { skillId } }, {
      onSuccess: () => toast({ title: 'Skill run triggered successfully' })
    });
  };

  const handleUninstall = (id: number) => {
    uninstallMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: 'Skill uninstalled' });
        queryClient.invalidateQueries({ queryKey: ['/api/skill-installations'] });
      }
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Skills Library</h1>
          <p className="text-muted-foreground mt-1">Configure your AI agent's capabilities and scheduled tasks.</p>
        </div>
        <div className="flex bg-muted p-1 rounded-lg border border-border">
          <button 
            onClick={() => setTab('catalogue')} 
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === 'catalogue' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Catalogue
          </button>
          <button 
            onClick={() => setTab('installed')} 
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === 'installed' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Installed
          </button>
        </div>
      </div>

      {tab === 'catalogue' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loadingSkills && <div className="col-span-full h-32 bg-muted rounded-xl animate-pulse"></div>}
          {skills?.map(skill => {
            const isInstalled = installations?.some(i => i.skillId === skill.id);
            return (
              <Card key={skill.id} className="flex flex-col border-border/50 hover:border-border transition-colors">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-3">
                    <Badge variant="outline" className="capitalize bg-background">{skill.category.replace('_', ' ')}</Badge>
                    <Badge variant="secondary" className="font-mono text-[10px] uppercase">{skill.cadence}</Badge>
                  </div>
                  <CardTitle className="text-xl">{skill.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <p className="text-sm text-muted-foreground mb-6 flex-1">{skill.objective}</p>
                  
                  <div className="space-y-5 mt-auto">
                    {skill.expectedOutcome && (
                      <div className="bg-accent/40 border border-border/50 p-3 rounded-lg">
                        <div className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase mb-1.5">Expected Outcome</div>
                        <p className="text-sm text-foreground/90">{skill.expectedOutcome}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {skill.requiredConnectors.map(c => (
                        <span key={c} className="text-xs bg-sidebar px-2 py-1 rounded text-muted-foreground border border-border/50 capitalize font-medium">{c.replace('_', ' ')}</span>
                      ))}
                    </div>

                    <Button 
                      className="w-full font-medium" 
                      variant={isInstalled ? "secondary" : "default"}
                      disabled={isInstalled || installMutation.isPending}
                      onClick={() => handleInstall(skill.id)}
                    >
                      {isInstalled ? 'Installed' : 'Install Skill'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {tab === 'installed' && (
        <div className="space-y-4">
          {loadingInstalls && <div className="h-32 bg-muted rounded-xl animate-pulse"></div>}
          {!loadingInstalls && !installations?.length && (
            <div className="p-16 text-center border border-dashed rounded-xl bg-card/50">
              <Power className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground">No skills installed</h3>
              <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">Browse the catalogue to add automated reasoning and actions to your workspace.</p>
              <Button className="mt-6" variant="outline" onClick={() => setTab('catalogue')}>View Catalogue</Button>
            </div>
          )}
          {installations?.map(inst => {
            const skill = skills?.find(s => s.id === inst.skillId);
            if (!skill) return null;
            return (
              <Card key={inst.id} className="border-border/50">
                <div className="p-6 flex flex-col md:flex-row items-center gap-6">
                  <div className="flex-1 space-y-3 w-full">
                    <div className="flex items-center justify-between md:justify-start gap-4">
                      <h3 className="text-xl font-semibold text-foreground">{skill.name}</h3>
                      <Badge variant={inst.status === 'active' ? 'success' : 'warning'} className="uppercase text-[10px] tracking-wider font-bold">
                        {inst.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground max-w-2xl">{skill.objective}</p>
                    <div className="flex items-center gap-6 text-xs text-muted-foreground mt-2 font-mono bg-accent/30 inline-flex px-3 py-1.5 rounded-md border border-border/50">
                      <span>Last run: {inst.lastRunAt ? new Date(inst.lastRunAt).toLocaleString() : 'Never'}</span>
                      <span className="w-px h-3 bg-border"></span>
                      <span>Next run: {inst.nextRunAt ? new Date(inst.nextRunAt).toLocaleString() : 'Pending'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border/50">
                    <Button variant="outline" size="sm" onClick={() => handleRun(inst.skillId)} disabled={triggerMutation.isPending} className="flex-1 md:flex-auto">
                      <Play className="w-4 h-4 mr-2 text-primary" /> Run Now
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleToggle(inst.id, inst.status)} className="flex-1 md:flex-auto">
                      {inst.status === 'active' ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2 text-emerald-500" />}
                      {inst.status === 'active' ? 'Pause' : 'Resume'}
                    </Button>
                    <Button variant="outline" size="icon" className="text-destructive hover:bg-destructive hover:text-destructive-foreground border-border/50" onClick={() => handleUninstall(inst.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  );
}