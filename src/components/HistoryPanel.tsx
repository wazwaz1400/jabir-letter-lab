import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Download, 
  Trash2, 
  FileText, 
  Flame, 
  Wind, 
  Droplet, 
  Mountain 
} from 'lucide-react';
import type { AnalysisRecord } from '@/types/api';
import { ResultsPanel } from '@/components/ResultsPanel';
import { exportHistoryAsJSON, exportHistoryAsCSV, copyToClipboard } from '@/lib/exportUtils';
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

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function HistoryPanel({ 
  records, 
  onUpdateNotes, 
  onUpdateTags, 
  onClearHistory,
  onExportSuccess,
  onExportError,
}: HistoryPanelProps) {
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [editingTags, setEditingTags] = useState('');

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
        ? exportHistoryAsJSON(records)
        : exportHistoryAsCSV(records);
      
      await copyToClipboard(exportData);
      onExportSuccess(`Copied ${format.toUpperCase()} to clipboard`);
    } catch (error) {
      onExportError(`Failed to copy ${format.toUpperCase()} to clipboard`);
    }
  };

  if (records.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle lang="en">History & Notes</CardTitle>
          <CardDescription lang="en">
            View your analysis history and add research notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertDescription lang="en">
              No analyses recorded yet. Your analysis history will appear here once you run an analysis.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle lang="en">History & Notes</CardTitle>
              <CardDescription lang="en">
                {records.length} {records.length === 1 ? 'analysis' : 'analyses'} recorded
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport('json')}>
                    Copy as JSON
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    Copy as CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear analysis history?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all {records.length} recorded {records.length === 1 ? 'analysis' : 'analyses'} and their notes. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onClearHistory} className="bg-destructive">
                      Clear History
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {records.map((record) => (
              <button
                key={record.id}
                onClick={() => handleSelectRecord(record)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-colors hover:bg-muted/50 ${
                  selectedRecordId === record.id ? 'border-primary bg-muted' : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-arabic font-semibold text-base" dir="rtl">
                        {record.name}
                      </span>
                      {ELEMENT_ICONS[record.result.dominant_element]}
                      <span className="text-sm text-muted-foreground">
                        {record.result.dominant_element}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{formatTimestamp(record.timestamp)}</span>
                      <span>•</span>
                      <span>{record.systemId}</span>
                      {record.tags && record.tags.length > 0 && (
                        <>
                          <span>•</span>
                          {record.tags.map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <Badge variant={record.source === 'demo' ? 'secondary' : 'default'} className="text-xs">
                      {record.source}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Δ {record.result.balance_assessment.distance_from_ideal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedRecord && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Research Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label htmlFor="notes-editor" className="text-sm font-medium mb-2 block">
                  Notes
                </label>
                <Textarea
                  id="notes-editor"
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Add your research notes here..."
                  className="min-h-32"
                  onBlur={handleSaveNotes}
                />
              </div>

              <div>
                <label htmlFor="tags-editor" className="text-sm font-medium mb-2 block">
                  Tags <span className="text-xs text-muted-foreground">(comma-separated)</span>
                </label>
                <Input
                  id="tags-editor"
                  value={editingTags}
                  onChange={(e) => setEditingTags(e.target.value)}
                  placeholder="e.g., metal, experiment, important"
                  onBlur={handleSaveNotes}
                />
              </div>

              <Button onClick={handleSaveNotes} size="sm" variant="outline">
                Save Notes
              </Button>
            </CardContent>
          </Card>

          <ResultsPanel result={selectedRecord.result} />
        </>
      )}
    </div>
  );
}
