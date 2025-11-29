import { useState } from 'react';
import type { LetterSystem, NameDataset } from '@/types/api';
import type { CorpusSummary, LetterStat } from '@/lib/corpusExplorerEngine';
import { analyzeCorpus, getLetterTendencies } from '@/lib/corpusExplorerEngine';
import { getAllDatasets } from '@/lib/datasets';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, BarChart3, Database, Sparkles } from 'lucide-react';

interface CorpusExplorerPanelProps {
  letterSystems: LetterSystem[];
}

function SimpleHistogram({ data, label, min, max }: { data: number[]; label: string; min: number; max: number }) {
  const maxValue = Math.max(...data, 1);
  const range = max - min;
  const bucketSize = range / data.length;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex items-end h-24 gap-1">
        {data.map((value, idx) => {
          const height = (value / maxValue) * 100;
          const bucketStart = min + idx * bucketSize;
          const bucketEnd = min + (idx + 1) * bucketSize;
          
          return (
            <div key={idx} className="flex-1 flex flex-col justify-end group relative">
              <div
                className="bg-primary hover:bg-primary/80 transition-colors rounded-t"
                style={{ height: `${height}%` }}
              />
              <div className="hidden group-hover:block absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap z-10">
                {bucketStart.toFixed(1)} to {bucketEnd.toFixed(1)}: {value}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function LetterTendencyHeatMap({ letterStats }: { letterStats: LetterStat[] }) {
  const tendencies = getLetterTendencies(letterStats);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Hot Tendency Letters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {tendencies.hotTendency.slice(0, 5).map(stat => (
              <div key={stat.letter} className="flex justify-between items-center text-sm">
                <span className="font-arabic text-lg">{stat.letter}</span>
                <span className="text-muted-foreground">{stat.meanHotCold.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Cold Tendency Letters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {tendencies.coldTendency.slice(0, 5).map(stat => (
              <div key={stat.letter} className="flex justify-between items-center text-sm">
                <span className="font-arabic text-lg">{stat.letter}</span>
                <span className="text-muted-foreground">{stat.meanHotCold.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Wet Tendency Letters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {tendencies.wetTendency.slice(0, 5).map(stat => (
              <div key={stat.letter} className="flex justify-between items-center text-sm">
                <span className="font-arabic text-lg">{stat.letter}</span>
                <span className="text-muted-foreground">{stat.meanWetDry.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Dry Tendency Letters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {tendencies.dryTendency.slice(0, 5).map(stat => (
              <div key={stat.letter} className="flex justify-between items-center text-sm">
                <span className="font-arabic text-lg">{stat.letter}</span>
                <span className="text-muted-foreground">{stat.meanWetDry.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function CorpusExplorerPanel({ letterSystems }: CorpusExplorerPanelProps) {
  const [datasets] = useState<NameDataset[]>(getAllDatasets());
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  const [selectedSystemId, setSelectedSystemId] = useState<string>(letterSystems[0]?.id || '');
  const [maxItems, setMaxItems] = useState<string>('500');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [summary, setSummary] = useState<CorpusSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!selectedDatasetId || !selectedSystemId) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeCorpus({
        datasetId: selectedDatasetId,
        systemId: selectedSystemId,
        maxItems: parseInt(maxItems, 10),
      });
      setSummary(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze corpus');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Database className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Corpus Explorer & Co-Occurrence Maps</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure Analysis</CardTitle>
          <CardDescription>
            Select a dataset and letter system to explore corpus-level patterns and letter co-occurrences.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dataset-select">Dataset</Label>
              <Select value={selectedDatasetId} onValueChange={setSelectedDatasetId}>
                <SelectTrigger id="dataset-select">
                  <SelectValue placeholder="Select dataset" />
                </SelectTrigger>
                <SelectContent>
                  {datasets.length === 0 && (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No datasets available. Create one first.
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
              <Label htmlFor="system-select">Letter System</Label>
              <Select value={selectedSystemId} onValueChange={setSelectedSystemId}>
                <SelectTrigger id="system-select">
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

            <div className="space-y-2">
              <Label htmlFor="max-items">Max Items</Label>
              <Input
                id="max-items"
                type="number"
                min="1"
                max="2000"
                value={maxItems}
                onChange={(e) => setMaxItems(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleAnalyze} disabled={!selectedDatasetId || !selectedSystemId || isAnalyzing}>
            {isAnalyzing ? (
              <>
                <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <BarChart3 className="h-4 w-4 mr-2" />
                Analyze Corpus
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Analysis Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isAnalyzing && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {summary && !isAnalyzing && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Corpus Size</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{summary.size}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Mean Hot/Cold</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{summary.overall.meanHotCold.toFixed(2)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Mean Wet/Dry</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{summary.overall.meanWetDry.toFixed(2)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Mean Distance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{summary.overall.meanDistanceFromIdeal.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Balance Distributions</CardTitle>
              <CardDescription>Frequency histograms showing how balance values distribute across the corpus</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <SimpleHistogram data={summary.histogram.hotColdBuckets} label="Hot/Cold Distribution" min={-4} max={4} />
              <SimpleHistogram data={summary.histogram.wetDryBuckets} label="Wet/Dry Distribution" min={-4} max={4} />
              <SimpleHistogram 
                data={summary.histogram.distanceBuckets} 
                label="Distance from Ideal Distribution" 
                min={0} 
                max={10} 
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Letter Tendency Heat Map</CardTitle>
              <CardDescription>
                Top letters by their tendency to push balance in specific directions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LetterTendencyHeatMap letterStats={summary.letterStats} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
