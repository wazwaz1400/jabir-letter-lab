import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, FileText, Trash2 } from 'lucide-react';
import { UI_TEXT } from '@/lib/i18nText';
import { useLabNotebook } from '@/hooks/useLabNotebook';
import type { LetterBalanceResponse } from '@/types/api';
import { summarizePosition } from '@/lib/explanationEngine';
import { toast } from 'sonner';

interface LabNotebookPanelProps {
  lastAnalysis?: LetterBalanceResponse | null;
}

export function LabNotebookPanel({ lastAnalysis }: LabNotebookPanelProps) {
  const { content, sessionName, lastModified, updateContent, updateSessionName, clearNotebook, insertText } = useLabNotebook();
  const [localSessionName, setLocalSessionName] = useState(sessionName);

  const handleSessionNameBlur = () => {
    if (localSessionName.trim()) {
      updateSessionName(localSessionName.trim());
    }
  };

  const handleInsertAnalysis = () => {
    if (!lastAnalysis) {
      toast.error('No analysis available to insert');
      return;
    }

    const summary = summarizePosition(lastAnalysis);
    const timestamp = new Date().toLocaleString();
    const insertText_str = `\n---\n**${lastAnalysis.substance_name}** (${lastAnalysis.system}) — ${timestamp}\n${summary}\nHot/Cold: ${lastAnalysis.nature.hot_cold.value.toFixed(2)}, Moist/Dry: ${lastAnalysis.nature.wet_dry.value.toFixed(2)}\nDistance from ideal: ${lastAnalysis.balance_assessment.distance_from_ideal.toFixed(2)}\n`;
    
    insertText(insertText_str);
    toast.success(UI_TEXT.messages.copiedToClipboard.en);
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success(UI_TEXT.messages.copiedToClipboard.en);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleClear = () => {
    if (content.trim() && !confirm('Clear all notebook content? This cannot be undone.')) {
      return;
    }
    clearNotebook();
    setLocalSessionName(`Session ${new Date().toLocaleDateString()}`);
    toast.success('Notebook cleared');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          <span>{UI_TEXT.notebook.title.en}</span>
          <span className="font-arabic" dir="rtl">{UI_TEXT.notebook.title.ar}</span>
        </CardTitle>
        <CardDescription>
          <span lang="en">{UI_TEXT.notebook.description.en}</span>
          <br />
          <span lang="ar" dir="rtl" className="font-arabic text-xs">
            {UI_TEXT.notebook.description.ar}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="session-name">{UI_TEXT.notebook.sessionName.en}</Label>
          <Input
            id="session-name"
            value={localSessionName}
            onChange={(e) => setLocalSessionName(e.target.value)}
            onBlur={handleSessionNameBlur}
            placeholder="e.g., Session 2025-01-15 – Metals experiments"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="notebook-content">{UI_TEXT.labels.notes.en}</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleInsertAnalysis}
                disabled={!lastAnalysis}
                title={UI_TEXT.buttons.insertSummary.en}
              >
                <FileText className="h-4 w-4 mr-1" />
                {UI_TEXT.buttons.insertSummary.en}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyToClipboard}
                disabled={!content.trim()}
                title={UI_TEXT.buttons.copy.en}
              >
                <Copy className="h-4 w-4 mr-1" />
                {UI_TEXT.buttons.copy.en}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                disabled={!content.trim()}
                title={UI_TEXT.buttons.clear.en}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {UI_TEXT.buttons.clear.en}
              </Button>
            </div>
          </div>
          <Textarea
            id="notebook-content"
            value={content}
            onChange={(e) => updateContent(e.target.value)}
            placeholder={UI_TEXT.notebook.placeholder.en}
            className="min-h-[400px] font-mono text-sm"
          />
          {lastModified && (
            <p className="text-xs text-muted-foreground">
              Last modified: {new Date(lastModified).toLocaleString()}
            </p>
          )}
        </div>

        <div className="bg-muted/30 p-4 rounded text-xs text-muted-foreground space-y-1">
          <p className="font-semibold">Basic markdown supported:</p>
          <ul className="list-disc list-inside space-y-0.5 ml-2">
            <li>**bold text**</li>
            <li>*italic text*</li>
            <li>- list item</li>
            <li>--- horizontal rule</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
