import { useState } from 'react';
import type { LetterSystem, NameDataset } from '@/types/api';
import type { DatasetDiagnostics } from '@/lib/datasetDiagnostics';
import { runDatasetDiagnostics, getQualityLevel, getQualityColor } from '@/lib/datasetDiagnostics';
import { getAllDatasets } from '@/lib/datasets';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, CheckCircle, XCircle, Activity, ShieldCheck } from 'lucide-react';

interface DatasetDiagnosticsPanelProps {
  letterSystems: LetterSystem[];
}

function QualityScoreGauge({ score }: { score: number }) {
  const level = getQualityLevel(score);
  const colorClass = getQualityColor(level);

  const Icon = level === 'High' ? CheckCircle : level === 'Medium' ? AlertTriangle : XCircle;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          <circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${(score / 100) * 2 * Math.PI * 56} ${2 * Math.PI * 56}`}
            className={colorClass}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Icon className={`h-8 w-8 ${colorClass}`} />
          <span className={`text-2xl font-bold ${colorClass}`}>{score}</span>
        </div>
      </div>
      <Badge className={`${colorClass} border-0`}>{level} Quality</Badge>
    </div>
  );
}

function SkewnessIndicator({ label, value }: { label: string; value: number }) {
  const absValue = Math.abs(value);
  const isPositive = value > 0;
  const percentage = Math.min(absValue / 2, 1) * 50;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono text-xs">{value.toFixed(2)}</span>
      </div>
      <div className="relative h-6 bg-muted rounded overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 w-px bg-border z-10" />
        {isPositive ? (
          <div
            className="absolute inset-y-0 left-1/2 bg-primary/60"
            style={{ width: `${percentage}%` }}
          />
        ) : (
          <div
            className="absolute inset-y-0 right-1/2 bg-primary/60"
            style={{ width: `${percentage}%` }}
          />
        )}
        <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-foreground/70">
          <span>←</span>
          <span>→</span>
        </div>
      </div>
    </div>
  );
}

export function DatasetDiagnosticsPanel({ letterSystems }: DatasetDiagnosticsPanelProps) {
  const [datasets] = useState<NameDataset[]>(getAllDatasets());
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  const [selectedSystemId, setSelectedSystemId] = useState<string>(letterSystems[0]?.id || '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnostics, setDiagnostics] = useState<DatasetDiagnostics | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!selectedDatasetId || !selectedSystemId) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await runDatasetDiagnostics({
        datasetId: selectedDatasetId,
        systemId: selectedSystemId,
      });
      setDiagnostics(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run diagnostics');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Dataset Quality & Bias Diagnostics</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure Diagnostics</CardTitle>
          <CardDescription>
            Assess dataset quality, coverage, skewness, and detect potential issues for robust research
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="diag-dataset-select">Dataset</Label>
              <Select value={selectedDatasetId} onValueChange={setSelectedDatasetId}>
                <SelectTrigger id="diag-dataset-select">
                  <SelectValue placeholder="Select dataset" />
                </SelectTrigger>
                <SelectContent>
                  {datasets.length === 0 && (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No datasets available
                    </div>
                  )}
                  {datasets.map(ds => (
                    <SelectItem key={ds.id} value={ds.id}>
                      {ds.label} ({ds.names.length} items)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="diag-system-select">Letter System</Label>
              <Select value={selectedSystemId} onValueChange={setSelectedSystemId}>
                <SelectTrigger id="diag-system-select">
                  <SelectValue placeholder="Select system" />
                </SelectTrigger>
                <SelectContent>
                  {letterSystems.map(sys => (
                    <SelectItem key={sys.id} value={sys.id}>
                      {sys.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleAnalyze} disabled={!selectedDatasetId || !selectedSystemId || isAnalyzing}>
            {isAnalyzing ? (
              <>
                <Activity className="h-4 w-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Run Diagnostics
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Diagnostics Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isAnalyzing && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {diagnostics && !isAnalyzing && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Overall Quality Score</CardTitle>
              <CardDescription>
                Composite score based on size, coverage, balance distribution, and outliers
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <QualityScoreGauge score={diagnostics.qualityScore} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Diagnostic Flags & Warnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {diagnostics.flags.map((flag, idx) => {
                  const isPositive = flag.toLowerCase().includes('good') || flag.toLowerCase().includes('no major');
                  return (
                    <Alert key={idx} variant={isPositive ? 'default' : 'destructive'}>
                      {isPositive ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      <AlertDescription>{flag}</AlertDescription>
                    </Alert>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Coverage & Size</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Items</span>
                  <span className="font-semibold">{diagnostics.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Letters Used</span>
                  <span className="font-semibold">{diagnostics.coverage.lettersUsed}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Letters Missing</span>
                  <span className="font-semibold">{diagnostics.coverage.lettersMissing.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Avg. Name Length</span>
                  <span className="font-semibold">{diagnostics.coverage.averageLength.toFixed(1)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Outliers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Outlier Count</span>
                  <span className="font-semibold">{diagnostics.outliers.count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Percentage</span>
                  <span className="font-semibold">
                    {((diagnostics.outliers.count / diagnostics.size) * 100).toFixed(1)}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Distribution Skewness</CardTitle>
              <CardDescription>
                Measures asymmetry in balance distributions. Values near 0 indicate balanced data.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SkewnessIndicator label="Hot/Cold Skewness" value={diagnostics.skewness.hotColdSkew} />
              <SkewnessIndicator label="Wet/Dry Skewness" value={diagnostics.skewness.wetDrySkew} />
            </CardContent>
          </Card>

          {diagnostics.coverage.lettersMissing.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Missing Letters</CardTitle>
                <CardDescription>
                  Letters from the standard Arabic alphabet not represented in this dataset
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 font-arabic text-lg">
                  {diagnostics.coverage.lettersMissing.map(letter => (
                    <Badge key={letter} variant="outline">{letter}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
