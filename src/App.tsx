import { useState } from 'react';
import { AnalysisForm } from '@/components/AnalysisForm';
import { ResultsPanel } from '@/components/ResultsPanel';
import { StatusBadge } from '@/components/StatusBadge';
import { useLetterSystems } from '@/hooks/useLetterSystems';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, FlaskConical, RefreshCw } from 'lucide-react';
import type { LetterBalanceResponse } from '@/types/api';

function App() {
  const { systems, isLoading, isDemo, error, reload } = useLetterSystems();
  const [analysisResult, setAnalysisResult] = useState<LetterBalanceResponse | null>(null);

  const handleResultsReceived = (result: LetterBalanceResponse) => {
    setAnalysisResult(result);
  };

  const selectedSystem = systems.length > 0 ? systems[0].name : undefined;
  const lastAnalysis = analysisResult?.substance_name;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <header className="mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FlaskConical className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-arabic" dir="rtl" lang="ar">
              مختبر ميزان الحروف – عقل جابر
            </h1>
          </div>
          <p className="text-base text-center text-muted-foreground mt-2" lang="en">
            Alchemical Letter Balance Analysis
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="order-1">
                <AnalysisForm
                  letterSystems={systems}
                  onResultsReceived={handleResultsReceived}
                />
              </div>

              <div className="order-2">
                {analysisResult ? (
                  <ResultsPanel result={analysisResult} />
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
          )}
        </main>

        <footer className="mt-12 text-center text-sm text-muted-foreground" lang="en">
          <p>Traditional alchemical analysis based on Jabirian letter balance theory</p>
          <p className="mt-1 text-xs">This is an analytical reconstruction of historical theory for research purposes only</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
