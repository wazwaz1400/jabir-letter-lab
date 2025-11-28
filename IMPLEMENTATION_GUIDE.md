# Research Workstation Implementation Guide

## ✅ Completed Core Modules

### 1. Type Definitions (src/types/api.ts)
- ✅ `ResearchProtocol` & `ResearchProtocolStep`
- ✅ `ProtocolProgress`
- ✅ `ResearchSession` (enhanced with metadata)
- ✅ `DerivedMetrics`
- ✅ `WorkspaceBackup` & `ImportResult`
- ✅ `UserAction`
- ✅ `AnalysisRecord` (enhanced with `note` and `links`)

### 2. Library Modules Created

#### ✅ src/lib/derivedMetrics.ts
Functions:
- `calculateDerivedMetrics(result)` - Main entry point
- `calculateBalanceIndex(distance)` - Returns 0-1 balance score
- `calculatePolarityIndex(hotCold, wetDry)` - Returns diagonal tendency
- `calculateElementVector(distribution)` - Returns normalized element ratios
- `getBalanceIndexDescription(index)` - Bilingual interpretation
- `getPolarityIndexDescription(index)` - Bilingual interpretation

#### ✅ src/lib/researchProtocols.ts
- Defines 4 built-in protocols
- `getProtocolById(id)` - Retrieve single protocol
- `getAllProtocols()` - Get all available protocols

#### ✅ src/lib/storageBackup.ts
Functions:
- `exportFullState()` → JSON string
- `importFullState(jsonString)` → ImportResult
- `downloadBackup()` - Triggers browser download

### 3. Hooks Created

#### ✅ src/hooks/useProtocolRunner.ts
State management for protocol execution:
- `startProtocol(id)` - Begin new protocol
- `nextStep()` / `previousStep()` - Navigate steps
- `markStepComplete(stepId)` - Track completion
- `exitProtocol()` - End protocol session
- `goToStep(index)` - Jump to specific step

#### ✅ src/hooks/useUserActions.ts
Action logging:
- `addAction(type, description, metadata)` - Log user action
- `clearActions()` - Reset log
- `getRecentActions(count)` - Get last N actions

### 4. UI Components Created

#### ✅ src/components/ElementBars.tsx
Visual element composition display:
- Four horizontal bars (Fire, Water, Air, Earth)
- Percentage labels
- Color-coded
- ARIA-accessible

#### ✅ src/components/ProtocolRunnerPanel.tsx
Main protocol execution UI:
- Collapsible bottom-right panel
- Protocol selection dialog
- Step navigation (prev/next/jump)
- Progress indicator
- Step completion tracking
- View navigation integration

---

## 🔧 Remaining Components to Build

### 1. DerivedMetricsPanel Component

**File:** `src/components/DerivedMetricsPanel.tsx`

**Purpose:** Display calculated derived metrics in ResultsPanel

**Props:**
```typescript
interface DerivedMetricsPanelProps {
  result: LetterBalanceResponse;
  className?: string;
}
```

**Implementation:**
```typescript
import { useState } from 'react';
import { calculateDerivedMetrics, getBalanceIndexDescription, getPolarityIndexDescription } from '@/lib/derivedMetrics';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ElementBars } from './ElementBars';

export function DerivedMetricsPanel({ result, className }: DerivedMetricsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const metrics = calculateDerivedMetrics(result);
  const balanceDesc = getBalanceIndexDescription(metrics.balanceIndex);
  const polarityDesc = getPolarityIndexDescription(metrics.polarityIndex);

  return (
    <Card className={className}>
      <Button
        variant="ghost"
        className="w-full flex justify-between"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <span className="font-semibold">Derived Metrics</span>
        {isExpanded ? <ChevronUp /> : <ChevronDown />}
      </Button>
      
      {isExpanded && (
        <div className="p-4 space-y-4">
          <div>
            <h4 className="text-sm font-medium">Balance Index</h4>
            <p className="text-2xl font-bold">{metrics.balanceIndex.toFixed(3)}</p>
            <p className="text-sm text-muted-foreground">{balanceDesc.en}</p>
            <p className="text-xs text-muted-foreground font-arabic" dir="rtl">{balanceDesc.ar}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium">Polarity Index</h4>
            <p className="text-2xl font-bold">{metrics.polarityIndex.toFixed(1)}</p>
            <p className="text-sm text-muted-foreground">{polarityDesc.en}</p>
            <p className="text-xs text-muted-foreground font-arabic" dir="rtl">{polarityDesc.ar}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Element Composition</h4>
            <ElementBars
              fire={metrics.elementVector.Fire}
              water={metrics.elementVector.Water}
              air={metrics.elementVector.Air}
              earth={metrics.elementVector.Earth}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
```

