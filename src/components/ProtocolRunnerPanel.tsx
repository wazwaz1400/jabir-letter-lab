import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useProtocolRunner } from '@/hooks/useProtocolRunner';
import { getAllProtocols, getProtocolById } from '@/lib/researchProtocols';
import { ChevronLeft, ChevronRight, CheckCircle2, X, Play, List } from 'lucide-react';
import { cn } from '@/lib/utils';

type TabId = 'single' | 'cipher' | 'compare' | 'history';

interface ProtocolRunnerPanelProps {
  onNavigateToView: (view: TabId) => void;
}

export function ProtocolRunnerPanel({ onNavigateToView }: ProtocolRunnerPanelProps) {
  const {
    activeProtocol,
    startProtocol,
    nextStep,
    previousStep,
    markStepComplete,
    exitProtocol,
    goToStep
  } = useProtocolRunner();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectDialogOpen, setSelectDialogOpen] = useState(false);

  const protocol = activeProtocol ? getProtocolById(activeProtocol.protocolId) : null;
  const currentStep = protocol && activeProtocol 
    ? protocol.steps[activeProtocol.currentStepIndex]
    : null;

  if (!activeProtocol || !protocol) {
    return (
      <Dialog open={selectDialogOpen} onOpenChange={setSelectDialogOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className="fixed bottom-4 right-4 z-40 shadow-lg"
          >
            <List className="h-4 w-4 mr-2" />
            Start Protocol
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Research Protocols</DialogTitle>
            <DialogDescription>
              Select a protocol to guide your research workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {getAllProtocols().map((p) => (
              <Card
                key={p.id}
                className="p-4 hover:bg-accent cursor-pointer transition-colors"
                onClick={() => {
                  startProtocol(p.id);
                  setSelectDialogOpen(false);
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{p.nameEn}</h3>
                      <p className="text-sm text-muted-foreground font-arabic" dir="rtl">
                        {p.nameAr}
                      </p>
                    </div>
                    <Badge variant="secondary">{p.steps.length} steps</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{p.descriptionEn}</p>
                </div>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isCollapsed) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <Button
          variant="default"
          size="sm"
          onClick={() => setIsCollapsed(false)}
          className="shadow-lg"
        >
          <Play className="h-4 w-4 mr-2" />
          Resume Protocol
        </Button>
      </div>
    );
  }

  const progress = ((activeProtocol.currentStepIndex + 1) / protocol.steps.length) * 100;
  const isStepComplete = currentStep && activeProtocol.completedSteps.includes(currentStep.id);

  return (
    <Card className="fixed bottom-4 right-4 w-96 z-40 shadow-2xl">
      <div className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm">{protocol.nameEn}</h3>
              <Badge variant="outline" className="text-xs">
                Step {activeProtocol.currentStepIndex + 1}/{protocol.steps.length}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground font-arabic" dir="rtl">
              {protocol.nameAr}
            </p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setIsCollapsed(true)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={exitProtocol}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {currentStep && (
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-sm">{currentStep.titleEn}</h4>
                {isStepComplete && (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                )}
              </div>
              <p className="text-xs text-muted-foreground font-arabic" dir="rtl">
                {currentStep.titleAr}
              </p>
            </div>

            <p className="text-sm text-muted-foreground">
              {currentStep.descriptionEn}
            </p>
            <p className="text-xs text-muted-foreground font-arabic" dir="rtl">
              {currentStep.descriptionAr}
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateToView(currentStep.view)}
                className="flex-1"
              >
                Go to {currentStep.view}
              </Button>
              <Button
                variant={isStepComplete ? 'secondary' : 'default'}
                size="sm"
                onClick={() => markStepComplete(currentStep.id)}
              >
                {isStepComplete ? 'Done ✓' : 'Mark Done'}
              </Button>
            </div>

            <div className="flex justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={previousStep}
                disabled={activeProtocol.currentStepIndex === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={nextStep}
                disabled={activeProtocol.currentStepIndex === protocol.steps.length - 1}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-1 pt-2 border-t">
              {protocol.steps.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={() => goToStep(idx)}
                  className={cn(
                    'h-2 flex-1 rounded-full transition-colors',
                    activeProtocol.completedSteps.includes(step.id)
                      ? 'bg-green-600'
                      : idx === activeProtocol.currentStepIndex
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                  title={step.titleEn}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
