import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { FlaskConical, AlertCircle } from 'lucide-react';
import { runSensitivityAnalysis, getSensitivitySummaryText, type SensitivityAnalysis } from '@/lib/sensitivityEngine';

interface SensitivityPanelProps {
  substanceName: string;
  systemId: string;
}

export function SensitivityPanel({ substanceName, systemId }: SensitivityPanelProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [analysis, setAnalysis] = useState<SensitivityAnalysis | null>(null);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  const handleRun = async () => {
    setIsRunning(true);
    setAnalysis(null);
    try {
      const result = await runSensitivityAnalysis(substanceName, systemId);
      setAnalysis(result);
    } catch (error) {
      console.error('Sensitivity analysis failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  if (!analysis && !isRunning) {
    return (
      <Card className="border-muted">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Sensitivity Analysis</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Test how spelling variations affect results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleRun} variant="outline" size="sm" className="w-full">
            <FlaskConical className="h-3 w-3 mr-2" />
            Test Spelling Variants
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isRunning) {
    return (
      <Card className="border-muted">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Running Sensitivity Analysis...</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!analysis) return null;

  const summary = getSensitivitySummaryText(analysis);
  const successfulVariants = analysis.variants.filter(v => !v.error);

  return (
    <Card className="border-muted">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Sensitivity Analysis</CardTitle>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLanguage(prev => prev === 'en' ? 'ar' : 'en')}
            >
              {language === 'en' ? 'ع' : 'EN'}
            </Button>
            <Button onClick={handleRun} variant="outline" size="sm">
              Re-run
            </Button>
          </div>
        </div>
        <CardDescription className="text-xs">
          Tested {analysis.variants.length} spelling variants
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Alert variant={analysis.summary.isStable ? 'default' : 'destructive'} className="bg-muted/50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className={`text-xs ${language === 'ar' ? 'font-arabic text-right' : ''}`}>
            {language === 'en' ? summary.en : summary.ar}
          </AlertDescription>
        </Alert>

        {successfulVariants.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground">Variant Comparison</h4>
            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-2 font-medium">Variant</th>
                    <th className="text-left p-2 font-medium">Element</th>
                    <th className="text-right p-2 font-medium">Hot/Cold</th>
                    <th className="text-right p-2 font-medium">Wet/Dry</th>
                    <th className="text-right p-2 font-medium">Distance</th>
                  </tr>
                </thead>
                <tbody>
                  {successfulVariants.map((variant, index) => (
                    <tr
                      key={index}
                      className={`border-t ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                    >
                      <td className="p-2">
                        <div>
                          <div className="font-medium">{variant.variantLabel}</div>
                          <div className="text-muted-foreground font-arabic text-xs">{variant.name}</div>
                        </div>
                      </td>
                      <td className="p-2">{variant.response.dominant_element}</td>
                      <td className="p-2 text-right font-mono">
                        {variant.response.nature.hot_cold.value > 0 ? '+' : ''}
                        {variant.response.nature.hot_cold.value}
                      </td>
                      <td className="p-2 text-right font-mono">
                        {variant.response.nature.wet_dry.value > 0 ? '+' : ''}
                        {variant.response.nature.wet_dry.value}
                      </td>
                      <td className="p-2 text-right font-mono">
                        {variant.response.balance_assessment.distance_from_ideal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {analysis.variants.some(v => v.error) && (
          <Alert variant="destructive">
            <AlertDescription className="text-xs">
              Some variants failed: {analysis.variants.filter(v => v.error).map(v => v.variantLabel).join(', ')}
            </AlertDescription>
          </Alert>
        )}

        <p className="text-xs text-muted-foreground italic">
          Variance measures how much results differ between spelling forms. Lower variance indicates more stable results.
        </p>
      </CardContent>
    </Card>
  );
}
