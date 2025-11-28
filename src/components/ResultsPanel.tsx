import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { LetterBalanceResponse } from '@/types/api';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ResultsPanelProps {
  result: LetterBalanceResponse;
}

const ELEMENT_ARABIC: Record<string, string> = {
  Fire: 'نار',
  Air: 'هواء',
  Water: 'ماء',
  Earth: 'تراب',
};

function interpretNatureValue(value: number, axis: 'hot_cold' | 'wet_dry'): string {
  const absValue = Math.abs(value);
  const degree = absValue <= 1 ? 'first' : absValue <= 2 ? 'second' : absValue <= 3 ? 'third' : 'fourth';
  
  if (axis === 'hot_cold') {
    return value > 0 
      ? `Hot in the ${degree} degree` 
      : value < 0 
      ? `Cold in the ${degree} degree` 
      : 'Balanced (neither hot nor cold)';
  } else {
    return value > 0 
      ? `Moist in the ${degree} degree` 
      : value < 0 
      ? `Dry in the ${degree} degree` 
      : 'Balanced (neither moist nor dry)';
  }
}

function interpretNatureValueArabic(value: number, axis: 'hot_cold' | 'wet_dry'): string {
  const absValue = Math.abs(value);
  const degree = absValue <= 1 ? 'الأولى' : absValue <= 2 ? 'الثانية' : absValue <= 3 ? 'الثالثة' : 'الرابعة';
  
  if (axis === 'hot_cold') {
    return value > 0 
      ? `حار في الدرجة ${degree}` 
      : value < 0 
      ? `بارد في الدرجة ${degree}` 
      : 'متوازن (لا حار ولا بارد)';
  } else {
    return value > 0 
      ? `رطب في الدرجة ${degree}` 
      : value < 0 
      ? `يابس في الدرجة ${degree}` 
      : 'متوازن (لا رطب ولا يابس)';
  }
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  const statusIcon = result.balance_assessment.status.toLowerCase().includes('balanced')
    ? CheckCircle2
    : AlertCircle;
  const StatusIcon = statusIcon;
  
  const maxElementCount = Math.max(...Object.values(result.element_distribution));
  
  return (
    <Card className="animate-in fade-in duration-300">
      <CardHeader>
        <CardTitle className="text-2xl" lang="en">Analysis Results</CardTitle>
        <CardDescription dir="rtl" lang="ar" className="text-lg font-arabic">
          {result.substance_name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Letter System</div>
              <div className="text-lg font-semibold mt-1">{result.system}</div>
            </div>
            
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Dominant Element</div>
              <div className="text-lg font-semibold mt-1">
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {result.dominant_element} / {ELEMENT_ARABIC[result.dominant_element] || result.dominant_element}
                </Badge>
              </div>
            </div>
            
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Total Numeric Value</div>
              <div className="text-lg font-semibold mt-1">{result.total_numeric_value}</div>
            </div>
            
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Letter Count</div>
              <div className="text-lg font-semibold mt-1">{result.letter_count}</div>
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-lg font-semibold mb-3" lang="en">Nature Qualities</h3>
          <p className="text-sm text-muted-foreground mb-4" lang="en">
            Traditional alchemical theory classifies substances along two axes: Hot/Cold and Wet/Dry, 
            each ranging from -4 to +4 degrees.
          </p>
          <div className="space-y-3">
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-baseline justify-between mb-1">
                <span className="font-medium" lang="en">Hot/Cold</span>
                <span className="text-lg font-bold">{result.nature.hot_cold.value}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-1" lang="en">
                {result.nature.hot_cold.description}
              </p>
              <p className="text-xs text-accent font-medium" lang="en">
                {interpretNatureValue(result.nature.hot_cold.value, 'hot_cold')}
              </p>
              <p className="text-xs text-accent font-medium font-arabic" dir="rtl" lang="ar">
                {interpretNatureValueArabic(result.nature.hot_cold.value, 'hot_cold')}
              </p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-baseline justify-between mb-1">
                <span className="font-medium" lang="en">Wet/Dry</span>
                <span className="text-lg font-bold">{result.nature.wet_dry.value}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-1" lang="en">
                {result.nature.wet_dry.description}
              </p>
              <p className="text-xs text-accent font-medium" lang="en">
                {interpretNatureValue(result.nature.wet_dry.value, 'wet_dry')}
              </p>
              <p className="text-xs text-accent font-medium font-arabic" dir="rtl" lang="ar">
                {interpretNatureValueArabic(result.nature.wet_dry.value, 'wet_dry')}
              </p>
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-lg font-semibold mb-3" lang="en">Balance Assessment</h3>
          <div className="bg-muted/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <StatusIcon className="h-5 w-5 text-accent" aria-hidden="true" />
              <span className="font-semibold text-lg" lang="en">{result.balance_assessment.status}</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-sm text-muted-foreground" lang="en">Quality</div>
                <div className="font-medium" lang="en">{result.balance_assessment.quality}</div>
              </div>
              
              <div>
                <div className="text-sm text-muted-foreground" lang="en">Distance from Ideal</div>
                <div className="font-medium">
                  {result.balance_assessment.distance_from_ideal.toFixed(2)}
                </div>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground" lang="en">
              <strong>Distance from Ideal:</strong> Measures how far the substance's balance deviates from perfect equilibrium. 
              Lower values (closer to 0) indicate better balance.
            </p>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-lg font-semibold mb-3" lang="en">Element Distribution</h3>
          <p className="text-sm text-muted-foreground mb-4" lang="en">
            The four classical elements (Fire, Air, Water, Earth) derived from the letter analysis.
          </p>
          <div className="space-y-2">
            {Object.entries(result.element_distribution)
              .sort(([, a], [, b]) => b - a)
              .map(([element, count]) => (
                <div key={element} className="flex items-center gap-3">
                  <div className="w-24 text-sm font-medium" lang="en">
                    {element}
                    <span className="text-xs text-muted-foreground ml-1 font-arabic" dir="rtl" lang="ar">
                      {ELEMENT_ARABIC[element] || element}
                    </span>
                  </div>
                  <div className="flex-1 h-8 bg-muted rounded-sm overflow-hidden">
                    <div 
                      className="h-full bg-accent flex items-center justify-end pr-2 transition-all duration-300"
                      style={{ width: `${(count / maxElementCount) * 100}%` }}
                      role="progressbar"
                      aria-valuenow={count}
                      aria-valuemin={0}
                      aria-valuemax={maxElementCount}
                      aria-label={`${element} count`}
                    >
                      <span className="text-xs font-semibold text-accent-foreground">{count}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        <div className="text-xs text-muted-foreground italic border-l-2 border-muted pl-3 mt-6" lang="en">
          <p>
            This analysis is a computational reconstruction of medieval Jabirian alchemical theory. 
            It should be interpreted as a historical and analytical exercise, not as physical or medical fact.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
