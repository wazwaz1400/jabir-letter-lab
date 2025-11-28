import { useState, useRef, useEffect } from 'react';
import { AppErrorBoundary } from '@/components/AppErrorBoundary';
import { AnalysisForm } from '@/components/AnalysisForm';
import { ResultsPanel } from '@/components/ResultsPanel';
import { StatusBadge } from '@/components/StatusBadge';
import { ComparePanel } from '@/components/ComparePanel';
import { HistoryPanelEnhanced } from '@/components/HistoryPanelEnhanced';
import { Toast } from '@/components/Toast';
import { GlossaryDrawer } from '@/components/GlossaryDrawer';
import { OnboardingTour } from '@/components/OnboardingTour';
import { CipherWorkspace } from '@/components/CipherWorkspace';
import { LetterInspector } from '@/components/LetterInspector';
import { UIModeToggle } from '@/components/UIModeToggle';
import { ResearchWorkstationTab } from '@/components/ResearchWorkstationTab';
import { useLetterSystems } from '@/hooks/useLetterSystems';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { useToast } from '@/hooks/useToast';
import { useKeyboardShortcuts, KEYBOARD_SHORTCUTS_HELP } from '@/hooks/useKeyboardShortcuts';
import { useTheme } from '@/hooks/useTheme';
import { useUIMode } from '@/hooks/useUIMode';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  AlertCircle, 
  FlaskConical, 
  RefreshCw, 
  HelpCircle,
  Beaker,
  GitCompare,
  History as HistoryIcon,
  BookOpen,
  Keyboard,
  Sun,
  Moon,
  Compass,
  Grid3x3,
  Microscope
} from 'lucide-react';
import { parseAnalysisParams, setAnalysisParams, validateAnalysisParams } from '@/lib/urlParams';
import { hasSeenOnboarding } from '@/lib/onboarding';
import type { LetterBalanceResponse } from '@/types/api';
import { analyzeSubstance } from '@/api/jabirClient';

type TabId = 'single' | 'compare' | 'history' | 'workstation';
type SingleAnalysisView = 'single-form' | 'cipher-workspace';

