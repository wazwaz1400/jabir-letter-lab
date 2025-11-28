import { Badge } from '@/components/ui/badge';
import { Server, FlaskConical } from 'lucide-react';

interface StatusBadgeProps {
  isDemo: boolean;
  systemName?: string;
  lastAnalysis?: string;
}

export function StatusBadge({ isDemo, systemName, lastAnalysis }: StatusBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Badge variant={isDemo ? 'secondary' : 'default'} className="gap-1.5">
        {isDemo ? (
          <>
            <FlaskConical className="h-3 w-3" />
            <span lang="en">Demo Mode</span>
          </>
        ) : (
          <>
            <Server className="h-3 w-3" />
            <span lang="en">Live API</span>
          </>
        )}
      </Badge>
      
      {systemName && (
        <Badge variant="outline" className="gap-1.5">
          <span className="text-xs text-muted-foreground" lang="en">System:</span>
          <span lang="en">{systemName}</span>
        </Badge>
      )}
      
      {lastAnalysis && (
        <Badge variant="outline" className="gap-1.5 font-arabic" dir="rtl">
          <span className="text-xs text-muted-foreground" lang="en">Last:</span>
          <span lang="ar">{lastAnalysis}</span>
        </Badge>
      )}
    </div>
  );
}
