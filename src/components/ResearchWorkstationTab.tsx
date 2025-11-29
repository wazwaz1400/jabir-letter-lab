import { useState } from 'react';
import type { AnalysisRecord, LetterSystem, ResearchQuestion } from '@/types/api';
import type { Hypothesis, HypothesisEvaluation } from '@/types/hypothesis';
import { ResearchQuestionsPanel } from './ResearchQuestionsPanel';
import { KnowledgeMapBrowser } from './KnowledgeMapBrowser';
import { LearningProgressDashboard } from './LearningProgressDashboard';
import { HypothesisLabPanel } from './HypothesisLabPanel';
import { ReportGeneratorPanel } from './ReportGeneratorPanel';
import { TransformationPlaygroundPanel } from './TransformationPlaygroundPanel';
import { ReliabilityLabPanel } from './ReliabilityLabPanel';
import { ScenarioSimulatorPanel } from './ScenarioSimulatorPanel';
import { CorpusExplorerPanel } from './CorpusExplorerPanel';
import { LearningDashboardPanel } from './LearningDashboardPanel';
import { DatasetDiagnosticsPanel } from './DatasetDiagnosticsPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Network, Trophy, AlertCircle, FlaskConical, FileText, Sparkles, ShieldCheck, Target, Database, GraduationCap, Activity } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useHypotheses } from '@/hooks/useHypotheses';
import { evaluateHypothesis } from '@/lib/hypothesisEngine';

interface ResearchWorkstationTabProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
}

export function ResearchWorkstationTab({ records, letterSystems }: ResearchWorkstationTabProps) {
  const [queryResults, setQueryResults] = useState<AnalysisRecord[] | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<ResearchQuestion | null>(null);
  const { hypotheses } = useHypotheses();

  const handleQueryResults = (results: AnalysisRecord[], question: ResearchQuestion) => {
    setQueryResults(results);
    setActiveQuestion(question);
  };

  const getHypothesesWithEvaluations = (): Array<{hypothesis: Hypothesis; evaluation?: HypothesisEvaluation}> => {
    return hypotheses.map(hypothesis => {
      const evaluation = records.length > 0 ? evaluateHypothesis(hypothesis, records) : undefined;
      return { hypothesis, evaluation };
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Research Workstation</h2>
        <p className="text-muted-foreground mt-1">
          Advanced tools for formulating research questions, testing hypotheses, generating reports, mapping knowledge, and tracking learning progress
        </p>
      </div>

      <Tabs defaultValue="questions" className="w-full">
        <TabsList className="grid w-full grid-cols-6 lg:grid-cols-11 mb-4">
          <TabsTrigger value="questions" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">Research</span>
          </TabsTrigger>
          <TabsTrigger value="hypotheses" className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4" />
            <span className="hidden md:inline">Hypotheses</span>
          </TabsTrigger>
          <TabsTrigger value="corpus" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden md:inline">Corpus</span>
          </TabsTrigger>
          <TabsTrigger value="diagnostics" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span className="hidden md:inline">Diagnostics</span>
          </TabsTrigger>
          <TabsTrigger value="lessons" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            <span className="hidden md:inline">Lessons</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden md:inline">Reports</span>
          </TabsTrigger>
          <TabsTrigger value="knowledge" className="flex items-center gap-2">
            <Network className="h-4 w-4" />
            <span className="hidden md:inline">Knowledge</span>
          </TabsTrigger>
          <TabsTrigger value="learning" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            <span className="hidden md:inline">Progress</span>
          </TabsTrigger>
          <TabsTrigger value="transformation" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="hidden md:inline">Transform</span>
          </TabsTrigger>
          <TabsTrigger value="reliability" className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden md:inline">Reliability</span>
          </TabsTrigger>
          <TabsTrigger value="scenario" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            <span className="hidden md:inline">Scenario</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-4">
          <ResearchQuestionsPanel
            records={records}
            letterSystems={letterSystems}
            onResultsGenerated={handleQueryResults}
          />

          {queryResults && activeQuestion && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Query Results
                  <Badge variant="secondary">{queryResults.length} results</Badge>
                </CardTitle>
                <CardDescription>
                  {activeQuestion.titleEn} • {activeQuestion.titleAr}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {queryResults.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      No analyses match the specified filters. Try broadening your criteria.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {queryResults.map((record) => (
                      <Card key={record.id} className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium font-arabic" dir="rtl">
                              {record.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                              <Badge variant="outline">
                                {record.result.dominant_element}
                              </Badge>
                              <span>H/C: {record.result.nature.hot_cold.value}</span>
                              <span>W/D: {record.result.nature.wet_dry.value}</span>
                              <span>Distance: {record.result.balance_assessment.distance_from_ideal.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(record.timestamp).toLocaleDateString()}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="hypotheses">
          <HypothesisLabPanel records={records} />
        </TabsContent>

        <TabsContent value="corpus">
          <CorpusExplorerPanel letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="diagnostics">
          <DatasetDiagnosticsPanel letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="lessons">
          <LearningDashboardPanel />
        </TabsContent>

        <TabsContent value="reports">
          <ReportGeneratorPanel 
            records={records}
            letterSystems={letterSystems}
            hypotheses={getHypothesesWithEvaluations()}
          />
        </TabsContent>

        <TabsContent value="knowledge">
          <KnowledgeMapBrowser records={records} letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="learning">
          <LearningProgressDashboard records={records} letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="transformation">
          <TransformationPlaygroundPanel letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="reliability">
          <ReliabilityLabPanel letterSystems={letterSystems} />
        </TabsContent>

        <TabsContent value="scenario">
          <ScenarioSimulatorPanel letterSystems={letterSystems} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
