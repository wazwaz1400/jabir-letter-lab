import { cn } from '@/lib/utils';

interface ElementBarsProps {
  fire: number;
  water: number;
  air: number;
  earth: number;
  className?: string;
}

const elementColors = {
  Fire: 'bg-red-500',
  Water: 'bg-blue-500',
  Air: 'bg-yellow-500',
  Earth: 'bg-green-600'
};

export function ElementBars({ fire, water, air, earth, className }: ElementBarsProps) {
  const total = fire + water + air + earth;
  
  const firePercent = total > 0 ? (fire / total) * 100 : 0;
  const waterPercent = total > 0 ? (water / total) * 100 : 0;
  const airPercent = total > 0 ? (air / total) * 100 : 0;
  const earthPercent = total > 0 ? (earth / total) * 100 : 0;

  const ariaLabel = `Element distribution: Fire ${firePercent.toFixed(0)}%, Water ${waterPercent.toFixed(0)}%, Air ${airPercent.toFixed(0)}%, Earth ${earthPercent.toFixed(0)}%`;

  return (
    <div className={cn('space-y-2', className)} aria-label={ariaLabel}>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium w-12">Fire</span>
        <div className="flex-1 h-3 bg-muted rounded overflow-hidden">
          <div
            className={cn(elementColors.Fire, 'h-full transition-all')}
            style={{ width: `${firePercent}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground w-10 text-right">
          {firePercent.toFixed(0)}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium w-12">Water</span>
        <div className="flex-1 h-3 bg-muted rounded overflow-hidden">
          <div
            className={cn(elementColors.Water, 'h-full transition-all')}
            style={{ width: `${waterPercent}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground w-10 text-right">
          {waterPercent.toFixed(0)}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium w-12">Air</span>
        <div className="flex-1 h-3 bg-muted rounded overflow-hidden">
          <div
            className={cn(elementColors.Air, 'h-full transition-all')}
            style={{ width: `${airPercent}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground w-10 text-right">
          {airPercent.toFixed(0)}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium w-12">Earth</span>
        <div className="flex-1 h-3 bg-muted rounded overflow-hidden">
          <div
            className={cn(elementColors.Earth, 'h-full transition-all')}
            style={{ width: `${earthPercent}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground w-10 text-right">
          {earthPercent.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
