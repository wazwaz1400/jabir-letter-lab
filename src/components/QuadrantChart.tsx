import { getQuadrantName } from '@/lib/explanationEngine';

interface QuadrantChartProps {
  hotCold: number;
  wetDry: number;
  label: string;
}

export function QuadrantChart({ hotCold, wetDry, label }: QuadrantChartProps) {
  const MAX_VALUE = 10;
  const MIN_VALUE = -10;
  
  const normalizeValue = (value: number): number => {
    const clamped = Math.max(MIN_VALUE, Math.min(MAX_VALUE, value));
    return ((clamped - MIN_VALUE) / (MAX_VALUE - MIN_VALUE)) * 100;
  };
  
  const xPercent = normalizeValue(wetDry);
  const yPercent = 100 - normalizeValue(hotCold);
  
  const quadrant = getQuadrantName(hotCold, wetDry);
  
  const ariaLabel = `${label} is positioned at hot/cold: ${hotCold.toFixed(1)}, moist/dry: ${wetDry.toFixed(1)}, in the ${quadrant.en} quadrant`;
  
  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full aspect-square max-w-sm mx-auto" role="img" aria-label={ariaLabel}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="50" height="50" fill="oklch(0.95 0.02 30)" />
          <rect x="50" y="0" width="50" height="50" fill="oklch(0.95 0.02 50)" />
          <rect x="0" y="50" width="50" height="50" fill="oklch(0.92 0.03 220)" />
          <rect x="50" y="50" width="50" height="50" fill="oklch(0.93 0.02 80)" />
          
          <line x1="50" y1="0" x2="50" y2="100" stroke="oklch(0.6 0.02 60)" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="oklch(0.6 0.02 60)" strokeWidth="0.5" />
          
          <text x="25" y="25" textAnchor="middle" fontSize="4" fill="oklch(0.4 0.08 60)" fontWeight="600">
            HOT & MOIST
          </text>
          <text x="25" y="30" textAnchor="middle" fontSize="3.5" fill="oklch(0.45 0.06 60)" className="font-arabic">
            حار ورطب
          </text>
          <text x="25" y="35" textAnchor="middle" fontSize="3" fill="oklch(0.5 0.05 60)" fontStyle="italic">
            (Air)
          </text>
          
          <text x="75" y="25" textAnchor="middle" fontSize="4" fill="oklch(0.4 0.08 60)" fontWeight="600">
            HOT & DRY
          </text>
          <text x="75" y="30" textAnchor="middle" fontSize="3.5" fill="oklch(0.45 0.06 60)" className="font-arabic">
            حار ويابس
          </text>
          <text x="75" y="35" textAnchor="middle" fontSize="3" fill="oklch(0.5 0.05 60)" fontStyle="italic">
            (Fire)
          </text>
          
          <text x="25" y="68" textAnchor="middle" fontSize="4" fill="oklch(0.4 0.08 60)" fontWeight="600">
            COLD & MOIST
          </text>
          <text x="25" y="73" textAnchor="middle" fontSize="3.5" fill="oklch(0.45 0.06 60)" className="font-arabic">
            بارد ورطب
          </text>
          <text x="25" y="78" textAnchor="middle" fontSize="3" fill="oklch(0.5 0.05 60)" fontStyle="italic">
            (Water)
          </text>
          
          <text x="75" y="68" textAnchor="middle" fontSize="4" fill="oklch(0.4 0.08 60)" fontWeight="600">
            COLD & DRY
          </text>
          <text x="75" y="73" textAnchor="middle" fontSize="3.5" fill="oklch(0.45 0.06 60)" className="font-arabic">
            بارد ويابس
          </text>
          <text x="75" y="78" textAnchor="middle" fontSize="3" fill="oklch(0.5 0.05 60)" fontStyle="italic">
            (Earth)
          </text>
          
          <circle
            cx={xPercent}
            cy={yPercent}
            r="2.5"
            fill="oklch(0.65 0.15 75)"
            stroke="oklch(0.35 0.08 60)"
            strokeWidth="0.8"
            className="drop-shadow-md"
          />
          <circle
            cx={xPercent}
            cy={yPercent}
            r="1.5"
            fill="oklch(0.35 0.08 60)"
            opacity="0.6"
          />
        </svg>
        
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 -translate-x-full">
          <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
            <span className="font-semibold">Hot</span>
            <span className="font-arabic text-[10px]">حار</span>
          </div>
        </div>
        
        <div className="absolute -left-2 bottom-0 -translate-x-full">
          <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
            <span className="font-semibold">Cold</span>
            <span className="font-arabic text-[10px]">بارد</span>
          </div>
        </div>
        
        <div className="absolute -bottom-2 left-0 translate-y-full">
          <div className="flex flex-col items-start gap-1 text-xs text-muted-foreground">
            <span className="font-semibold">Dry</span>
            <span className="font-arabic text-[10px]">يابس</span>
          </div>
        </div>
        
        <div className="absolute -bottom-2 right-0 translate-y-full">
          <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
            <span className="font-semibold">Moist</span>
            <span className="font-arabic text-[10px]">رطب</span>
          </div>
        </div>
      </div>
      
      <div className="text-center text-sm">
        <p className="font-medium text-foreground">{quadrant.en}</p>
        <p className="text-muted-foreground font-arabic" dir="rtl">{quadrant.ar}</p>
      </div>
    </div>
  );
}
