import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ONBOARDING_STEPS, markOnboardingSeen, type OnboardingStep } from '@/lib/onboarding';

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OnboardingTour({ isOpen, onClose }: OnboardingTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const cardRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const currentStep: OnboardingStep = ONBOARDING_STEPS[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === ONBOARDING_STEPS.length - 1;

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      setTimeout(() => {
        cardRef.current?.focus();
      }, 100);
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const handleClose = () => {
    markOnboardingSeen();
    onClose();
  };

  const handleNext = () => {
    if (isLastStep) {
      handleClose();
    } else {
      setCurrentStepIndex(prev => Math.min(prev + 1, ONBOARDING_STEPS.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStepIndex(prev => Math.max(prev - 1, 0));
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in"
        onClick={handleClose}
        aria-hidden="true"
      />
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <Card
          ref={cardRef}
          className="w-full max-w-lg pointer-events-auto shadow-2xl animate-in zoom-in-95 fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-title"
          aria-describedby="tour-description"
          tabIndex={-1}
        >
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle id="tour-title" className={language === 'ar' ? 'font-arabic text-right' : ''}>
                  {language === 'en' ? currentStep.titleEn : currentStep.titleAr}
                </CardTitle>
                <CardDescription className="mt-2">
                  Step {currentStepIndex + 1} of {ONBOARDING_STEPS.length}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                aria-label="Close tour"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <p 
              id="tour-description"
              className={`text-sm ${language === 'ar' ? 'font-arabic text-right' : ''}`}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
            >
              {language === 'en' ? currentStep.bodyEn : currentStep.bodyAr}
            </p>
          </CardContent>

          <CardFooter className="flex justify-between items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
            >
              {language === 'en' ? 'العربية' : 'English'}
            </Button>

            <div className="flex gap-2">
              {!isFirstStep && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
              )}
              
              <Button onClick={handleNext}>
                {isLastStep ? 'Get Started' : 'Next'}
                {!isLastStep && <ChevronRight className="h-4 w-4 ml-1" />}
              </Button>
            </div>
          </CardFooter>

          <div className="px-6 pb-4 flex gap-1 justify-center">
            {ONBOARDING_STEPS.map((_, index) => (
              <div
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentStepIndex
                    ? 'w-8 bg-primary'
                    : 'w-1.5 bg-muted'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
