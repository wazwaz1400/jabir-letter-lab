import type { InsightCard } from '@/lib/insightEngine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, Activity, AlertTriangle } from 'lucide-react';

interface InsightCardsPanelProps {
  insights: InsightCard[];
  onNameClick?: (name: string) => void;
}

export function InsightCardsPanel({ insights, onNameClick }: InsightCardsPanelProps) {
  if (insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Insights
          </CardTitle>
          <CardDescription>No notable patterns detected yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Analyze more substances to discover interesting patterns automatically
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Insights</h3>
        <Badge variant="secondary">{insights.length}</Badge>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight) => (
          <Card key={insight.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                {getInsightIcon(insight.type)}
                <div>
                  <div>{insight.titleEn}</div>
                  <div className="text-sm font-arabic font-normal text-muted-foreground" dir="rtl">
                    {insight.titleAr}
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{insight.descriptionEn}</p>
              <p className="text-sm text-muted-foreground font-arabic" dir="rtl">
                {insight.descriptionAr}
              </p>
              
              {insight.involvedNames.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-2">
                  {insight.involvedNames.slice(0, 6).map((name, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className={`font-arabic text-xs ${onNameClick ? 'cursor-pointer hover:bg-accent' : ''}`}
                      onClick={() => onNameClick?.(name)}
                    >
                      {name}
                    </Badge>
                  ))}
                  {insight.involvedNames.length > 6 && (
                    <Badge variant="outline" className="text-xs">
                      +{insight.involvedNames.length - 6} more
                    </Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function getInsightIcon(type: string) {
  switch (type) {
    case 'extreme':
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    case 'cluster':
      return <TrendingUp className="h-4 w-4 text-blue-500" />;
    case 'balance':
      return <Activity className="h-4 w-4 text-green-500" />;
    case 'anomaly':
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    default:
      return <Lightbulb className="h-4 w-4 text-yellow-500" />;
  }
}
