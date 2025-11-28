import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import type { ExplanationFragment } from '@/lib/explanationEngine';

interface ExplanationDetailPopoverProps {
  fragment: ExplanationFragment;
}

export function ExplanationDetailPopover({ fragment }: ExplanationDetailPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 ml-1"
          aria-label={`Why ${fragment.label}?`}
        >
          <Info className="h-4 w-4 text-muted-foreground hover:text-accent" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 max-w-[90vw]" side="top">
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-sm mb-1" lang="en">{fragment.label}</h4>
            <p className="text-xs text-muted-foreground font-mono">{fragment.value}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-foreground" lang="en">{fragment.detailEn}</p>
            <p className="text-sm text-foreground font-arabic" dir="rtl" lang="ar">{fragment.detailAr}</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
