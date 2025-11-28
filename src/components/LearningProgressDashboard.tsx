import type { LearningObjective, AnalysisRecord, LetterSystem } from '@/types/api';
import { useLearningObjectives } from '@/hooks/useLearningObjectives';
import { getNextObjectives, getCategoryProgress, getRecentAchievements } from '@/lib/learningProgress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trophy, Target, TrendingUp, CheckCircle2, Circle } from 'lucide-react';

interface LearningProgressDashboardProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
}

const CATEGORY_LABELS = {
  basics: 'Basics',
  elements: 'Elements',
  qualities: 'Qualities',
  systems: 'Systems',
  analysis: 'Analysis',
  advanced: 'Advanced'
};

export function LearningProgressDashboard({ records, letterSystems }: LearningProgressDashboardProps) {
  const { objectives, progressMap } = useLearningObjectives(records, letterSystems);
  
  const nextObjectives = getNextObjectives(objectives, progressMap, 5);
  const recentAchievements = getRecentAchievements(progressMap, objectives, 5);

  const categoryProgress = {
    basics: getCategoryProgress('basics', objectives, progressMap),
    elements: getCategoryProgress('elements', objectives, progressMap),
    systems: getCategoryProgress('systems', objectives, progressMap),
    analysis: getCategoryProgress('analysis', objectives, progressMap),
    advanced: getCategoryProgress('advanced', objectives, progressMap)
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Next Objectives
          </CardTitle>
          <CardDescription>Continue your learning journey</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px]">
            {nextObjectives.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-3 opacity-50 text-yellow-500" />
                <p className="font-medium">All objectives completed!</p>
                <p className="text-sm mt-1">You've mastered the basics</p>
              </div>
            ) : (
              <div className="space-y-3">
                {nextObjectives.map((objective) => {
                  const progress = progressMap.get(objective.id);
                  return (
                    <Card key={objective.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-muted mt-1">
                            {progress?.completed ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="font-medium text-sm">{objective.titleEn}</h4>
                              <Badge variant="outline" className="text-xs shrink-0">
                                {CATEGORY_LABELS[objective.category]}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground font-arabic" dir="rtl">
                              {objective.titleAr}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {objective.descriptionEn}
                            </p>
                            {progress && (
                              <div className="mt-2">
                                <Progress value={progress.progress} className="h-1" />
                                <p className="text-xs text-muted-foreground mt-1">
                                  {Math.round(progress.progress)}% complete
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Category Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(categoryProgress).map(([category, stats]) => (
                <div key={category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">
                      {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {stats.completed} / {stats.total}
                    </span>
                  </div>
                  <Progress value={stats.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              {recentAchievements.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No achievements yet</p>
                  <p className="text-xs mt-1">Keep analyzing to unlock achievements</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentAchievements.map(({ objective, completedAt }) => (
                    <div
                      key={objective.id}
                      className="flex items-start gap-2 p-2 rounded-lg bg-muted/50"
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{objective.titleEn}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
