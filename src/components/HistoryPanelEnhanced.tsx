import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Download, 
  Trash2, 
  FileText, 
  Flame, 
  Wind, 
  Droplet, 
  Mountain,
  Filter,
  TrendingUp,
  BookOpen
} from 'lucide-react';
import type { AnalysisRecord, LetterSystem } from '@/types/api';
import { ResultsPanel } from '@/components/ResultsPanel';
import { LabNotebookPanel } from '@/components/LabNotebookPanel';
import { exportHistoryAsJSON, exportHistoryAsCSV, copyToClipboard } from '@/lib/exportUtils';
import { UI_TEXT, getElementName } from '@/lib/i18nText';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HistoryPanelProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdateTags: (id: string, tags: string[]) => void;
  onClearHistory: () => void;
  onExportSuccess: (message: string) => void;
  onExportError: (message: string) => void;
}

const ELEMENT_ICONS: Record<string, React.ReactNode> = {
  Fire: <Flame className="h-4 w-4" />,
  Air: <Wind className="h-4 w-4" />,
  Water: <Droplet className="h-4 w-4" />,
  Earth: <Mountain className="h-4 w-4" />,
};

type FilterSystem = 'all' | string;
type FilterElement = 'all' | 'Fire' | 'Air' | 'Water' | 'Earth';
type FilterSource = 'all' | 'live' | 'demo';
type SortOption = 'newest' | 'oldest' | 'balanced' | 'unbalanced';

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function HistoryPanelEnhanced({ 
  records, 
  letterSystems,
  onUpdateNotes, 
  onUpdateTags, 
  onClearHistory,
  onExportSuccess,
  onExportError,
}: HistoryPanelProps) {
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [editingTags, setEditingTags] = useState('');
  
  const [filterSystem, setFilterSystem] = useState<FilterSystem>('all');
  const [filterElement, setFilterElement] = useState<FilterElement>('all');
  const [filterSource, setFilterSource] = useState<FilterSource>('all');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  const filteredAndSortedRecords = useMemo(() => {
    let filtered = records;

    if (filterSystem !== 'all') {
      filtered = filtered.filter(r => r.systemId === filterSystem);
    }

    if (filterElement !== 'all') {
      filtered = filtered.filter(r => r.result.dominant_element === filterElement);
    }

    if (filterSource !== 'all') {
      filtered = filtered.filter(r => r.source === filterSource);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'oldest':
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case 'balanced':
          return a.result.balance_assessment.distance_from_ideal - b.result.balance_assessment.distance_from_ideal;
        case 'unbalanced':
          return b.result.balance_assessment.distance_from_ideal - a.result.balance_assessment.distance_from_ideal;
        default:
          return 0;
      }
    });

    return sorted;
  }, [records, filterSystem, filterElement, filterSource, sortOption]);

  const statistics = useMemo(() => {
    const totalCount = filteredAndSortedRecords.length;
    
    const averageDistance = totalCount > 0
      ? filteredAndSortedRecords.reduce((sum, r) => sum + r.result.balance_assessment.distance_from_ideal, 0) / totalCount
      : 0;

    const elementCounts: Record<string, number> = {};
    filteredAndSortedRecords.forEach(r => {
      const elem = r.result.dominant_element;
      elementCounts[elem] = (elementCounts[elem] || 0) + 1;
    });

    const systemCounts: Record<string, number> = {};
    filteredAndSortedRecords.forEach(r => {
      systemCounts[r.systemId] = (systemCounts[r.systemId] || 0) + 1;
    });

    return {
      totalCount,
      averageDistance,
      elementCounts,
      systemCounts,
    };
  }, [filteredAndSortedRecords]);

  const selectedRecord = records.find(r => r.id === selectedRecordId);

  const handleSelectRecord = (record: AnalysisRecord) => {
    setSelectedRecordId(record.id);
    setEditingNotes(record.notes || '');
    setEditingTags(record.tags?.join(', ') || '');
  };

  const handleSaveNotes = () => {
    if (selectedRecordId) {
      onUpdateNotes(selectedRecordId, editingNotes);
      
      const tagsArray = editingTags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
      onUpdateTags(selectedRecordId, tagsArray);
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const exportData = format === 'json' 
        ? exportHistoryAsJSON(filteredAndSortedRecords)
        : exportHistoryAsCSV(filteredAndSortedRecords);

      const blob = new Blob([exportData], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jabir-history-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      onExportSuccess(`${UI_TEXT.messages.exportSuccess.en} (${format.toUpperCase()})`);
    } catch (error) {
      onExportError(UI_TEXT.messages.exportError.en);
    }
  };

  const lastAnalysis = records.length > 0 ? records[0].result : null;

  if (records.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Alert className="max-w-md">
          <FileText className="h-4 w-4" />
          <AlertDescription className="space-y-2">
            <p className="font-medium" lang="en">{UI_TEXT.messages.noHistory.en}</p>
            <p className="text-sm text-muted-foreground font-arabic" dir="rtl" lang="ar">
              {UI_TEXT.messages.noHistory.ar}
            </p>
            <p className="text-xs" lang="en">{UI_TEXT.messages.noHistoryDescription.en}</p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <Tabs defaultValue="history" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="history">
          <FileText className="h-4 w-4 mr-2" />
          History
        </TabsTrigger>
        <TabsTrigger value="statistics">
          <TrendingUp className="h-4 w-4 mr-2" />
          Statistics
        </TabsTrigger>
        <TabsTrigger value="notebook">
          <BookOpen className="h-4 w-4 mr-2" />
          Lab Notebook
        </TabsTrigger>
      </TabsList>

      <TabsContent value="history" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {UI_TEXT.buttons.filter.en} & {UI_TEXT.buttons.sort.en}
            </CardTitle>
            <CardDescription>
              Refine your analysis history view
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{UI_TEXT.labels.letterSystem.en}</label>
              <Select value={filterSystem} onValueChange={(v) => setFilterSystem(v as FilterSystem)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{UI_TEXT.filters.allSystems.en}</SelectItem>
                  {letterSystems.map(sys => (
                    <SelectItem key={sys.id} value={sys.id}>{sys.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{UI_TEXT.labels.dominantElement.en}</label>
              <Select value={filterElement} onValueChange={(v) => setFilterElement(v as FilterElement)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{UI_TEXT.filters.allElements.en}</SelectItem>
                  <SelectItem value="Fire">{UI_TEXT.elements.fire.en}</SelectItem>
                  <SelectItem value="Air">{UI_TEXT.elements.air.en}</SelectItem>
                  <SelectItem value="Water">{UI_TEXT.elements.water.en}</SelectItem>
                  <SelectItem value="Earth">{UI_TEXT.elements.earth.en}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{UI_TEXT.labels.source.en}</label>
              <Select value={filterSource} onValueChange={(v) => setFilterSource(v as FilterSource)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{UI_TEXT.filters.allSources.en}</SelectItem>
                  <SelectItem value="live">{UI_TEXT.status.liveAPI.en}</SelectItem>
                  <SelectItem value="demo">{UI_TEXT.status.demoMode.en}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{UI_TEXT.buttons.sort.en}</label>
              <Select value={sortOption} onValueChange={(v) => setSortOption(v as SortOption)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{UI_TEXT.sort.newestFirst.en}</SelectItem>
                  <SelectItem value="oldest">{UI_TEXT.sort.oldestFirst.en}</SelectItem>
                  <SelectItem value="balanced">{UI_TEXT.sort.mostBalanced.en}</SelectItem>
                  <SelectItem value="unbalanced">{UI_TEXT.sort.leastBalanced.en}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>
                Analysis Records ({filteredAndSortedRecords.length})
              </CardTitle>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      {UI_TEXT.buttons.export.en}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleExport('json')}>
                      Export as JSON
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('csv')}>
                      Export as CSV
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      {UI_TEXT.buttons.clear.en}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear History?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all analysis records. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={onClearHistory}>
                        Clear All
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredAndSortedRecords.map((record) => (
                  <button
                    key={record.id}
                    onClick={() => handleSelectRecord(record)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedRecordId === record.id
                        ? 'border-primary bg-accent'
                        : 'border-border hover:border-primary/50 hover:bg-accent/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {ELEMENT_ICONS[record.result.dominant_element]}
                          <span className="font-medium truncate">{record.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">
                          {formatTimestamp(record.timestamp)}
                        </p>
                        {record.summary && (
                          <p className="text-xs text-muted-foreground">{record.summary}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={record.source === 'live' ? 'default' : 'secondary'} className="text-xs">
                          {record.source}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Δ {record.result.balance_assessment.distance_from_ideal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    {record.tags && record.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {record.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {selectedRecord ? (
              <>
                <ResultsPanel result={selectedRecord.result} />
                
                <Card>
                  <CardHeader>
                    <CardTitle>{UI_TEXT.labels.notes.en}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="notes-textarea" className="text-sm font-medium">
                        Research Notes
                      </label>
                      <Textarea
                        id="notes-textarea"
                        value={editingNotes}
                        onChange={(e) => setEditingNotes(e.target.value)}
                        placeholder={UI_TEXT.placeholders.addNote.en}
                        className="min-h-[100px]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="tags-input" className="text-sm font-medium">
                        {UI_TEXT.labels.tags.en}
                      </label>
                      <Input
                        id="tags-input"
                        value={editingTags}
                        onChange={(e) => setEditingTags(e.target.value)}
                        placeholder="metal, experiment, comparison (comma-separated)"
                      />
                    </div>

                    <Button onClick={handleSaveNotes} className="w-full">
                      Save Notes & Tags
                    </Button>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Alert>
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  Select a record to view details and add notes
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </TabsContent>

      <TabsContent value="statistics" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{UI_TEXT.statistics.title.en}</CardTitle>
              <CardDescription>
                Overview of your analysis history
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{UI_TEXT.statistics.totalAnalyses.en}</span>
                  <span className="text-2xl font-bold">{statistics.totalCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{UI_TEXT.statistics.averageBalance.en}</span>
                  <span className="text-2xl font-bold">{statistics.averageDistance.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{UI_TEXT.statistics.elementDistribution.en}</CardTitle>
              <CardDescription>
                Distribution of dominant elements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(statistics.elementCounts).map(([element, count]) => {
                  const percentage = (count / statistics.totalCount) * 100;
                  const elementText = getElementName(element);
                  return (
                    <div key={element} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          {ELEMENT_ICONS[element]}
                          {elementText.en} / <span className="font-arabic">{elementText.ar}</span>
                        </span>
                        <span className="font-medium">{count} ({percentage.toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{UI_TEXT.statistics.systemDistribution.en}</CardTitle>
              <CardDescription>
                Usage by letter system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(statistics.systemCounts).map(([systemId, count]) => {
                  const percentage = (count / statistics.totalCount) * 100;
                  const system = letterSystems.find(s => s.id === systemId);
                  const systemName = system?.name || systemId;
                  return (
                    <div key={systemId} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{systemName}</span>
                        <span className="font-medium">{count} ({percentage.toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="notebook">
        <LabNotebookPanel lastAnalysis={lastAnalysis} />
      </TabsContent>
    </Tabs>
  );
}
