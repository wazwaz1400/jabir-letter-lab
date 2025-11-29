import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Download, CheckCircle2, FileType } from 'lucide-react';
import type { AnalysisRecord, LetterSystem } from '@/types/api';
import type { Hypothesis, HypothesisEvaluation } from '@/types/hypothesis';
import { generateReport, downloadReport, type ReportConfig } from '@/lib/reportGenerator';
import { toast } from 'sonner';

interface ReportGeneratorPanelProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
  hypotheses?: Array<{ hypothesis: Hypothesis; evaluation?: HypothesisEvaluation }>;
}

export function ReportGeneratorPanel({ records, letterSystems, hypotheses = [] }: ReportGeneratorPanelProps) {
  const [config, setConfig] = useState<ReportConfig>({
    title: 'Jabir Letter Lab Analysis Report',
    titleAr: 'تقرير تحليل مختبر ميزان الحروف',
    author: 'Researcher',
    includeExecutiveSummary: true,
    includeMethodology: true,
    includeRawData: true,
    includeVisualizations: false,
    includeStatistics: true,
    includeHypotheses: true,
    format: 'markdown',
  });

  const [generating, setGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);

  const handleGenerate = () => {
    if (records.length === 0) {
      toast.error('No analysis records available to generate report');
      return;
    }

    setGenerating(true);
    try {
      const reportContent = generateReport(config, {
        records,
        letterSystems,
        hypotheses: config.includeHypotheses ? hypotheses : undefined,
      });

      setLastGenerated(reportContent);
      toast.success(`Report generated successfully (${config.format.toUpperCase()})`);
    } catch (error) {
      toast.error('Failed to generate report');
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!lastGenerated) {
      toast.error('Please generate a report first');
      return;
    }

    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `jabir-lab-report-${timestamp}`;
      downloadReport(lastGenerated, filename, config.format);
      toast.success('Report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download report');
      console.error(error);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!lastGenerated) {
      toast.error('Please generate a report first');
      return;
    }

    try {
      await navigator.clipboard.writeText(lastGenerated);
      toast.success('Report copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Publication-Ready Report Generator</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Generate comprehensive research reports from your analysis data
        </p>
      </div>

      {records.length === 0 && (
        <Alert>
          <AlertDescription>
            No analysis records available. Perform some analyses to generate a report.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Configuration</CardTitle>
            <CardDescription>Customize your report settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="report-title">Report Title (English)</Label>
              <Input
                id="report-title"
                value={config.title}
                onChange={(e) => setConfig({ ...config, title: e.target.value })}
                placeholder="Enter report title..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="report-title-ar">Report Title (Arabic)</Label>
              <Input
                id="report-title-ar"
                value={config.titleAr}
                onChange={(e) => setConfig({ ...config, titleAr: e.target.value })}
                placeholder="أدخل عنوان التقرير..."
                dir="rtl"
                className="font-arabic"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="author">Author Name</Label>
              <Input
                id="author"
                value={config.author}
                onChange={(e) => setConfig({ ...config, author: e.target.value })}
                placeholder="Your name..."
              />
            </div>

            <div className="space-y-3">
              <Label>Output Format</Label>
              <RadioGroup
                value={config.format}
                onValueChange={(value: 'markdown' | 'html' | 'latex') =>
                  setConfig({ ...config, format: value })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="markdown" id="format-md" />
                  <Label htmlFor="format-md" className="cursor-pointer font-normal">
                    Markdown (.md) - Plain text, universal
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="html" id="format-html" />
                  <Label htmlFor="format-html" className="cursor-pointer font-normal">
                    HTML (.html) - Styled, ready for web/print
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="latex" id="format-latex" />
                  <Label htmlFor="latex" className="cursor-pointer font-normal">
                    LaTeX (.tex) - Academic publication
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Sections</CardTitle>
            <CardDescription>Select which sections to include</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="exec-summary"
                checked={config.includeExecutiveSummary}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, includeExecutiveSummary: !!checked })
                }
              />
              <Label htmlFor="exec-summary" className="cursor-pointer font-normal">
                <div>
                  <div className="font-medium">Executive Summary</div>
                  <div className="text-xs text-muted-foreground">
                    High-level overview of findings
                  </div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="statistics"
                checked={config.includeStatistics}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, includeStatistics: !!checked })
                }
              />
              <Label htmlFor="statistics" className="cursor-pointer font-normal">
                <div>
                  <div className="font-medium">Statistical Summary</div>
                  <div className="text-xs text-muted-foreground">
                    Aggregate metrics and distributions
                  </div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="hypotheses"
                checked={config.includeHypotheses}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, includeHypotheses: !!checked })
                }
                disabled={hypotheses.length === 0}
              />
              <Label htmlFor="hypotheses" className="cursor-pointer font-normal">
                <div>
                  <div className="font-medium">Hypothesis Testing Results</div>
                  <div className="text-xs text-muted-foreground">
                    {hypotheses.length > 0
                      ? `Include ${hypotheses.length} hypotheses`
                      : 'No hypotheses available'}
                  </div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="methodology"
                checked={config.includeMethodology}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, includeMethodology: !!checked })
                }
              />
              <Label htmlFor="methodology" className="cursor-pointer font-normal">
                <div>
                  <div className="font-medium">Methodology</div>
                  <div className="text-xs text-muted-foreground">
                    Explanation of letter balance theory
                  </div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="raw-data"
                checked={config.includeRawData}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, includeRawData: !!checked })
                }
              />
              <Label htmlFor="raw-data" className="cursor-pointer font-normal">
                <div>
                  <div className="font-medium">Raw Analysis Data</div>
                  <div className="text-xs text-muted-foreground">
                    Complete table of all analyses
                  </div>
                </div>
              </Label>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Generate & Export</CardTitle>
          <CardDescription>
            {records.length > 0
              ? `Ready to generate report from ${records.length} analysis record(s)`
              : 'Perform analyses to enable report generation'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleGenerate}
              disabled={generating || records.length === 0}
              size="lg"
            >
              <FileText className="h-4 w-4 mr-2" />
              {generating ? 'Generating...' : 'Generate Report'}
            </Button>

            {lastGenerated && (
              <>
                <Button onClick={handleDownload} variant="outline" size="lg">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button onClick={handleCopyToClipboard} variant="outline" size="lg">
                  <FileType className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </Button>
              </>
            )}
          </div>

          {lastGenerated && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Report generated successfully. You can download it or copy to clipboard.
              </AlertDescription>
            </Alert>
          )}

          {lastGenerated && (
            <div className="mt-4">
              <Label className="mb-2 block">Preview</Label>
              <div className="border rounded-md p-4 max-h-96 overflow-y-auto bg-muted/30">
                <pre className="text-xs whitespace-pre-wrap font-mono">
                  {lastGenerated.slice(0, 1000)}
                  {lastGenerated.length > 1000 && '\n\n... (preview truncated) ...'}
                </pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
