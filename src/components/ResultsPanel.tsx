import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import type { LetterBalanceResponse } from '@/types/api';
import { CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Flame, Wind, Droplet, Mountain } from 'lucide-react';
import { buildNatureExplanation, getExplanationFragments } from '@/lib/explanationEngine';
import { ExplanationDetailPopover } from '@/components/ExplanationDetailPopover';
import { QuadrantChart } from '@/components/QuadrantChart';

interface ResultsPanelProps {
  result: LetterBalanceResponse;
}

const ELEMENT_ARABIC: Record<string, string> = {
  Fire: 'نار',
  Air: 'هواء',
  Water: 'ماء',
  Earth: 'تراب',
};

const ELEMENT_ICONS: Record<string, React.ReactNode> = {
  Fire: <Flame className="h-4 w-4" />,
  Air: <Wind className="h-4 w-4" />,
  Water: <Droplet className="h-4 w-4" />,
  Earth: <Mountain className="h-4 w-4" />,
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

interface AxisVisualizerProps {
  value: number;
  negativeLabel: string;
  positiveLabel: string;
  min?: number;
  max?: number;
}

function AxisVisualizer({ value, negativeLabel, positiveLabel, min = -4, max = 4 }: AxisVisualizerProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{negativeLabel}</span>
        <span className="font-mono font-bold text-foreground">{value}</span>
        <span>{positiveLabel}</span>
      </div>
      <div className="relative h-6 bg-muted rounded-full overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-0.5 h-full bg-border" />
        </div>
        <div 
          className="absolute top-0 h-full bg-accent transition-all duration-300"
          style={{ 
            left: value < 0 ? `${percentage}%` : '50%',
            right: value > 0 ? `${100 - percentage}%` : '50%'
          }}
        />
        <div 
          className="absolute top-0 h-full w-3 bg-accent-foreground/80 rounded-full transition-all duration-300"
          style={{ left: `calc(${percentage}% - 6px)` }}
        />
      </div>
    </div>
  );
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  
  const statusIcon = result.balance_assessment.status.toLowerCase().includes('balanced')
    ? CheckCircle2
    : AlertCircle;
  const StatusIcon = statusIcon;
  
  const maxElementCount = Math.max(...Object.values(result.element_distribution));
  const dominantElement = result.dominant_element;

  const explanation = buildNatureExplanation(result);

  useEffect(() => {
    if (headingRef.current) {
      headingRef.current.focus();
    }
  }, [result]);

  return (
    <Card className="animate-in fade-in duration-300">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle 
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl outline-none" 
            lang="en"
          >
            Analysis Results
          </CardTitle>
          {result.source && (
            <Badge variant={result.source === 'demo' ? 'secondary' : 'default'}>
              {result.source === 'demo' ? 'Demo Data' : 'Live API'}
            </Badge>
          )}
        </div>
        <CardDescription dir="rtl" lang="ar" className="text-xl font-arabic">
          {result.substance_name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="text-base font-semibold mb-2" lang="en">Interpretation</h3>
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 space-y-3">
            <div>
              <p className="font-semibold text-foreground" lang="en">{explanation.titleEn}</p>
              <p className="font-arabic text-base text-foreground mt-1" dir="rtl" lang="ar">{explanation.titleAr}</p>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              {explanation.paragraphsEn.map((para, i) => (
                <p key={i} lang="en">{para}</p>
              ))}
            </div>
            <div className="space-y-2 text-sm text-muted-foreground font-arabic" dir="rtl">
              {explanation.paragraphsAr.map((para, i) => (
                <p key={i} lang="ar">{para}</p>
              ))}
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-base font-semibold mb-3" lang="en">Overview</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Letter System</div>
              <div className="text-lg font-semibold mt-1">{result.system}</div>
            </div>
            
            <div>
              <div className="text-sm font-medium text-muted-foreground" lang="en">Dominant Element</div>
              <div className="flex items-center gap-2 mt-1">
                {ELEMENT_ICONS[dominantElement]}
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {dominantElement} / <span className="font-arabic" dir="rtl">{ELEMENT_ARABIC[dominantElement] || dominantElement}</span>
                </Badge>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-base font-semibold mb-2" lang="en">Nature Qualities</h3>
          <p className="text-sm text-muted-foreground mb-4" lang="en">
            Traditional alchemical theory classifies substances along two axes, each ranging from −4 to +4 degrees.
          </p>
          
          <div className="mb-6">
            <QuadrantChart 
              hotCold={result.nature.hot_cold.value}
              wetDry={result.nature.wet_dry.value}
              label={result.substance_name}
            />
          </div>

          <div className="space-y-5">
            <div className="bg-card rounded-lg p-4 border">
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-semibold" lang="en">Hot / Cold</span>
                <span className="text-sm text-muted-foreground">{result.nature.hot_cold.description}</span>
              </div>
              <AxisVisualizer 
                value={result.nature.hot_cold.value}
                negativeLabel="Cold (بارد)"
                positiveLabel="Hot (حار)"
              />
              <div className="mt-2 space-y-0.5">
                <p className="text-xs text-accent font-medium" lang="en">
                  {interpretNatureValue(result.nature.hot_cold.value, 'hot_cold')}
                </p>
                <p className="text-xs text-accent font-medium font-arabic" dir="rtl" lang="ar">
                  {interpretNatureValueArabic(result.nature.hot_cold.value, 'hot_cold')}
                </p>
              </div>
            </div>
            
            <div className="bg-card rounded-lg p-4 border">
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-semibold" lang="en">Moist / Dry</span>
                <span className="text-sm text-muted-foreground">{result.nature.wet_dry.description}</span>
              </div>
              <AxisVisualizer 
                value={result.nature.wet_dry.value}
                negativeLabel="Dry (يابس)"
                positiveLabel="Moist (رطب)"
              />
              <div className="mt-2 space-y-0.5">
                <p className="text-xs text-accent font-medium" lang="en">
                  {interpretNatureValue(result.nature.wet_dry.value, 'wet_dry')}
                </p>
                <p className="text-xs text-accent font-medium font-arabic" dir="rtl" lang="ar">
                  {interpretNatureValueArabic(result.nature.wet_dry.value, 'wet_dry')}
                </p>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-base font-semibold mb-2" lang="en">Element Distribution</h3>
          <p className="text-sm text-muted-foreground mb-4" lang="en">
            The four classical elements derived from the letter analysis.
          </p>
          <div className="space-y-3">
            {Object.entries(result.element_distribution)
              .sort(([, a], [, b]) => b - a)
              .map(([element, count]) => (
                <div key={element} className="flex items-center gap-3">
                  <div className="flex items-center gap-2 w-32">
                    {ELEMENT_ICONS[element]}
                    <div className="text-sm font-medium">
                      <span lang="en">{element}</span>
                      <span className="text-xs text-muted-foreground ml-1 font-arabic" dir="rtl" lang="ar">
                        {ELEMENT_ARABIC[element] || element}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 h-8 bg-muted rounded-sm overflow-hidden">
                    <div 
                      className="h-full bg-accent flex items-center justify-end pr-2 transition-all duration-500"
                      style={{ width: `${(count / maxElementCount) * 100}%` }}
                      role="progressbar"
                      aria-valuenow={count}
                      aria-valuemin={0}
                      aria-valuemax={maxElementCount}
                      aria-label={`${element} count`}
                    >
                      <span className="text-xs font-bold text-accent-foreground">{count}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        <Separator />

        <section>
          <h3 className="text-base font-semibold mb-3" lang="en">Balance Assessment</h3>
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
                <div className="font-medium font-mono">
                  {result.balance_assessment.distance_from_ideal.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        <Collapsible open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full">
              <span lang="en">Technical Details</span>
              <span className="ml-2 font-arabic" dir="rtl" lang="ar">تفاصيل تقنية</span>
              {isDetailsOpen ? (
                <ChevronUp className="ml-2 h-4 w-4" />
              ) : (
                <ChevronDown className="ml-2 h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-muted/30 rounded p-3">
                <div className="text-sm text-muted-foreground" lang="en">Total Numeric Value</div>
                <div className="text-xl font-bold font-mono">{result.total_numeric_value}</div>
              </div>
              
              <div className="bg-muted/30 rounded p-3">
                <div className="text-sm text-muted-foreground" lang="en">Letter Count</div>
                <div className="text-xl font-bold font-mono">{result.letter_count}</div>
              </div>
            </div>

            {result.letter_analysis && result.letter_analysis.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-2" lang="en">Letter Analysis</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-3" lang="ar">Letter</th>
                        <th className="text-left py-2 px-3" lang="en">Value</th>
                        <th className="text-left py-2 px-3" lang="en">Element</th>
                        <th className="text-left py-2 px-3" lang="en">Nature</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.letter_analysis.map((item, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 px-3 font-arabic text-base" dir="rtl">{item.letter}</td>
                          <td className="py-2 px-3 font-mono">{item.value}</td>
                          <td className="py-2 px-3">{item.element}</td>
                          <td className="py-2 px-3 text-xs">{item.nature}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>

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
