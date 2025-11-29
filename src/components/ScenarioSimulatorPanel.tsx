import { useState } from 'react';
import type { LetterSystem } from '@/types/api';
import type { CandidateName } from '@/lib/scenarioEngine';
import { findCandidateNames } from '@/lib/scenarioEngine';
import { getAllDatasets } from '@/lib/datasets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Target, Info, Database, FlaskConical } from 'lucide-react';

interface ScenarioSimulatorPanelProps {
  letterSystems: LetterSystem[];
  onCandidateSelect?: (name: string, systemId: string) => void;
}

export function ScenarioSimulatorPanel({
  letterSystems,
  onCandidateSelect
}: ScenarioSimulatorPanelProps) {
  const datasets = getAllDatasets();
  const [systemId, setSystemId] = useState(letterSystems[0]?.id ?? '');
  const [datasetId, setDatasetId] = useState<string | null>(datasets[0]?.id ?? null);
  const [hotColdMin, setHotColdMin] = useState(-2);
  const [hotColdMax, setHotColdMax] = useState(2);
  const [wetDryMin, setWetDryMin] = useState(-2);
  const [wetDryMax, setWetDryMax] = useState(2);
  const [maxDistance, setMaxDistance] = useState<number | null>(null);
  const [allowSynthetic, setAllowSynthetic] = useState(false);
  const [lengthMin, setLengthMin] = useState(2);
  const [lengthMax, setLengthMax] = useState(5);
  const [maxCandidates, setMaxCandidates] = useState(20);
  
  const [candidates, setCandidates] = useState<CandidateName[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!systemId) {
      setError('Please select a letter system');
      return;
    }

    if (!datasetId && !allowSynthetic) {
      setError('Please select a dataset or enable synthetic suggestions');
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const results = await findCandidateNames({
        target: {
          systemId,
          hotColdRange: [hotColdMin, hotColdMax],
          wetDryRange: [wetDryMin, wetDryMax],
          maxDistanceFromIdeal: maxDistance ?? undefined
        },
        datasetId: datasetId ?? undefined,
        maxCandidates,
        allowSynthetic,
        lengthRange: [lengthMin, lengthMax]
      });

      setCandidates(results);
      
      if (results.length === 0) {
        setError('No candidates found matching the criteria');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to find candidates');
    } finally {
      setIsSearching(false);
    }
  };

  const handleCandidateClick = (candidate: CandidateName) => {
    if (onCandidateSelect) {
      onCandidateSelect(candidate.text, systemId);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Scenario Simulator
          </CardTitle>
          <CardDescription>
            Define target balance ranges and find names that match your criteria
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="system-select-scenario">Letter System</Label>
            <Select value={systemId} onValueChange={setSystemId}>
              <SelectTrigger id="system-select-scenario">
                <SelectValue placeholder="Select system" />
              </SelectTrigger>
              <SelectContent>
                {letterSystems.map((system) => (
                  <SelectItem key={system.id} value={system.id}>
                    {system.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Target Hot/Cold Range</Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="hotcold-min" className="text-xs text-muted-foreground">
                  Minimum
                </Label>
                <Input
                  id="hotcold-min"
                  type="number"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={hotColdMin}
                  onChange={(e) => setHotColdMin(parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="hotcold-max" className="text-xs text-muted-foreground">
                  Maximum
                </Label>
                <Input
                  id="hotcold-max"
                  type="number"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={hotColdMax}
                  onChange={(e) => setHotColdMax(parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Target Wet/Dry Range</Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="wetdry-min" className="text-xs text-muted-foreground">
                  Minimum
                </Label>
                <Input
                  id="wetdry-min"
                  type="number"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={wetDryMin}
                  onChange={(e) => setWetDryMin(parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="wetdry-max" className="text-xs text-muted-foreground">
                  Maximum
                </Label>
                <Input
                  id="wetdry-max"
                  type="number"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={wetDryMax}
                  onChange={(e) => setWetDryMax(parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="max-distance">Max Distance from Ideal (optional)</Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-5 w-5">
                      <Info className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Leave empty for no restriction on distance</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Input
              id="max-distance"
              type="number"
              min={0}
              step={0.1}
              value={maxDistance ?? ''}
              onChange={(e) => setMaxDistance(e.target.value ? parseFloat(e.target.value) : null)}
              placeholder="No limit"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dataset-select-scenario">Dataset (existing names)</Label>
            <Select value={datasetId ?? ''} onValueChange={(v) => setDatasetId(v || null)}>
              <SelectTrigger id="dataset-select-scenario">
                <SelectValue placeholder="Select dataset" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No dataset</SelectItem>
                {datasets.map((dataset) => (
                  <SelectItem key={dataset.id} value={dataset.id}>
                    {dataset.label} ({dataset.names.length} names)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between space-x-2 rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="synthetic-toggle">Include synthetic suggestions</Label>
              <p className="text-xs text-muted-foreground">
                Generate theoretical names for research purposes
              </p>
            </div>
            <Switch
              id="synthetic-toggle"
              checked={allowSynthetic}
              onCheckedChange={setAllowSynthetic}
            />
          </div>

          {allowSynthetic && (
            <div className="space-y-2 border-l-2 border-primary pl-4">
              <Label>Synthetic Name Length Range</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="length-min" className="text-xs text-muted-foreground">
                    Min Length
                  </Label>
                  <Input
                    id="length-min"
                    type="number"
                    min={1}
                    max={10}
                    value={lengthMin}
                    onChange={(e) => setLengthMin(parseInt(e.target.value) || 2)}
                  />
                </div>
                <div>
                  <Label htmlFor="length-max" className="text-xs text-muted-foreground">
                    Max Length
                  </Label>
                  <Input
                    id="length-max"
                    type="number"
                    min={1}
                    max={10}
                    value={lengthMax}
                    onChange={(e) => setLengthMax(parseInt(e.target.value) || 5)}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="max-candidates">Maximum Results</Label>
            <Input
              id="max-candidates"
              type="number"
              min={5}
              max={50}
              value={maxCandidates}
              onChange={(e) => setMaxCandidates(parseInt(e.target.value) || 20)}
            />
          </div>

          <Button
            onClick={handleSearch}
            disabled={isSearching || !systemId || (!datasetId && !allowSynthetic)}
            className="w-full"
          >
            {isSearching ? 'Searching...' : 'Find Candidates'}
          </Button>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {isSearching && (
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      )}

      {!isSearching && candidates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Candidates ({candidates.length})</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Info className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Sorted by deviation from target (lower is closer). Click to load into Single Analysis.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
            <CardDescription>
              Names closest to your target balance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {candidates.map((candidate, index) => (
                <div
                  key={candidate.id}
                  className="p-4 rounded-lg border cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => handleCandidateClick(candidate)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl font-arabic" dir="rtl">
                          {candidate.text}
                        </span>
                        {candidate.source === "dataset" && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Database className="h-3 w-3" />
                            Dataset
                          </Badge>
                        )}
                        {candidate.source === "synthetic" && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <FlaskConical className="h-3 w-3" />
                            Synthetic
                          </Badge>
                        )}
                        <Badge variant="outline">{index + 1}</Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Hot/Cold:</span>
                          <span className="ml-1 font-medium">{candidate.metrics.hotCold.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Wet/Dry:</span>
                          <span className="ml-1 font-medium">{candidate.metrics.wetDry.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Distance:</span>
                          <span className="ml-1 font-medium">{candidate.metrics.distanceFromIdeal.toFixed(3)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Deviation:</span>
                          <span className="ml-1 font-medium">{candidate.deviationScore.toFixed(3)}</span>
                        </div>
                      </div>

                      <div className="mt-2">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{
                              width: `${Math.max(5, Math.min(100, 100 - candidate.deviationScore * 10))}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!isSearching && candidates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Target Visualization</CardTitle>
            <CardDescription>
              Candidates plotted in Hot/Cold vs Wet/Dry space
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative w-full aspect-square max-w-md mx-auto">
              <svg width="100%" height="100%" viewBox="0 0 400 400" className="border rounded-lg">
                <rect x="0" y="0" width="400" height="400" fill="oklch(0.97 0 0)" />
                
                <line x1="200" y1="0" x2="200" y2="400" stroke="oklch(0.82 0 0)" strokeWidth="1" strokeDasharray="4 2" />
                <line x1="0" y1="200" x2="400" y2="200" stroke="oklch(0.82 0 0)" strokeWidth="1" strokeDasharray="4 2" />
                
                <rect
                  x={200 + (hotColdMin * 40)}
                  y={200 - (wetDryMax * 40)}
                  width={(hotColdMax - hotColdMin) * 40}
                  height={(wetDryMax - wetDryMin) * 40}
                  fill="oklch(0.65 0.15 75 / 0.2)"
                  stroke="oklch(0.65 0.15 75)"
                  strokeWidth="2"
                />
                
                {candidates.slice(0, 30).map((candidate) => {
                  const x = 200 + (candidate.metrics.hotCold * 40);
                  const y = 200 - (candidate.metrics.wetDry * 40);
                  const isDataset = candidate.source === "dataset";
                  
                  return (
                    <g key={candidate.id}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        fill={isDataset ? "oklch(0.35 0.08 60)" : "oklch(0.65 0.15 75)"}
                        opacity="0.7"
                      />
                    </g>
                  );
                })}
                
                <text x="200" y="15" textAnchor="middle" fontSize="10" fill="oklch(0.35 0 0)">Hot</text>
                <text x="200" y="395" textAnchor="middle" fontSize="10" fill="oklch(0.35 0 0)">Cold</text>
                <text x="10" y="205" textAnchor="start" fontSize="10" fill="oklch(0.35 0 0)">Dry</text>
                <text x="390" y="205" textAnchor="end" fontSize="10" fill="oklch(0.35 0 0)">Wet</text>
              </svg>
              
              <div className="flex items-center justify-center gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[oklch(0.35_0.08_60)]"></div>
                  <span>Dataset</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[oklch(0.65_0.15_75)]"></div>
                  <span>Synthetic</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-[oklch(0.65_0.15_75)] bg-[oklch(0.65_0.15_75_/_0.2)]"></div>
                  <span>Target</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
