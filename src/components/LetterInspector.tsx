import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import type { LetterAnalysisItem } from '@/types/api';
import { Info } from 'lucide-react';

interface LetterInspectorProps {
  name: string;
  letterAnalysis: LetterAnalysisItem[];
  systemId: string;
}

export function LetterInspector({ name, letterAnalysis, systemId }: LetterInspectorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const cumulativeData = letterAnalysis.map((item, index) => {
    const previousItems = letterAnalysis.slice(0, index);
    const cumulativeValue = previousItems.reduce((sum, prev) => sum + prev.value, 0) + item.value;
    
    const fireCount = previousItems.filter(p => p.element === 'نار' || p.element === 'Fire').length + (item.element === 'نار' || item.element === 'Fire' ? 1 : 0);
    const airCount = previousItems.filter(p => p.element === 'هواء' || p.element === 'Air').length + (item.element === 'هواء' || item.element === 'Air' ? 1 : 0);
    const waterCount = previousItems.filter(p => p.element === 'ماء' || p.element === 'Water').length + (item.element === 'ماء' || item.element === 'Water' ? 1 : 0);
    const earthCount = previousItems.filter(p => p.element === 'تراب' || p.element === 'Earth').length + (item.element === 'تراب' || item.element === 'Earth' ? 1 : 0);

    return {
      ...item,
      cumulativeValue,
      cumulativeElements: {
        fire: fireCount,
        air: airCount,
        water: waterCount,
        earth: earthCount,
      },
    };
  });

  const getElementColor = (element: string): string => {
    const normalized = element.toLowerCase();
    if (normalized.includes('fire') || normalized.includes('نار')) return 'bg-red-100 text-red-800 border-red-300';
    if (normalized.includes('air') || normalized.includes('هواء')) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (normalized.includes('water') || normalized.includes('ماء')) return 'bg-blue-100 text-blue-800 border-blue-300';
    if (normalized.includes('earth') || normalized.includes('تراب')) return 'bg-green-100 text-green-800 border-green-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5" />
          Letter-Level Inspector
        </CardTitle>
        <CardDescription>
          Click each letter to see its contribution to the analysis
        </CardDescription>
        <CardDescription className="font-arabic text-right" dir="rtl">
          انقر على كل حرف لرؤية مساهمته في التحليل
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-lg justify-center" dir="rtl">
          {cumulativeData.map((item, index) => (
            <Popover key={index}>
              <PopoverTrigger asChild>
                <button
                  className={`px-3 py-2 rounded border-2 font-arabic text-xl transition-all hover:scale-110 focus:scale-110 focus:outline-none focus:ring-2 focus:ring-ring ${
                    getElementColor(item.element)
                  } ${selectedIndex === index ? 'ring-2 ring-ring' : ''}`}
                  onClick={() => setSelectedIndex(selectedIndex === index ? null : index)}
                  aria-label={`Letter ${item.letter}, position ${index + 1}`}
                >
                  {item.letter}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-72">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-arabic">{item.letter}</span>
                    <Badge className={getElementColor(item.element)}>
                      {item.element}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Position:</span>
                      <span className="font-medium">{index + 1} of {letterAnalysis.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Numeric Value:</span>
                      <span className="font-medium">{item.value}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cumulative Value:</span>
                      <span className="font-medium">{item.cumulativeValue}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Cumulative Elements (up to here):</p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      <div>🔥 Fire: {item.cumulativeElements.fire}</div>
                      <div>💨 Air: {item.cumulativeElements.air}</div>
                      <div>💧 Water: {item.cumulativeElements.water}</div>
                      <div>🌍 Earth: {item.cumulativeElements.earth}</div>
                    </div>
                  </div>

                  <div className="pt-2 border-t text-xs text-muted-foreground">
                    <p><strong>Nature:</strong> {item.nature}</p>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Pos</th>
                <th className="text-center p-2 font-arabic">Letter</th>
                <th className="text-right p-2">Value</th>
                <th className="text-left p-2">Element</th>
                <th className="text-left p-2">Nature</th>
                <th className="text-right p-2">Cumulative</th>
              </tr>
            </thead>
            <tbody>
              {cumulativeData.map((item, index) => (
                <tr
                  key={index}
                  className={`border-b hover:bg-muted/50 cursor-pointer ${
                    selectedIndex === index ? 'bg-muted' : ''
                  }`}
                  onClick={() => setSelectedIndex(selectedIndex === index ? null : index)}
                >
                  <td className="p-2">{index + 1}</td>
                  <td className="text-center p-2 font-arabic text-lg">{item.letter}</td>
                  <td className="text-right p-2 font-mono">{item.value}</td>
                  <td className="p-2">
                    <Badge variant="outline" className={getElementColor(item.element)}>
                      {item.element}
                    </Badge>
                  </td>
                  <td className="p-2 text-xs text-muted-foreground">{item.nature}</td>
                  <td className="text-right p-2 font-mono font-semibold">{item.cumulativeValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-xs text-muted-foreground p-3 bg-muted/30 rounded">
          <p><strong>System:</strong> {systemId}</p>
          <p><strong>Name:</strong> <span className="font-arabic">{name}</span></p>
          <p><strong>Total Letters:</strong> {letterAnalysis.length}</p>
          <p><strong>Total Value:</strong> {cumulativeData[cumulativeData.length - 1]?.cumulativeValue || 0}</p>
        </div>
      </CardContent>
    </Card>
  );
}
