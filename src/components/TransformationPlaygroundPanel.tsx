import { useState } from 'react';
import type { LetterSystem } from '@/types/api';
import type { NameVariant } from '@/lib/transformationEngine';
import { generateLocalVariants, sortByProximityToIdeal, getVariantDelta, formatEdit } from '@/lib/transformationEngine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sparkles, ArrowRight, Info, TrendingUp, TrendingDown } from 'lucide-react';

interface TransformationPlaygroundPanelProps {
  letterSystems: LetterSystem[];
  initialName?: string;
  initialSystemId?: string;
  onVariantSelect?: (name: string, systemId: string) => void;
}

export function TransformationPlaygroundPanel({
  letterSystems,
  initialName = '',
  initialSystemId,
  onVariantSelect
}: TransformationPlaygroundPanelProps) {
  const [baseName, setBaseName] = useState(initialName);
  const [systemId, setSystemId] = useState(initialSystemId || (letterSystems[0]?.id ?? ''));
  const [maxVariants, setMaxVariants] = useState(20);
  const [variants, setVariants] = useState<NameVariant[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!baseName.trim()) {
      setError('Please enter a base name');
      return;
    }

    if (!systemId) {
      setError('Please select a letter system');
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    try {
      const result = await generateLocalVariants({
        baseName: baseName.trim(),
        systemId,
        maxVariants
      });
      
      const sorted = sortByProximityToIdeal(result);
      setVariants(sorted);
      
      if (sorted.length === 0) {
        setError('No variants could be generated');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate variants');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVariantClick = (variant: NameVariant) => {
    if (onVariantSelect) {
      onVariantSelect(variant.text, variant.systemId);
    }
  };

  const baseVariant = variants.find(v => v.edits.length === 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Transformation Playground
          </CardTitle>
          <CardDescription>
            Generate letter-level transformations and explore how changes affect alchemical balance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base-name">Base Name (Arabic)</Label>
              <Input
                id="base-name"
                value={baseName}
                onChange={(e) => setBaseName(e.target.value)}
                placeholder="Enter Arabic name..."
                className="font-arabic"
                dir="rtl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="system-select">Letter System</Label>
              <Select value={systemId} onValueChange={setSystemId}>
                <SelectTrigger id="system-select">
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
              <Label htmlFor="max-variants">Max Variants</Label>
              <Input
                id="max-variants"
                type="number"
                min={5}
                max={50}
                value={maxVariants}
                onChange={(e) => setMaxVariants(parseInt(e.target.value) || 20)}
              />
            </div>
          </div>
          
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !baseName.trim() || !systemId}
            className="w-full"
          >
            {isGenerating ? 'Generating...' : 'Generate Variants'}
          </Button>
          
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {isGenerating && (
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      )}

      {!isGenerating && variants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Variants ({variants.length})</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Info className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Sorted by proximity to ideal balance (lower distance is better). Click a variant to load it into Single Analysis.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
            <CardDescription>
              Sorted by distance from ideal balance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {variants.map((variant, index) => {
                const isBase = variant.edits.length === 0;
                const delta = baseVariant ? getVariantDelta(variant, baseVariant) : null;
                const isImprovement = delta && delta.deltaDistance < 0;
                
                return (
                  <div
                    key={variant.id}
                    className={`p-4 rounded-lg border transition-colors cursor-pointer hover:bg-accent ${
                      isBase ? 'bg-muted border-primary' : ''
                    }`}
                    onClick={() => handleVariantClick(variant)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl font-arabic" dir="rtl">
                            {variant.text}
                          </span>
                          {isBase && <Badge variant="secondary">Base</Badge>}
                          {!isBase && isImprovement && (
                            <Badge variant="default" className="flex items-center gap-1">
                              <TrendingDown className="h-3 w-3" />
                              Better
                            </Badge>
                          )}
                          {!isBase && !isImprovement && delta && delta.deltaDistance > 0 && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <TrendingUp className="h-3 w-3" />
                              Worse
                            </Badge>
                          )}
                          <Badge variant="outline">{index + 1}</Badge>
                        </div>
                        
                        {variant.edits.length > 0 && (
                          <p className="text-xs text-muted-foreground mb-2">
                            {variant.edits.map(formatEdit).join(', ')}
                          </p>
                        )}
                        
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Hot/Cold:</span>
                            <span className="ml-1 font-medium">{variant.metrics.hotCold.toFixed(2)}</span>
                            {delta && (
                              <span className={`ml-1 text-xs ${delta.deltaHotCold > 0 ? 'text-orange-600' : delta.deltaHotCold < 0 ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                ({delta.deltaHotCold > 0 ? '+' : ''}{delta.deltaHotCold.toFixed(2)})
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Wet/Dry:</span>
                            <span className="ml-1 font-medium">{variant.metrics.wetDry.toFixed(2)}</span>
                            {delta && (
                              <span className={`ml-1 text-xs ${delta.deltaWetDry > 0 ? 'text-cyan-600' : delta.deltaWetDry < 0 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                                ({delta.deltaWetDry > 0 ? '+' : ''}{delta.deltaWetDry.toFixed(2)})
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Distance:</span>
                            <span className="ml-1 font-medium">{variant.metrics.distanceFromIdeal.toFixed(3)}</span>
                            {delta && (
                              <span className={`ml-1 text-xs ${delta.deltaDistance < 0 ? 'text-green-600' : delta.deltaDistance > 0 ? 'text-red-600' : 'text-muted-foreground'}`}>
                                ({delta.deltaDistance > 0 ? '+' : ''}{delta.deltaDistance.toFixed(3)})
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {baseVariant && !isBase && (
                          <div className="mt-2">
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  isImprovement ? 'bg-green-500' : 'bg-orange-500'
                                }`}
                                style={{
                                  width: `${Math.min(100, Math.abs((delta?.deltaDistance || 0) * 100))}%`
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
