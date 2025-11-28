import { useState } from 'react';
import type { LetterSystem } from '@/types/api';
import type { ResearchPipeline, PipelineStepConfig } from '@/lib/researchPipelines';
import { createPipeline, createPipelineStep, PIPELINE_TEMPLATES, getPipelineStepTypeLabel, validatePipelineStep } from '@/lib/researchPipelines';
import { usePipelines } from '@/hooks/usePipelines';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FlaskConical, Plus, Play, Trash2, Copy, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

interface ExperimentDesignerProps {
  letterSystems: LetterSystem[];
}

export function ExperimentDesigner({ letterSystems }: ExperimentDesignerProps) {
  const { pipelines, addPipeline, deletePipeline, executions, getExecutionsForPipeline } = usePipelines();
  const [editingPipeline, setEditingPipeline] = useState<ResearchPipeline | null>(null);
  const [pipelineTitle, setPipelineTitle] = useState('');
  const [pipelineDescription, setPipelineDescription] = useState('');

  const handleCreateFromTemplate = (template: ResearchPipeline) => {
    const newPipeline = {
      ...template,
      id: `pipeline-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addPipeline(newPipeline);
    setEditingPipeline(newPipeline);
  };

  const handleCreateNew = () => {
    if (!pipelineTitle.trim()) return;
    
    const newPipeline = createPipeline(
      pipelineTitle,
      pipelineDescription || undefined,
      []
    );
    addPipeline(newPipeline);
    setEditingPipeline(newPipeline);
    setPipelineTitle('');
    setPipelineDescription('');
  };

  const handleDeletePipeline = (id: string) => {
    deletePipeline(id);
    if (editingPipeline?.id === id) {
      setEditingPipeline(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FlaskConical className="h-6 w-6" />
          Experiment Designer
        </h2>
        <p className="text-muted-foreground mt-1">
          Design and execute complex research pipelines with multiple steps
        </p>
      </div>

      <Tabs defaultValue="library" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="library">Pipeline Library</TabsTrigger>
          <TabsTrigger value="designer">Designer</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Pipeline</CardTitle>
              <CardDescription>Start from scratch or use a template</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pipeline-title">Pipeline Title</Label>
                <Input
                  id="pipeline-title"
                  value={pipelineTitle}
                  onChange={(e) => setPipelineTitle(e.target.value)}
                  placeholder="e.g., Element Distribution Study"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pipeline-description">Description (optional)</Label>
                <Input
                  id="pipeline-description"
                  value={pipelineDescription}
                  onChange={(e) => setPipelineDescription(e.target.value)}
                  placeholder="Describe the purpose of this pipeline"
                />
              </div>
              <Button onClick={handleCreateNew} disabled={!pipelineTitle.trim()}>
                <Plus className="h-4 w-4 mr-2" />
                Create Empty Pipeline
              </Button>
            </CardContent>
          </Card>

          <div>
            <h3 className="text-lg font-semibold mb-3">Templates</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {PIPELINE_TEMPLATES.map(template => (
                <Card key={template.id} className="cursor-pointer hover:border-primary transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base">{template.title}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{template.steps.length} steps</Badge>
                      <Button 
                        size="sm" 
                        onClick={() => handleCreateFromTemplate(template)}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Use Template
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Your Pipelines</h3>
            {pipelines.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No pipelines yet. Create one from a template or start from scratch.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-2">
                {pipelines.map(pipeline => (
                  <Card key={pipeline.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium">{pipeline.title}</h4>
                          {pipeline.description && (
                            <p className="text-sm text-muted-foreground">{pipeline.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary">{pipeline.steps.length} steps</Badge>
                            {pipeline.tags?.map(tag => (
                              <Badge key={tag} variant="outline">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-1 ml-4">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingPipeline(pipeline)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeletePipeline(pipeline.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="designer">
          {editingPipeline ? (
            <Card>
              <CardHeader>
                <CardTitle>{editingPipeline.title}</CardTitle>
                <CardDescription>
                  {editingPipeline.description || 'Configure pipeline steps'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {editingPipeline.steps.length === 0 ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        No steps added yet. Add steps to build your pipeline.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    editingPipeline.steps.map((step, index) => (
                      <Card key={step.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                              {index + 1}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <Badge>{getPipelineStepTypeLabel(step.type)}</Badge>
                                <h4 className="font-medium">{step.name}</h4>
                              </div>
                              {step.description && (
                                <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                  <div className="flex gap-2">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Step
                    </Button>
                    <Button variant="outline">
                      <Play className="h-4 w-4 mr-2" />
                      Run Pipeline
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Select a pipeline from the library to edit or create a new one.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="executions">
          {executions.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No pipeline executions yet. Run a pipeline to see execution history.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              {executions.map(execution => {
                const pipeline = pipelines.find(p => p.id === execution.pipelineId);
                const StatusIcon = execution.status === 'completed' ? CheckCircle2 :
                                   execution.status === 'failed' ? AlertCircle :
                                   execution.status === 'running' ? Clock : Clock;
                const statusColor = execution.status === 'completed' ? 'text-green-600' :
                                    execution.status === 'failed' ? 'text-red-600' :
                                    'text-yellow-600';
                
                return (
                  <Card key={execution.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{pipeline?.title || 'Unknown Pipeline'}</h4>
                          <p className="text-sm text-muted-foreground">
                            Started: {new Date(execution.startedAt).toLocaleString()}
                          </p>
                          {execution.completedAt && (
                            <p className="text-sm text-muted-foreground">
                              Completed: {new Date(execution.completedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={statusColor}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {execution.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
