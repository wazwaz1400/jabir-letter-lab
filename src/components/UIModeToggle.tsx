import { useUIMode } from '@/hooks/useUIMode';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { GraduationCap, Microscope } from 'lucide-react';

export function UIModeToggle() {
  const { mode, toggleMode } = useUIMode();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleMode}
            className="gap-2"
            aria-label={`Switch to ${mode === 'learning' ? 'Research' : 'Learning'} mode`}
          >
            {mode === 'learning' ? (
              <>
                <GraduationCap className="h-4 w-4" />
                <span className="hidden sm:inline">Learning</span>
              </>
            ) : (
              <>
                <Microscope className="h-4 w-4" />
                <span className="hidden sm:inline">Research</span>
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <div className="text-xs space-y-1">
            <p className="font-semibold">
              {mode === 'learning' ? 'Learning Mode' : 'Research Mode'}
            </p>
            <p className="text-muted-foreground max-w-xs">
              {mode === 'learning'
                ? 'Simplified interface with helpful guidance. Click to switch to Research Mode for advanced features.'
                : 'Full-power interface with all advanced tools. Click to switch to Learning Mode for a simpler experience.'}
            </p>
            <p className="text-muted-foreground max-w-xs font-arabic" dir="rtl">
              {mode === 'learning'
                ? 'واجهة مبسطة مع إرشادات مفيدة. انقر للتبديل إلى وضع البحث للميزات المتقدمة.'
                : 'واجهة كاملة مع جميع الأدوات المتقدمة. انقر للتبديل إلى وضع التعلم للحصول على تجربة أبسط.'}
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
