import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lightbulb, Play, CheckCircle, XCircle, MinusCircle, Trash2 } from 'lucide-react';
import type { AnalysisRecord } from '@/types/api';
import type { Hypothesis, HypothesisEvaluation } from '@/types/hypothesis';
import { generateCandidateHypotheses, evaluateHypothesis } from '@/lib/hypothesisEngine';
import { useHypotheses } from '@/hooks/useHypotheses';

interface HypothesisLabPanelProps {
  records: AnalysisRecord[];
}

export function HypothesisLabPanel({ records }: HypothesisLabPanelProps) {
  const { hypotheses, addHypothesis, deleteHypothesis } = useHypotheses();
  const [evaluations, setEvaluations] = useState<Map<string, HypothesisEvaluation>>(new Map());
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateHypotheses = () => {
    setIsGenerating(true);
    try {
      const candidates = generateCandidateHypotheses(records);
      candidates.forEach(h => addHypothesis(h));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluate = (hypothesis: Hypothesis) => {
    const evaluation = evaluateHypothesis(hypothesis, records);
    setEvaluations(prev => new Map(prev).set(hypothesis.id, evaluation));
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case 'supported':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'contradicted':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <MinusCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getVerdictBadge = (verdict: string) => {
    const variants = {
      supported: 'default',
      neutral: 'secondary',
      contradicted: 'destructive',
    } as const;
    return (
      <Badge variant={variants[verdict as keyof typeof variants] || 'secondary'}>
        {verdict}
      </Badge>
    );
  };

  const engineHypotheses = hypotheses.filter(h => h.source === 'engine');
  const userHypotheses = hypotheses.filter(h => h.source === 'user');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Hypothesis Lab</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Generate and test hypotheses about patterns in your data
          </p>
        </div>
        <Button onClick={handleGenerateHypotheses} disabled={isGenerating || records.length < 10}>
          <Lightbulb className="h-4 w-4 mr-2" />
          Generate Hypotheses
        </Button>
      </div>

      {records.length < 10 && (
        <Alert>
          <AlertDescription>
            At least 10 analysis records are required to generate meaningful hypotheses.
            You currently have {records.length} record(s).
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        <section>
          <h3 className="text-lg font-semibold mb-3">Suggested Hypotheses ({engineHypotheses.length})</h3>
          {engineHypotheses.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground text-center">
                  No suggested hypotheses yet. Click "Generate Hypotheses" to discover patterns.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {engineHypotheses.map(hypothesis => {
                const evaluation = evaluations.get(hypothesis.id);
                return (
                  <Card key={hypothesis.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base">{hypothesis.title}</CardTitle>
                          <CardDescription className="mt-1">{hypothesis.description}</CardDescription>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{hypothesis.kind}</Badge>
                            {evaluation && (
                              <div className="flex items-center gap-1">
                                {getVerdictIcon(evaluation.verdict)}
                                {getVerdictBadge(evaluation.verdict)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleEvaluate(hypothesis)}>
                            <Play className="h-3 w-3 mr-1" />
                            Evaluate
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => deleteHypothesis(hypothesis.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    {evaluation && (
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sample size:</span>
                            <span className="font-medium">{evaluation.sampleSize}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Support ratio:</span>
                            <span className="font-medium">{(evaluation.supportRatio * 100).toFixed(1)}%</span>
                          </div>
                          <div className="mt-3 space-y-1">
                            {evaluation.notes.map((note, idx) => (
                              <p key={idx} className="text-xs text-muted-foreground">• {note}</p>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-3">My Hypotheses ({userHypotheses.length})</h3>
          {userHypotheses.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground text-center">
                  No user-defined hypotheses yet. Create custom hypotheses to test specific patterns.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {userHypotheses.map(hypothesis => {
                const evaluation = evaluations.get(hypothesis.id);
                return (
                  <Card key={hypothesis.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base">{hypothesis.title}</CardTitle>
                          <CardDescription className="mt-1">{hypothesis.description}</CardDescription>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{hypothesis.kind}</Badge>
                            {evaluation && (
                              <div className="flex items-center gap-1">
                                {getVerdictIcon(evaluation.verdict)}
                                {getVerdictBadge(evaluation.verdict)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleEvaluate(hypothesis)}>
                            <Play className="h-3 w-3 mr-1" />
                            Evaluate
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => deleteHypothesis(hypothesis.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    {evaluation && (
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sample size:</span>
                            <span className="font-medium">{evaluation.sampleSize}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Support ratio:</span>
                            <span className="font-medium">{(evaluation.supportRatio * 100).toFixed(1)}%</span>
                          </div>
                          <div className="mt-3 space-y-1">
                            {evaluation.notes.map((note, idx) => (
                              <p key={idx} className="text-xs text-muted-foreground">• {note}</p>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
