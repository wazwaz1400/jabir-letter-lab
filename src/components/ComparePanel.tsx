import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Flame, Wind, Droplet, Mountain } from 'lucide-react';
import { analyzeSubstance, JabirAPIError } from '@/api/jabirClient';
import type { LetterBalanceResponse, LetterSystem } from '@/types/api';

interface CompareSlot {
  id: number;
  name: string;
  systemId: string;
  result: LetterBalanceResponse | null;
  isLoading: boolean;
  error: string | null;
}

interface ComparePanelProps {
  letterSystems: LetterSystem[];
}

const EXAMPLE_SUBSTANCES = ['ذهب', 'زئبق', 'كبريت'];

const ELEMENT_ICONS: Record<string, React.ReactNode> = {
  Fire: <Flame className="h-5 w-5" />,
  Air: <Wind className="h-5 w-5" />,
  Water: <Droplet className="h-5 w-5" />,
  Earth: <Mountain className="h-5 w-5" />,
};

const ELEMENT_COLORS: Record<string, string> = {
  Fire: 'text-orange-600',
  Air: 'text-blue-400',
  Water: 'text-cyan-600',
  Earth: 'text-amber-700',
};

export function ComparePanel({ letterSystems }: ComparePanelProps) {
  const defaultSystemId = letterSystems.length > 0 ? letterSystems[0].id : '';
  
  const [slots, setSlots] = useState<CompareSlot[]>([
    { id: 1, name: '', systemId: defaultSystemId, result: null, isLoading: false, error: null },
    { id: 2, name: '', systemId: defaultSystemId, result: null, isLoading: false, error: null },
    { id: 3, name: '', systemId: defaultSystemId, result: null, isLoading: false, error: null },
  ]);

  const updateSlot = (id: number, updates: Partial<CompareSlot>) => {
    setSlots(prev =>
      prev.map(slot => (slot.id === id ? { ...slot, ...updates } : slot))
    );
  };

  const analyzeSlot = async (id: number) => {
    const slot = slots.find(s => s.id === id);
    if (!slot || !slot.name.trim() || !slot.systemId) return;

    updateSlot(id, { isLoading: true, error: null });

    try {
      const result = await analyzeSubstance(slot.name.trim(), slot.systemId);
      updateSlot(id, { result, isLoading: false });
    } catch (err) {
      const errorMessage = err instanceof JabirAPIError ? err.message : 'Analysis failed';
      updateSlot(id, { error: errorMessage, isLoading: false });
    }
  };

  const analyzeAll = async () => {
    const validSlots = slots.filter(slot => slot.name.trim() && slot.systemId);
    await Promise.all(validSlots.map(slot => analyzeSlot(slot.id)));
  };

  const clearAll = () => {
    setSlots(prev =>
      prev.map(slot => ({ ...slot, name: '', result: null, error: null }))
    );
  };

  const filledSlots = slots.filter(slot => slot.result !== null);
  const hasAnyResults = filledSlots.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle lang="en">Compare Substances</CardTitle>
          <CardDescription lang="en">
            Compare the alchemical nature of two or three substances according to Jabirian letter balance.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {slots.map((slot, index) => (
            <div key={slot.id} className="p-4 border rounded-lg space-y-3 bg-muted/30">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  Substance {index + 1}
                </Label>
                {slot.result && (
                  <Badge variant="secondary">Analyzed</Badge>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor={`substance-${slot.id}`} className="text-xs">
                    Name <span className="text-muted-foreground font-arabic" dir="rtl" lang="ar">(اسم المادة)</span>
                  </Label>
                  <div dir="rtl" lang="ar">
                    <Input
                      id={`substance-${slot.id}`}
                      value={slot.name}
                      onChange={(e) => updateSlot(slot.id, { name: e.target.value })}
                      placeholder="أدخل اسم المادة"
                      disabled={slot.isLoading}
                      className="font-arabic mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor={`system-${slot.id}`} className="text-xs">
                    System
                  </Label>
                  <Select
                    value={slot.systemId}
                    onValueChange={(value) => updateSlot(slot.id, { systemId: value })}
                    disabled={slot.isLoading}
                  >
                    <SelectTrigger id={`system-${slot.id}`} className="mt-1">
                      <SelectValue />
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
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Quick:</span>
                {EXAMPLE_SUBSTANCES.map((example) => (
                  <Button
                    key={example}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateSlot(slot.id, { name: example })}
                    disabled={slot.isLoading}
                    className="font-arabic text-xs h-7"
                    dir="rtl"
                  >
                    {example}
                  </Button>
                ))}
                <Button
                  size="sm"
                  onClick={() => analyzeSlot(slot.id)}
                  disabled={!slot.name.trim() || !slot.systemId || slot.isLoading}
                  className="ml-auto"
                >
                  {slot.isLoading ? (
                    <>
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze'
                  )}
                </Button>
              </div>

              {slot.error && (
                <p className="text-sm text-destructive">{slot.error}</p>
              )}
            </div>
          ))}

          <div className="flex gap-2 pt-2">
            <Button onClick={analyzeAll} className="flex-1">
              Analyze All
            </Button>
            <Button onClick={clearAll} variant="outline">
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      {hasAnyResults && (
        <Card>
          <CardHeader>
            <CardTitle lang="en">Comparison Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left py-3 px-3 font-semibold">Property</th>
                    {filledSlots.map((slot) => (
                      <th key={slot.id} className="text-center py-3 px-3 font-semibold">
                        <span className="font-arabic" dir="rtl">{slot.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">System</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3">
                        {slot.result?.system}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Dominant Element</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3">
                        <div className="flex items-center justify-center gap-2">
                          <span className={ELEMENT_COLORS[slot.result?.dominant_element || '']}>
                            {ELEMENT_ICONS[slot.result?.dominant_element || '']}
                          </span>
                          <span>{slot.result?.dominant_element}</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Hot/Cold Value</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3 font-mono font-bold">
                        {slot.result?.nature.hot_cold.value}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Hot/Cold Quality</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3 text-xs">
                        {slot.result?.nature.hot_cold.description}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Moist/Dry Value</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3 font-mono font-bold">
                        {slot.result?.nature.wet_dry.value}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Moist/Dry Quality</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3 text-xs">
                        {slot.result?.nature.wet_dry.description}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Distance from Ideal</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3 font-mono">
                        {slot.result?.balance_assessment.distance_from_ideal.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-3 font-medium">Source</td>
                    {filledSlots.map((slot) => (
                      <td key={slot.id} className="text-center py-3 px-3">
                        <Badge variant={slot.result?.source === 'demo' ? 'secondary' : 'default'}>
                          {slot.result?.source}
                        </Badge>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {filledSlots.length >= 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Visual Comparison</h3>
                
                <div className="bg-muted/30 p-6 rounded-lg">
                  <h4 className="text-xs font-semibold mb-3 text-center">Hot/Cold vs Moist/Dry</h4>
                  <div className="relative w-full aspect-square max-w-md mx-auto bg-background border-2 rounded">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-border"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-full w-0.5 bg-border"></div>
                    </div>
                    
                    <span className="absolute top-1 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">Hot +4</span>
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">Cold −4</span>
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">Dry −4</span>
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">Moist +4</span>

                    {filledSlots.map((slot, index) => {
                      const x = ((slot.result?.nature.wet_dry.value || 0) + 4) / 8;
                      const y = 1 - ((slot.result?.nature.hot_cold.value || 0) + 4) / 8;
                      const colors = ['bg-accent', 'bg-primary', 'bg-secondary'];
                      
                      return (
                        <div
                          key={slot.id}
                          className={`absolute w-4 h-4 ${colors[index]} rounded-full border-2 border-foreground transform -translate-x-1/2 -translate-y-1/2`}
                          style={{
                            left: `${x * 100}%`,
                            top: `${y * 100}%`,
                          }}
                          title={slot.name}
                        >
                          <span className="absolute left-5 top-0 text-xs whitespace-nowrap font-arabic" dir="rtl">
                            {slot.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