function AppContent() {
  const { systems, isLoading, isDemo, error, reload } = useLetterSystems();
  const { records, addRecord, updateNotes, updateTags, clearHistory } = useAnalysisHistory();
  const { toasts, showToast, removeToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const { mode, isLearning, isResearch } = useUIMode();
  const [activeTab, setActiveTab] = useState<TabId>('single');
  const [singleAnalysisView, setSingleAnalysisView] = useState<SingleAnalysisView>('single-form');
  const [analysisResult, setAnalysisResult] = useState<LetterBalanceResponse | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [initialParamsProcessed, setInitialParamsProcessed] = useState(false);
  const submitFormRef = useRef<(() => void) | null>(null);

  const handleOpenInSingleAnalysis = async (name: string, systemId: string) => {
    setActiveTab('single');
    setSingleAnalysisView('single-form');
    
    setTimeout(async () => {
      try {
        const result = await analyzeSubstance(name, systemId);
        handleResultsReceived(result);
      } catch (err) {
        showToast('Failed to analyze substance', 'error');
      }
    }, 100);
  };

  useEffect(() => {
    if (!hasSeenOnboarding()) {
      setTimeout(() => setOnboardingOpen(true), 1000);
    }
  }, []);
  
  useEffect(() => {
    if (!systems.length || initialParamsProcessed) return;
    
    const params = parseAnalysisParams();
    if (params.name && params.system) {
      const validSystemIds = systems.map(s => s.id);
      const validation = validateAnalysisParams(params, validSystemIds);
      
      if (!validation.valid) {
        showToast(validation.error || 'Invalid URL parameters', 'error');
      }
    }
    
    setInitialParamsProcessed(true);
  }, [systems, initialParamsProcessed, showToast]);

  useKeyboardShortcuts({
    onTab1: () => setActiveTab('single'),
    onTab2: () => setActiveTab('compare'),
    onTab3: () => setActiveTab('history'),
    onSubmit: () => {
      if (activeTab === 'single' && submitFormRef.current) {
        submitFormRef.current();
      }
    },
  });

  const handleResultsReceived = (result: LetterBalanceResponse) => {
    setAnalysisResult(result);
    
    const systemId = systems.find(s => s.name === result.system)?.id || result.system;
    addRecord({
      name: result.substance_name,
      systemId,
      result,
      source: result.source || 'live',
    });

    setAnalysisParams({
      name: result.substance_name,
      system: systemId,
    });

    showToast('Analysis completed', 'success');
  };

  const selectedSystem = systems.length > 0 ? systems[0].name : undefined;
  const lastAnalysis = analysisResult?.substance_name;

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={removeToast}
          />
        ))}
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-8">
        <header className="mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FlaskConical className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-arabic" dir="rtl" lang="ar">
              مختبر ميزان الحروف – عقل جابر
            </h1>
            <div className="flex gap-1 ml-2">
              <UIModeToggle />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={toggleTheme}
                      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                    >
                      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isDark ? 'Light mode' : 'Dark mode'}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => setOnboardingOpen(true)}
                      aria-label="Take Tour"
                    >
                      <Compass className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Take Tour</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setGlossaryOpen(true)}
                aria-label="Open Glossary"
              >
                <BookOpen className="h-5 w-5" />
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Help">
                    <HelpCircle className="h-5 w-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Jabir Letter Lab – Research Console</DialogTitle>
                    <DialogDescription>Guide to using the analysis tools</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 text-sm">
                  <section>
                    <h3 className="font-semibold mb-2">Single Analysis</h3>
                    <p className="text-muted-foreground mb-2">
                      Analyze individual substances by entering their Arabic names. The system calculates elemental balance based on traditional Jabirian letter systems.
                    </p>
                    <p className="text-muted-foreground font-arabic text-right" dir="rtl">
                      قم بتحليل المواد الفردية من خلال إدخال أسمائها العربية. يحسب النظام التوازن العنصري بناءً على أنظمة الحروف الجابرية التقليدية.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-semibold mb-2">Compare Mode</h3>
                    <p className="text-muted-foreground mb-2">
                      Compare 2–3 substances side-by-side to study their relative properties. View differences in elemental nature, hot/cold and moist/dry values, and visualize relationships.
                    </p>
                    <p className="text-muted-foreground font-arabic text-right" dir="rtl">
                      قارن بين 2-3 مواد جنبًا إلى جنب لدراسة خصائصها النسبية. عرض الاختلافات في الطبيعة العنصرية والقيم الحارة/الباردة والرطبة/الجافة.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-semibold mb-2">History & Notes</h3>
                    <p className="text-muted-foreground mb-2">
                      View all your analyses, add research notes, tag entries, and export data as JSON or CSV for external analysis.
                    </p>
                    <p className="text-muted-foreground font-arabic text-right" dir="rtl">
                      عرض جميع تحليلاتك، وإضافة ملاحظات بحثية، ووضع علامات على الإدخالات، وتصدير البيانات كـ JSON أو CSV للتحليل الخارجي.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-semibold mb-2">Key Values</h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-2">
                      <li><strong>Hot/Cold:</strong> Ranges from −4 (extremely cold) to +4 (extremely hot)</li>
                      <li><strong>Moist/Dry:</strong> Ranges from −4 (extremely dry) to +4 (extremely moist)</li>
                      <li><strong>Distance from Ideal:</strong> Measure of imbalance; lower is more balanced</li>
                    </ul>
                  </section>

                  <section>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Keyboard className="h-4 w-4" />
                      Keyboard Shortcuts
                    </h3>
                    <div className="space-y-1 text-muted-foreground">
                      {KEYBOARD_SHORTCUTS_HELP.map((shortcut) => (
                        <div key={shortcut.key} className="flex justify-between">
                          <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{shortcut.key}</span>
                          <span className="text-xs">{shortcut.description}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-muted/30 p-4 rounded">
                    <p className="text-xs text-muted-foreground italic">
                      <strong>Disclaimer:</strong> This tool is a computational reconstruction of medieval alchemical theory for research and educational purposes. Results should be interpreted as historical and analytical exercises, not as physical or medical fact.
                    </p>
                  </section>
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>
          <p className="text-base text-center text-muted-foreground mt-2" lang="en">
            Alchemical Letter Balance Analysis – Research Console
          </p>
          <p className="text-sm text-center text-muted-foreground mt-1" lang="en">
            Computational reconstruction of Jabirian theory for research purposes
          </p>
        </header>

        <div className="flex justify-center mb-6">
          <StatusBadge 
            isDemo={isDemo || (analysisResult?.source === 'demo')}
            systemName={selectedSystem}
            lastAnalysis={lastAnalysis}
          />
        </div>

        <main className="space-y-6">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          )}

          {error && !isLoading && !isDemo && (
            <Alert variant="destructive" role="alert">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle lang="en">Error Loading Letter Systems</AlertTitle>
              <AlertDescription className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <span lang="en">{error}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => reload()}
                  className="ml-auto"
                  aria-label="Retry loading letter systems"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && systems.length === 0 && !isDemo && (
            <Alert role="alert">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle lang="en">No Letter Systems Available</AlertTitle>
              <AlertDescription lang="en">
                No letter systems could be loaded from the API. Please check that the server is
                running and try again.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && systems.length > 0 && (
            <>
              <div role="tablist" className="flex gap-2 border-b">
                <button
                  role="tab"
                  aria-selected={activeTab === 'single'}
                  aria-controls="single-panel"
                  onClick={() => setActiveTab('single')}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'single'
                      ? 'border-primary text-primary font-semibold'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Beaker className="h-4 w-4" />
                  <span>Single Analysis</span>
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === 'compare'}
                  aria-controls="compare-panel"
                  onClick={() => setActiveTab('compare')}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'compare'
                      ? 'border-primary text-primary font-semibold'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <GitCompare className="h-4 w-4" />
                  <span>Compare</span>
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === 'history'}
                  aria-controls="history-panel"
                  onClick={() => setActiveTab('history')}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'history'
                      ? 'border-primary text-primary font-semibold'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <HistoryIcon className="h-4 w-4" />
                  <span>History & Notes</span>
                  {records.length > 0 && (
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                      {records.length}
                    </span>
                  )}
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === 'workstation'}
                  aria-controls="workstation-panel"
                  onClick={() => setActiveTab('workstation')}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'workstation'
                      ? 'border-primary text-primary font-semibold'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Microscope className="h-4 w-4" />
                  <span>Research Workstation</span>
                </button>
              </div>

              <div role="tabpanel" id="single-panel" hidden={activeTab !== 'single'}>
                {activeTab === 'single' && (
                  <Tabs value={singleAnalysisView} onValueChange={(v) => setSingleAnalysisView(v as SingleAnalysisView)}>
                    <TabsList className="grid w-full max-w-md grid-cols-2 mb-4">
                      <TabsTrigger value="single-form">
                        <Beaker className="h-4 w-4 mr-2" />
                        Single Analysis
                      </TabsTrigger>
                      <TabsTrigger value="cipher-workspace">
                        <Grid3x3 className="h-4 w-4 mr-2" />
                        Cipher Workspace
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="single-form">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="order-1">
                          <AnalysisForm
                            letterSystems={systems}
                            onResultsReceived={handleResultsReceived}
                          />
                        </div>

                        <div className="order-2">
                          {analysisResult ? (
                            <div className="space-y-4">
                              <ResultsPanel result={analysisResult} />
                              {analysisResult.letter_analysis && analysisResult.letter_analysis.length > 0 && (
                                <LetterInspector
                                  name={analysisResult.substance_name}
                                  letterAnalysis={analysisResult.letter_analysis}
                                  systemId={analysisResult.system}
                                />
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center justify-center h-full min-h-[400px] border-2 border-dashed border-muted rounded-lg">
                              <div className="text-center space-y-3 p-8">
                                <FlaskConical className="h-12 w-12 text-muted-foreground mx-auto" />
                                <p className="text-lg font-medium text-muted-foreground" lang="en">
                                  No analysis yet
                                </p>
                                <p className="text-sm text-muted-foreground font-arabic" dir="rtl" lang="ar">
                                  لم تقم بأي تحليل بعد
                                </p>
                                <p className="text-xs text-muted-foreground max-w-xs mx-auto" lang="en">
                                  Enter a substance name and select a system to begin your analysis
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="cipher-workspace">
                      <CipherWorkspace
                        letterSystems={systems}
                        onOpenInSingleAnalysis={handleOpenInSingleAnalysis}
                      />
                    </TabsContent>
                  </Tabs>
                )}
              </div>

              <div role="tabpanel" id="compare-panel" hidden={activeTab !== 'compare'}>
                {activeTab === 'compare' && (
                  <ComparePanel letterSystems={systems} />
                )}
              </div>

              <div role="tabpanel" id="history-panel" hidden={activeTab !== 'history'}>
                {activeTab === 'history' && (
                  <HistoryPanelEnhanced
                    records={records}
                    letterSystems={systems}
                    onUpdateNotes={updateNotes}
                    onUpdateTags={updateTags}
                    onClearHistory={clearHistory}
                    onExportSuccess={(msg: string) => showToast(msg, 'success')}
                    onExportError={(msg: string) => showToast(msg, 'error')}
                  />
                )}
              </div>

              <div role="tabpanel" id="workstation-panel" hidden={activeTab !== 'workstation'}>
                {activeTab === 'workstation' && (
                  <ResearchWorkstationTab
                    records={records}
                    letterSystems={systems}
                  />
                )}
              </div>
            </>
          )}
        </main>

        <footer className="mt-12 text-center text-sm text-muted-foreground" lang="en">
          <p>Traditional alchemical analysis based on Jabirian letter balance theory</p>
          <p className="mt-1 text-xs">This is an analytical reconstruction of historical theory for research purposes only</p>
        </footer>
      </div>
      
      <GlossaryDrawer open={glossaryOpen} onOpenChange={setGlossaryOpen} />
      <OnboardingTour isOpen={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}