**Integration:** Add to `ResultsPanel.tsx` after quadrant chart

---

### 2. BackupRestoreDialog Component

**File:** `src/components/BackupRestoreDialog.tsx`

**Purpose:** UI for exporting and importing workspace backups

**Implementation:**
```typescript
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { downloadBackup, importFullState } from '@/lib/storageBackup';
import { Database, Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';

export function BackupRestoreDialog() {
  const [importResult, setImportResult] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    downloadBackup();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const result = importFullState(content);
        setImportResult(result);
        
        if (result.success) {
          setTimeout(() => window.location.reload(), 2000);
        }
      } catch (error) {
        setImportResult({
          success: false,
          errors: ['Failed to read backup file']
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Database className="h-4 w-4 mr-2" />
          Backup/Restore
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Workspace Backup & Restore</DialogTitle>
          <DialogDescription>
            Export your research data or import a previous backup
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Button onClick={handleExport} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Export Workspace Backup
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Download all sessions, analyses, tags, and preferences as JSON
            </p>
          </div>

          <div className="border-t pt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Workspace Backup
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Select a .json backup file to restore
            </p>
          </div>

          {importResult && (
            <Alert variant={importResult.success ? 'default' : 'destructive'}>
              {importResult.success ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <AlertDescription>
                {importResult.success ? (
                  <div>
                    <p className="font-semibold">Import successful!</p>
                    <ul className="text-sm mt-1">
                      <li>{importResult.sessionsImported} sessions</li>
                      <li>{importResult.recordsImported} analyses</li>
                      <li>{importResult.tagsImported} tags</li>
                    </ul>
                    <p className="text-xs mt-2">Page will reload...</p>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold">Import failed</p>
                    <ul className="text-sm mt-1">
                      {importResult.errors.map((err: string, i: number) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**Integration:** Add to History & Notes tab header

---

### 3. AnnotationsEditor Component

**File:** `src/components/AnnotationsEditor.tsx`

**Purpose:** Edit notes and links for analysis records

**Props:**
```typescript
interface AnnotationsEditorProps {
  record: AnalysisRecord;
  onUpdate: (updates: { note?: string; links?: string[] }) => void;
}
```

**Implementation:** Simple textarea for note + list of URLs with add/remove buttons

**Integration:** Add to ResultsPanel bottom section

---

### 4. KeyboardShortcutsDialog Component

**File:** `src/components/KeyboardShortcutsDialog.tsx`

**Purpose:** Display all available keyboard shortcuts

**Trigger:** Press `?` key or click help icon

**Implementation:** Dialog with table of shortcuts and descriptions (reuse content from existing keyboard shortcuts help in App.tsx)

---

## 🔌 Integration Points

### 1. App.tsx Modifications

Add to header:
```typescript
import { ProtocolRunnerPanel } from '@/components/ProtocolRunnerPanel';
import { BackupRestoreDialog } from '@/components/BackupRestoreDialog';
import { useUserActions } from '@/hooks/useUserActions';

function AppContent() {
  const { addAction } = useUserActions();
  const [activeTab, setActiveTab] = useState<TabId>('single');

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    addAction('navigation', `Switched to ${tab} tab`);
  };

  const handleAnalysisComplete = (result: LetterBalanceResponse) => {
    // existing logic...
    addAction('analysis', `Analyzed: ${result.substance_name}`);
  };

  // ... rest of component

  return (
    <div className="min-h-screen bg-background">
      {/* existing content */}
      
      <ProtocolRunnerPanel onNavigateToView={handleTabChange} />
    </div>
  );
}
```

### 2. ResultsPanel.tsx Enhancement

Add derived metrics panel:
```typescript
import { DerivedMetricsPanel } from '@/components/DerivedMetricsPanel';
import { ElementBars } from '@/components/ElementBars';

// In render:
<div className="space-y-4">
  {/* existing quadrant, etc. */}
  
  <DerivedMetricsPanel result={result} />
  
  {/* annotations editor if implemented */}
</div>
```

### 3. History & Notes Panel

Add:
- Backup/Restore button in toolbar
- Actions log tab
- Session metadata fields when creating/editing sessions

### 4. CipherWorkspace Enhancement

Add "Load from History" feature:
```typescript
const handleLoadFromHistory = (tag: string) => {
  const filtered = records.filter(r => r.tags?.includes(tag));
  const names = filtered.map(r => r.name).join('\n');
  setInputText(names);
};
```

---

##  📝 Testing TODO

### Unit Tests Needed

1. **src/lib/derivedMetrics.test.ts**
```typescript
describe('calculateBalanceIndex', () => {
  it('returns 1 for perfect balance (distance=0)', () => {
    expect(calculateBalanceIndex(0)).toBe(1);
  });

  it('returns 0.5 for distance=1', () => {
    expect(calculateBalanceIndex(1)).toBe(0.5);
  });

  it('approaches 0 for large distances', () => {
    expect(calculateBalanceIndex(100)).toBeLessThan(0.01);
  });
});

