import { useState } from 'react';
import type { Lesson, LessonStep } from '@/lib/lessonEngine';
import { getAvailableLessons, getLessonById, getLessonCompletionPercentage, getNextIncompleteStep } from '@/lib/lessonEngine';
import { useLessonProgress } from '@/hooks/useLessonProgress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GraduationCap, BookOpen, CheckCircle2, Circle, ChevronLeft } from 'lucide-react';

function DifficultyBadge({ difficulty }: { difficulty: Lesson['difficulty'] }) {
  const colors = {
    beginner: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    advanced: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };

  return <Badge className={colors[difficulty]}>{difficulty}</Badge>;
}

function LessonCard({ lesson, onSelect }: { lesson: Lesson; onSelect: () => void }) {
  const { progress } = useLessonProgress(lesson.id);
  const completionPercentage = getLessonCompletionPercentage(lesson, progress);

  return (
    <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={onSelect}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{lesson.title}</CardTitle>
          <DifficultyBadge difficulty={lesson.difficulty} />
        </div>
        <CardDescription>{lesson.estimatedMinutes} min</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} />
        </div>
      </CardContent>
    </Card>
  );
}

function LessonViewer({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const { progress, markStepCompleted } = useLessonProgress(lesson.id);
  const [currentStepIndex, setCurrentStepIndex] = useState(() => {
    const nextStep = getNextIncompleteStep(lesson, progress);
    if (nextStep) {
      return lesson.steps.findIndex(s => s.id === nextStep.id);
    }
    return 0;
  });

  const currentStep = lesson.steps[currentStepIndex];
  const isStepCompleted = progress.completedStepIds.includes(currentStep.id);

  const handleMarkComplete = () => {
    markStepCompleted(currentStep.id);
    if (currentStepIndex < lesson.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentStepIndex < lesson.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl font-semibold">{lesson.title}</h2>
          <p className="text-sm text-muted-foreground">
            Step {currentStepIndex + 1} of {lesson.steps.length}
          </p>
        </div>
        <DifficultyBadge difficulty={lesson.difficulty} />
      </div>

      <Progress value={((currentStepIndex + 1) / lesson.steps.length) * 100} />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            {isStepCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground" />
            )}
            <CardTitle>{currentStep.title}</CardTitle>
          </div>
          <CardDescription>
            <Badge variant="outline" className="mt-2">{currentStep.kind.replace(/_/g, ' ')}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p className="whitespace-pre-wrap">{currentStep.description}</p>
            </div>
          </ScrollArea>

          {currentStep.payload && (
            <div className="mt-4 p-3 bg-muted rounded-md">
              <p className="text-sm font-medium mb-2">Step Parameters:</p>
              <pre className="text-xs overflow-auto">{JSON.stringify(currentStep.payload, null, 2)}</pre>
            </div>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t">
            <Button variant="outline" onClick={handlePrevious} disabled={currentStepIndex === 0}>
              Previous
            </Button>

            <div className="flex gap-2">
              {!isStepCompleted && (
                <Button onClick={handleMarkComplete}>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Mark Complete
                </Button>
              )}
              <Button variant="outline" onClick={handleNext} disabled={currentStepIndex === lesson.steps.length - 1}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {lesson.steps.map((step, idx) => (
          <button
            key={step.id}
            onClick={() => setCurrentStepIndex(idx)}
            className={`text-left p-2 rounded border transition-colors ${
              idx === currentStepIndex
                ? 'border-primary bg-accent'
                : 'border-border hover:bg-accent/50'
            }`}
          >
            <div className="flex items-center gap-2">
              {progress.completedStepIds.includes(step.id) ? (
                <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              )}
              <span className="text-xs font-medium truncate">{step.title}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function LearningDashboardPanel() {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const lessons = getAvailableLessons();

  const selectedLesson = selectedLessonId ? getLessonById(selectedLessonId) : null;

  if (selectedLesson) {
    return <LessonViewer lesson={selectedLesson} onBack={() => setSelectedLessonId(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <GraduationCap className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Guided Learning & Protocols</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Lessons</CardTitle>
          <CardDescription>
            Step-by-step guided lessons to master letter balance analysis and research methods
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lessons.map(lesson => (
              <LessonCard key={lesson.id} lesson={lesson} onSelect={() => setSelectedLessonId(lesson.id)} />
            ))}
          </div>

          {lessons.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No lessons available yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
