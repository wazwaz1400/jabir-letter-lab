import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { LetterBalanceResponse } from '@/types/api';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ResultsPanelProps {
  result: LetterBalanceResponse;
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  const statusIcon = result.balance_assessment.status.toLowerCase().includes('balanced')
    ? CheckCircle2
    : AlertCircle;
  const StatusIcon = statusIcon;
  
  return (
    <Card className="animate-in fade-in duration-300">
      <CardHeader>
        <CardTitle className="text-2xl">Analysis Results</CardTitle>
        <CardDescription dir="rtl" className="text-lg font-arabic">
          {result.substance_name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-muted-foreground">Letter System</div>
            <div className="text-lg font-semibold mt-1">{result.system}</div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-muted-foreground">Dominant Element</div>
            <div className="text-lg font-semibold mt-1">
              <Badge variant="secondary" className="text-base px-3 py-1">
                {result.dominant_element}
              </Badge>
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-muted-foreground">Total Numeric Value</div>
            <div className="text-lg font-semibold mt-1">{result.total_numeric_value}</div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-muted-foreground">Letter Count</div>
            <div className="text-lg font-semibold mt-1">{result.letter_count}</div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">Nature Qualities</h3>
          <div className="space-y-3">
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-baseline justify-between mb-1">
                <span className="font-medium">Hot/Cold</span>
                <span className="text-lg font-bold">{result.nature.hot_cold.value}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {result.nature.hot_cold.description}
              </p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-baseline justify-between mb-1">
                <span className="font-medium">Wet/Dry</span>
                <span className="text-lg font-bold">{result.nature.wet_dry.value}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {result.nature.wet_dry.description}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">Balance Assessment</h3>
          <div className="bg-muted/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <StatusIcon className="h-5 w-5 text-accent" />
              <span className="font-semibold text-lg">{result.balance_assessment.status}</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-sm text-muted-foreground">Quality</div>
                <div className="font-medium">{result.balance_assessment.quality}</div>
              </div>
              
              <div>
                <div className="text-sm text-muted-foreground">Distance from Ideal</div>
                <div className="font-medium">
                  {result.balance_assessment.distance_from_ideal.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">Element Distribution</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(result.element_distribution).map(([element, value]) => (
              <Badge key={element} variant="outline" className="text-sm px-3 py-1.5">
                {element}: {value}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