describe('calculatePolarityIndex', () => {
  it('returns positive for hot-dry tendency', () => {
    expect(calculatePolarityIndex(3, -1)).toBeGreaterThan(0);
  });

  it('returns negative for cold-moist tendency', () => {
    expect(calculatePolarityIndex(-2, 2)).toBeLessThan(0);
  });
});

describe('calculateElementVector', () => {
  it('normalizes to sum=1', () => {
    const vec = calculateElementVector({ Fire: 10, Water: 10, Air: 10, Earth: 10 });
    const sum = vec.Fire + vec.Water + vec.Air + vec.Earth;
    expect(sum).toBeCloseTo(1.0);
  });

  it('handles zero total', () => {
    const vec = calculateElementVector({});
    expect(vec.Fire).toBe(0);
  });
});
```

2. **src/lib/storageBackup.test.ts**
```typescript
describe('exportFullState and importFullState', () => {
  it('exports and imports without data loss', () => {
    const exported = exportFullState();
    const result = importFullState(exported);
    expect(result.success).toBe(true);
  });

  it('rejects invalid JSON', () => {
    const result = importFullState('invalid json');
    expect(result.success).toBe(false);
    expect(result.errors).toContain(expect.stringMatching(/parse/i));
  });
});
```

3. **src/hooks/useProtocolRunner.test.ts**
```typescript
describe('useProtocolRunner', () => {
  it('starts protocol and sets current step to 0', () => {
    // ... test implementation
  });

  it('navigates to next step', () => {
    // ... test implementation
  });

  it('persists state to localStorage', () => {
    // ... test implementation
  });
});
```

---

## 🎨 Dark Mode Checklist

Ensure all new components respect theme:
- [ ] ProtocolRunnerPanel
- [ ] DerivedMetricsPanel
- [ ] ElementBars
- [ ] BackupRestoreDialog
- [ ] AnnotationsEditor
- [ ] KeyboardShortcutsDialog

Use Tailwind classes like `bg-card`, `text-foreground`, `border-border`, etc.

---

## 📚 Documentation TODO

### User-Facing

1. Update PRD.md with research workstation features
2. Add "Research Protocols" section to help dialog
3. Add tooltips to all new UI elements
4. Create video/GIF demos for onboarding tour

### Developer-Facing

1. Add JSDoc comments to all new functions
2. Document formula derivations in derivedMetrics.ts
3. Add examples to storageBackup.ts
4. Create CONTRIBUTING.md with testing guidelines

---

## 🚀 Deployment Checklist

Before deploying:
- [ ] All TypeScript errors resolved
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Dark mode tested
- [ ] Accessibility audit (ARIA labels, keyboard navigation)
- [ ] Mobile responsive check
- [ ] Browser compatibility (Chrome, Firefox, Safari)
- [ ] Performance audit (no slow operations)
- [ ] localStorage limits tested (quotas)
- [ ] Error boundaries in place
- [ ] Loading states for async operations
- [ ] Toast notifications for user feedback

---

## 📊 Performance Considerations

### localStorage Size Management

Monitor total storage usage:
```typescript
function getStorageSize(): number {
  let total = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }
  return total;
}
```

Implement rotation for action log (keep only last 50).

### Batch Analysis Throttling

Current implementation in CipherWorkspace should limit concurrent requests to 3-5.

### Large Export Handling

For very large workspaces, consider:
- Streaming JSON generation
- Compression (optional)
- Chunked downloads

---

## 🎯 Next Steps Priority

1. **High Priority**
   - Complete DerivedMetricsPanel
   - Integrate ProtocolRunnerPanel into App
   - Add BackupRestoreDialog to History tab

2. **Medium Priority**
   - AnnotationsEditor component
   - KeyboardShortcutsDialog
   - Session metadata UI

3. **Low Priority**
   - Advanced clustering with element vectors
   - Statistical tests
   - Export format enhancements

---

## 📞 Support & Questions

For implementation questions:
- Review RESEARCH_WORKSTATION_UPGRADE.md for feature specs
- Check existing hooks (useLabNotebook, useAnalysisHistory) for patterns
- Refer to shadcn component docs for UI patterns
- Test with demo data before live API

## Summary

Core infrastructure is complete. Remaining work is primarily UI integration and testing. Follow this guide to complete implementation systematically.
