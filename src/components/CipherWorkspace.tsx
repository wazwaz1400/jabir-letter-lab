import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  Play, 
  Download, 
  AlertCircle, 
  TrendingUp,
  Layers,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { analyzeSubstance } from '@/api/jabirClient';
import { analyzePatterns, generatePatternSummaryText } from '@/lib/patternFinder';
import { clusterRows, generateClusterSummaryText } from '@/lib/clusterEngine';
import type { LetterSystem, CipherWorkspaceRow } from '@/types/api';

interface CipherWorkspaceProps {
  letterSystems: LetterSystem[];
  onOpenInSingleAnalysis?: (name: string, systemId: string) => void;
}

const MAX_LINES = 50;
const ARABIC_REGEX = /[\u0600-\u06FF]/;

type SortField = 'original' | 'hotCold' | 'wetDry' | 'distance' | 'element';
type SortDirection = 'asc' | 'desc';

export function CipherWorkspace({ letterSystems, onOpenInSingleAnalysis }: CipherWorkspaceProps) {
  const [inputText, setInputText] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('');
  const [rows, setRows] = useState<CipherWorkspaceRow[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('original');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [showClusters, setShowClusters] = useState(false);

  const handleAnalyzeAll = async () => {
    setError(null);
    
    const lines = inputText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length === 0) {
      setError('Please enter at least one name');
      return;
    }

    if (lines.length > MAX_LINES) {
      setError(`Too many lines. Maximum allowed is ${MAX_LINES}`);
      return;
    }

    if (!selectedSystem) {
      setError('Please select a letter system');
      return;
    }

    const initialRows: CipherWorkspaceRow[] = lines.map((line, index) => ({
      id: `row-${Date.now()}-${index}`,
      originalText: line,
      normalizedText: line.trim(),
      status: 'pending',
    }));

    setRows(initialRows);
    setIsAnalyzing(true);
    setProgress(0);

    const updatedRows: CipherWorkspaceRow[] = [];

    for (let i = 0; i < initialRows.length; i++) {
      const row = initialRows[i];
      
      try {
        const result = await analyzeSubstance(row.normalizedText, selectedSystem);
        updatedRows.push({
          ...row,
          result,
          status: 'complete',
        });
      } catch (err) {
        updatedRows.push({
          ...row,
          status: 'error',
          error: err instanceof Error ? err.message : 'Analysis failed',
        });
      }

      setProgress(((i + 1) / initialRows.length) * 100);
      setRows([...updatedRows, ...initialRows.slice(i + 1)]);
    }

    setIsAnalyzing(false);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedRows = [...rows].sort((a, b) => {
    if (a.status !== 'complete' || b.status !== 'complete') return 0;
    if (!a.result || !b.result) return 0;

    let comparison = 0;

    switch (sortField) {
      case 'original':
        comparison = a.originalText.localeCompare(b.originalText);
        break;
      case 'hotCold':
        comparison = a.result.nature.hot_cold.value - b.result.nature.hot_cold.value;
        break;
      case 'wetDry':
        comparison = a.result.nature.wet_dry.value - b.result.nature.wet_dry.value;
        break;
      case 'distance':
        comparison = a.result.balance_assessment.distance_from_ideal - b.result.balance_assessment.distance_from_ideal;
        break;
      case 'element':
        comparison = a.result.dominant_element.localeCompare(b.result.dominant_element);
        break;
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const patternSummary = analyzePatterns(rows);
  const summaryText = generatePatternSummaryText(patternSummary);
  const clusters = showClusters ? clusterRows(rows, 5, 3.0) : [];

  const exportToCSV = () => {
    const headers = ['Original Text', 'Normalized', 'Dominant Element', 'Hot/Cold', 'Wet/Dry', 'Distance'];
    const csvRows = sortedRows
      .filter(row => row.status === 'complete' && row.result)
      .map(row => {
        const r = row.result!;
        return [
          row.originalText,
          row.normalizedText,
          r.dominant_element,
          r.nature.hot_cold.value,
          r.nature.wet_dry.value,
          r.balance_assessment.distance_from_ideal.toFixed(2),
        ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(',');
      });

    const csv = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cipher-workspace-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToMarkdown = () => {
    let md = `# Cipher Workspace Analysis\n\n`;
    md += `**Date:** ${new Date().toLocaleString()}  \n`;
    md += `**System:** ${selectedSystem}  \n`;
    md += `**Total Names:** ${patternSummary.totalCount}  \n\n`;

    if (patternSummary.totalCount > 0) {
      md += `## Pattern Summary\n\n`;
      md += `- **Most Frequent Element:** ${patternSummary.mostFrequentElement}\n`;
      md += `- **Average Hot/Cold:** ${patternSummary.averageHotCold.toFixed(2)}\n`;
      md += `- **Average Wet/Dry:** ${patternSummary.averageWetDry.toFixed(2)}\n`;
      md += `- **Average Distance from Ideal:** ${patternSummary.averageDistance.toFixed(2)}\n\n`;
      md += `${summaryText.en}\n\n`;
    }

    md += `## Results\n\n`;
    md += `| Name | Element | Hot/Cold | Wet/Dry | Distance |\n`;
    md += `|------|---------|----------|---------|----------|\n`;
    
    sortedRows
      .filter(row => row.status === 'complete' && row.result)
      .forEach(row => {
        const r = row.result!;
        md += `| ${row.originalText} | ${r.dominant_element} | ${r.nature.hot_cold.value} | ${r.nature.wet_dry.value} | ${r.balance_assessment.distance_from_ideal.toFixed(2)} |\n`;
      });

    md += `\n---\n\n*Generated by Jabir Letter Lab - Cipher Workspace*\n`;

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cipher-workspace-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-xs font-medium hover:text-primary transition-colors"
    >
      {label}
      {sortField === field && (
        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Cipher Workspace - Batch Analysis</CardTitle>
          <CardDescription>
            Analyze multiple names at once to discover patterns and regularities
          </CardDescription>
          <CardDescription className="font-arabic text-right" dir="rtl">
            قم بتحليل أسماء متعددة في وقت واحد لاكتشاف الأنماط والانتظامات
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="batch-input">Arabic Names (one per line, max {MAX_LINES})</Label>
            <Textarea
              id="batch-input"
              placeholder="ذهب&#10;زئبق&#10;كبريت&#10;نحاس"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="min-h-[120px] font-arabic text-lg"
              dir="rtl"
              disabled={isAnalyzing}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {inputText.split('\n').filter(l => l.trim()).length} / {MAX_LINES} lines
            </p>
          </div>

          <div>
            <Label htmlFor="batch-system">Letter System</Label>
            <Select value={selectedSystem} onValueChange={setSelectedSystem} disabled={isAnalyzing}>
              <SelectTrigger id="batch-system">
                <SelectValue placeholder="Select a letter system" />
              </SelectTrigger>
              <SelectContent>
                {letterSystems.map((system) => (
                  <SelectItem key={system.id} value={system.id}>
                    {system.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isAnalyzing && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Analyzing... {Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleAnalyzeAll}
              disabled={isAnalyzing || !selectedSystem || !inputText.trim()}
            >
              <Play className="h-4 w-4 mr-2" />
              Analyze All
            </Button>

            {rows.length > 0 && rows.some(r => r.status === 'complete') && (
              <>
                <Button variant="outline" onClick={exportToCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button variant="outline" onClick={exportToMarkdown}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Markdown
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowClusters(!showClusters)}
                >
                  <Layers className="h-4 w-4 mr-2" />
                  {showClusters ? 'Hide' : 'Show'} Clusters
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {patternSummary.totalCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Pattern Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Names Analyzed</p>
                <p className="text-2xl font-bold">{patternSummary.totalCount}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg Hot/Cold</p>
                <p className="text-2xl font-bold">{patternSummary.averageHotCold.toFixed(1)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg Wet/Dry</p>
                <p className="text-2xl font-bold">{patternSummary.averageWetDry.toFixed(1)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg Distance</p>
                <p className="text-2xl font-bold">{patternSummary.averageDistance.toFixed(2)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Element Distribution:</p>
              <div className="space-y-1">
                {Object.entries(patternSummary.elementCounts).map(([element, count]) => {
                  const percentage = (count / patternSummary.totalCount) * 100;
                  return (
                    <div key={element} className="flex items-center gap-2">
                      <span className="text-sm w-20">{element}</span>
                      <div className="flex-1 bg-muted rounded-full h-6 overflow-hidden">
                        <div
                          className="bg-primary h-full flex items-center justify-end pr-2 text-xs text-primary-foreground transition-all"
                          style={{ width: `${percentage}%` }}
                        >
                          {percentage >= 15 && `${count}`}
                        </div>
                      </div>
                      <span className="text-sm w-12 text-right">{percentage.toFixed(0)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-accent/20 rounded border border-accent">
              <p className="text-sm">{summaryText.en}</p>
              <p className="text-sm font-arabic text-right mt-1" dir="rtl">{summaryText.ar}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {showClusters && clusters.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Code Clusters - "Secret Families"
            </CardTitle>
            <CardDescription>
              Names grouped by similar elemental profiles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {clusters.map((cluster, index) => {
              const summary = generateClusterSummaryText(cluster, index);
              return (
                <div key={cluster.id} className="p-4 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Cluster {index + 1}</h4>
                    <Badge>{cluster.members.length} names</Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    <p>{summary.en}</p>
                    <p className="font-arabic text-right" dir="rtl">{summary.ar}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {cluster.members.map(member => (
                      <Badge key={member.id} variant="outline" className="font-arabic">
                        {member.originalText}
                      </Badge>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs mt-2 p-2 bg-muted/30 rounded">
                    <div>
                      <span className="text-muted-foreground">Element:</span>{' '}
                      <span className="font-medium">{cluster.averageProfile.dominantElement}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">H/C:</span>{' '}
                      <span className="font-medium">{cluster.averageProfile.hotCold.toFixed(1)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">W/D:</span>{' '}
                      <span className="font-medium">{cluster.averageProfile.wetDry.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {rows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
            <CardDescription>
              {rows.filter(r => r.status === 'complete').length} completed, {rows.filter(r => r.status === 'error').length} errors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">
                      <SortButton field="original" label="Name" />
                    </th>
                    <th className="text-left p-2">
                      <SortButton field="element" label="Element" />
                    </th>
                    <th className="text-right p-2">
                      <SortButton field="hotCold" label="H/C" />
                    </th>
                    <th className="text-right p-2">
                      <SortButton field="wetDry" label="W/D" />
                    </th>
                    <th className="text-right p-2">
                      <SortButton field="distance" label="Distance" />
                    </th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedRows.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 font-arabic">{row.originalText}</td>
                      {row.status === 'complete' && row.result ? (
                        <>
                          <td className="p-2">{row.result.dominant_element}</td>
                          <td className="text-right p-2 font-mono">{row.result.nature.hot_cold.value}</td>
                          <td className="text-right p-2 font-mono">{row.result.nature.wet_dry.value}</td>
                          <td className="text-right p-2 font-mono">{row.result.balance_assessment.distance_from_ideal.toFixed(2)}</td>
                          <td className="p-2">
                            {onOpenInSingleAnalysis && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onOpenInSingleAnalysis(row.originalText, selectedSystem)}
                              >
                                Open
                              </Button>
                            )}
                          </td>
                        </>
                      ) : row.status === 'error' ? (
                        <td colSpan={5} className="p-2 text-destructive text-xs">
                          {row.error || 'Error'}
                        </td>
                      ) : (
                        <td colSpan={5} className="p-2 text-muted-foreground text-xs">
                          {row.status === 'analyzing' ? 'Analyzing...' : 'Pending'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
