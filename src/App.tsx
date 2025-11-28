import { useState } from 'react';
import { AnalysisForm } from '@/components/AnalysisForm';
import { ResultsPanel } from '@/components/ResultsPanel';
import { useLetterSystems } from '@/hooks/useLetterSystems';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, FlaskConical, RefreshCw } from 'lucide-react';
import type { LetterBalanceResponse } from '@/types/api';

function App() {
  const { systems, isLoading, error, refetch } = useLetterSystems();
  const [analysisResult, setAnalysisResult] = useState<LetterBalanceResponse | null>(null);

  const handleResultsReceived = (result: LetterBalanceResponse) => {
    setAnalysisResult(result);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FlaskConical className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-arabic" dir="rtl">
              مختبر ميزان الحروف – عقل جابر
            </h1>
          </div>
          <p className="text-base text-muted-foreground mt-2">
            Jabir Letter Lab - Alchemical Letter Balance Analysis
          </p>
        </header>

        <div className="space-y-6">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          )}

          {error && !isLoading && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error Loading Letter Systems</AlertTitle>
              <AlertDescription className="flex items-center justify-between">
                <span>{error}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  className="ml-4"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && systems.length === 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No Letter Systems Available</AlertTitle>
              <AlertDescription>
                No letter systems could be loaded from the API. Please check that the server is
                running and try again.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && systems.length > 0 && (
            <AnalysisForm
              letterSystems={systems}
              onResultsReceived={handleResultsReceived}
            />
          )}

          {analysisResult && (
            <ResultsPanel result={analysisResult} />
          )}
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>Traditional alchemical analysis based on Jabirian letter balance theory</p>
        </footer>
      </div>
    </div>
  );
}

export default App;