import type { AnalysisRecord } from '@/types/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateDerivedMetrics } from '@/lib/derivedMetrics';

interface GlobalStatsPanelProps {
  records: AnalysisRecord[];
}

interface ElementStats {
  name: string;
  count: number;
  percentage: number;
}

interface DistanceHistogram {
  label: string;
  count: number;
  percentage: number;
}

export function GlobalStatsPanel({ records }: GlobalStatsPanelProps) {
  if (records.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Global Statistics</CardTitle>
          <CardDescription>No analyses recorded yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Start analyzing substances to see aggregate statistics across all your work.
          </p>
          <p className="text-sm text-muted-foreground text-center font-arabic" dir="rtl">
            ابدأ تحليل المواد لرؤية الإحصائيات الإجمالية عبر جميع أعمالك
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalAnalyses = records.length;
  
  const elementCounts: Record<string, number> = {};
  let totalHotCold = 0;
  let totalWetDry = 0;
  const distanceBuckets = { near: 0, medium: 0, far: 0 };

  records.forEach(record => {
    const element = record.result.dominant_element;
    elementCounts[element] = (elementCounts[element] || 0) + 1;
    
    totalHotCold += record.result.nature.hot_cold.value;
    totalWetDry += record.result.nature.wet_dry.value;
    
    const distance = record.result.balance_assessment.distance_from_ideal;
    if (distance < 2) {
      distanceBuckets.near++;
    } else if (distance < 5) {
      distanceBuckets.medium++;
    } else {
      distanceBuckets.far++;
    }
  });

  const averageHotCold = totalHotCold / totalAnalyses;
  const averageWetDry = totalWetDry / totalAnalyses;

  const elementStats: ElementStats[] = Object.entries(elementCounts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: (count / totalAnalyses) * 100
    }))
    .sort((a, b) => b.count - a.count);

  const distanceHistogram: DistanceHistogram[] = [
    { label: 'Highly Balanced (< 2)', count: distanceBuckets.near, percentage: (distanceBuckets.near / totalAnalyses) * 100 },
    { label: 'Moderately Balanced (2-5)', count: distanceBuckets.medium, percentage: (distanceBuckets.medium / totalAnalyses) * 100 },
    { label: 'Imbalanced (> 5)', count: distanceBuckets.far, percentage: (distanceBuckets.far / totalAnalyses) * 100 }
  ];

  const maxElementCount = Math.max(...elementStats.map(e => e.count));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Global Statistics</CardTitle>
          <CardDescription>
            Aggregate view across {totalAnalyses} {totalAnalyses === 1 ? 'analysis' : 'analyses'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold mb-3">Average Nature Values</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Hot/Cold:</span>
                    <span className="font-mono font-medium">
                      {averageHotCold.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {averageHotCold > 0 ? 'Tends toward hot' : averageHotCold < 0 ? 'Tends toward cold' : 'Neutral'}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Moist/Dry:</span>
                    <span className="font-mono font-medium">
                      {averageWetDry.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {averageWetDry > 0 ? 'Tends toward moist' : averageWetDry < 0 ? 'Tends toward dry' : 'Neutral'}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Balance Distribution</h3>
              <div className="space-y-2">
                {distanceHistogram.map((bucket, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-xs mb-1">
                      <span>{bucket.label}</span>
                      <span className="font-mono">
                        {bucket.count} ({bucket.percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${bucket.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Element Distribution</h3>
            <div className="space-y-2">
              {elementStats.map((stat, index) => (
                <div key={index}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{stat.name}</span>
                    <span className="font-mono">
                      {stat.count} ({stat.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${getElementColor(stat.name)}`}
                      style={{ width: `${(stat.count / maxElementCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getElementColor(element: string): string {
  switch (element) {
    case 'Fire':
      return 'bg-red-500';
    case 'Water':
      return 'bg-blue-500';
    case 'Air':
      return 'bg-yellow-500';
    case 'Earth':
      return 'bg-green-500';
    default:
      return 'bg-gray-500';
  }
}
