import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, AlertTriangle, Info, Lightbulb } from 'lucide-react';
import type { Insight } from '@/lib/insightEngine';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface InsightDashboardProps {
  insights: Insight[];
}

export function InsightDashboard({ insights }: InsightDashboardProps) {
  if (insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Insights</CardTitle>
          <CardDescription>No insights available yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Run analyses or validation experiments to generate insights
          </p>
        </CardContent>
      </Card>
    );
  }

  const criticalInsights = insights.filter((i) => i.severity === 'critical');
  const warningInsights = insights.filter((i) => i.severity === 'warning');
  const infoInsights = insights.filter((i) => i.severity === 'info');

  const getSeverityIcon = (severity: Insight['severity']) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'info':
        return <Info className="h-4 w-4" />;
    }
  };

  const getSeverityVariant = (severity: Insight['severity']): 'default' | 'destructive' => {
    switch (severity) {
      case 'critical':
        return 'destructive';
      case 'warning':
      case 'info':
        return 'default';
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Insights
              </CardTitle>
              <CardDescription>
                Automatic analysis of patterns and potential issues
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {criticalInsights.length > 0 && (
                <Badge variant="destructive">{criticalInsights.length} Critical</Badge>
              )}
              {warningInsights.length > 0 && (
                <Badge variant="default">{warningInsights.length} Warnings</Badge>
              )}
              {infoInsights.length > 0 && (
                <Badge variant="secondary">{infoInsights.length} Info</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.map((insight) => (
            <Alert key={insight.id} variant={getSeverityVariant(insight.severity)}>
              <div className="flex gap-3">
                {getSeverityIcon(insight.severity)}
                <div className="flex-1 space-y-2">
                  <AlertTitle className="flex items-center gap-2">
                    {insight.title}
                    {insight.titleAr && (
                      <span className="text-sm font-normal text-muted-foreground font-arabic" dir="rtl">
                        ({insight.titleAr})
                      </span>
                    )}
                  </AlertTitle>
                  <AlertDescription className="space-y-1">
                    {insight.details.map((detail, idx) => (
                      <p key={idx} className="text-sm">
                        {detail}
                      </p>
                    ))}
                    {insight.relatedNames && insight.relatedNames.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        <span className="text-xs text-muted-foreground">Affected:</span>
                        {insight.relatedNames.slice(0, 5).map((name, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {name}
                          </Badge>
                        ))}
                        {insight.relatedNames.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{insight.relatedNames.length - 5} more
                          </Badge>
                        )}
                      </div>
                    )}
                    {insight.suggestedActions && insight.suggestedActions.length > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-xs font-semibold mb-1">Suggested Actions:</p>
                        <ul className="list-disc list-inside text-xs space-y-0.5">
                          {insight.suggestedActions.map((action, idx) => (
                            <li key={idx}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {insight.evidenceRefs && insight.evidenceRefs.length > 0 && (
                      <details className="mt-2">
                        <summary className="text-xs cursor-pointer text-muted-foreground hover:text-foreground">
                          Evidence ({insight.evidenceRefs.length})
                        </summary>
                        <div className="mt-1 pl-4 text-xs text-muted-foreground font-mono">
                          {insight.evidenceRefs.map((ref, idx) => (
                            <div key={idx}>{ref}</div>
                          ))}
                        </div>
                      </details>
                    )}
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
