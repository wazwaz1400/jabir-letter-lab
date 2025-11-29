import { useState } from 'react';
import type { LetterSystem } from '@/types/api';
import type { ReliabilityResult } from '@/lib/reliabilityEngine';
import { evaluateReliability } from '@/lib/reliabilityEngine';
import { getAllDatasets } from '@/lib/datasets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldCheck, AlertCircle, BarChart3 } from 'lucide-react';

interface ReliabilityLabPanelProps {
  letterSystems: LetterSystem[];
}

export function ReliabilityLabPanel({ letterSystems }: ReliabilityLabPanelProps) {
  const datasets = getAllDatasets();
  const [datasetId, setDatasetId] = useState(datasets[0]?.id ?? '');
  const [selectedSystems, setSelectedSystems] = useState<string[]>(
    letterSystems.slice(0, 2).map(s => s.id)
  );
  const [result, setResult] = useState<ReliabilityResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSystem = (systemId: string) => {
    setSelectedSystems(prev =>
      prev.includes(systemId)
        ? prev.filter(id => id !== systemId)
        : [...prev, systemId]
    );
  };

  const handleEvaluate = async () => {
    if (!datasetId) {
      setError('Please select a dataset');
      return;
    }

    if (selectedSystems.length === 0) {
      setError('Please select at least one letter system');
      return;
    }

    setIsEvaluating(true);
    setError(null);

    try {
      const reliability = await evaluateReliability({
        datasetId,
        systemIds: selectedSystems
      });

      setResult(reliability);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate reliability');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Reliability Lab
          </CardTitle>
          <CardDescription>
            Evaluate system consistency and agreement across datasets
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dataset-select">Dataset</Label>
            <Select value={datasetId} onValueChange={setDatasetId}>
              <SelectTrigger id="dataset-select">
                <SelectValue placeholder="Select a dataset" />
              </SelectTrigger>
              <SelectContent>
                {datasets.map((dataset) => (
                  <SelectItem key={dataset.id} value={dataset.id}>
                    {dataset.label} ({dataset.names.length} names)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {datasets.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No datasets available. Create one in the History & Notes tab.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Letter Systems to Compare</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto border rounded-md p-3">
              {letterSystems.map((system) => (
                <div key={system.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`system-${system.id}`}
                    checked={selectedSystems.includes(system.id)}
                    onCheckedChange={() => toggleSystem(system.id)}
                  />
                  <label
                    htmlFor={`system-${system.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {system.name}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Selected: {selectedSystems.length} system{selectedSystems.length !== 1 ? 's' : ''}
            </p>
          </div>

          <Button
            onClick={handleEvaluate}
            disabled={isEvaluating || !datasetId || selectedSystems.length === 0}
            className="w-full"
          >
            {isEvaluating ? 'Evaluating...' : 'Evaluate Reliability'}
          </Button>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {isEvaluating && (
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      )}

      {!isEvaluating && result && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                System Scores
              </CardTitle>
              <CardDescription>
                Statistical measures for each system on the selected dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {result.systems.map((score) => {
                  const system = letterSystems.find(s => s.id === score.systemId);
                  const systemName = system?.name || score.systemId;

                  return (
                    <Card key={score.systemId} className="bg-muted/50">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{systemName}</h4>
                          <Badge variant="outline">{score.sampleSize} samples</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Mean Distance</p>
                            <p className="text-lg font-medium">{score.meanDistanceFromIdeal.toFixed(3)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Std Deviation</p>
                            <p className="text-lg font-medium">{score.stdDistanceFromIdeal.toFixed(3)}</p>
                          </div>
                        </div>

                        <div className="mt-3">
                          <div className="h-2 bg-background rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{
                                width: `${Math.min(100, (score.meanDistanceFromIdeal / 10) * 100)}%`
                              }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {result.systems.length >= 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Agreement Index</CardTitle>
                <CardDescription>
                  Measures how similarly systems rank substances (0 = no agreement, 1 = perfect agreement)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-bold">{result.agreementIndex.toFixed(3)}</span>
                    <Badge
                      variant={
                        result.agreementIndex > 0.8 ? 'default' :
                        result.agreementIndex > 0.5 ? 'secondary' :
                        'outline'
                      }
                      className="text-sm"
                    >
                      {result.agreementIndex > 0.8 ? 'High' :
                       result.agreementIndex > 0.5 ? 'Moderate' :
                       result.agreementIndex > 0.2 ? 'Low' : 'Very Low'} Agreement
                    </Badge>
                  </div>

                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        result.agreementIndex > 0.8 ? 'bg-green-500' :
                        result.agreementIndex > 0.5 ? 'bg-yellow-500' :
                        'bg-orange-500'
                      }`}
                      style={{ width: `${result.agreementIndex * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Interpretation</CardTitle>
              <CardDescription>
                Key findings from the reliability analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {result.remarks.map((remark, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm">{remark}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
