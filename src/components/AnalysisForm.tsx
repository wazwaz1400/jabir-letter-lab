import { useState, FormEvent, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, Info } from 'lucide-react';
import { analyzeSubstance, JabirAPIError } from '@/api/jabirClient';
import type { LetterBalanceResponse, LetterSystem } from '@/types/api';

interface AnalysisFormProps {
  letterSystems: LetterSystem[];
  onResultsReceived: (result: LetterBalanceResponse) => void;
}

const ARABIC_REGEX = /[\u0600-\u06FF]/;

const EXAMPLE_SUBSTANCES = [
  { name: 'ذهب', label: 'Gold' },
  { name: 'زئبق', label: 'Mercury' },
  { name: 'كبريت', label: 'Sulfur' },
];

export function AnalysisForm({ letterSystems, onResultsReceived }: AnalysisFormProps) {
  const [substanceName, setSubstanceName] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const handleSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    
    setError(null);
    setWarning(null);
    setIsSubmitting(true);

    const trimmedName = substanceName.trim();

    if (!trimmedName) {
      setError('Substance name cannot be empty');
      setIsSubmitting(false);
      return;
    }

    if (!selectedSystem) {
      setError('Please select a letter system');
      setIsSubmitting(false);
      return;
    }

    if (!ARABIC_REGEX.test(trimmedName)) {
      setWarning('Note: The input contains no Arabic letters. Results may not be meaningful.');
    }

    try {
      const result = await analyzeSubstance(trimmedName, selectedSystem);
      onResultsReceived(result);
      setError(null);
    } catch (err) {
      if (err instanceof JabirAPIError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExampleClick = async (exampleName: string) => {
    setSubstanceName(exampleName);
    if (selectedSystem) {
      setError(null);
      setWarning(null);
      setIsSubmitting(true);

      try {
        const result = await analyzeSubstance(exampleName, selectedSystem);
        onResultsReceived(result);
        setError(null);
      } catch (err) {
        if (err instanceof JabirAPIError) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred. Please try again.');
        }
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isSubmitting) {
      handleSubmit();
    }
  };

  const isFormValid = substanceName.trim() !== '' && selectedSystem !== '';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl" lang="en">Substance Analysis</CardTitle>
        <CardDescription lang="en">
          Enter an Arabic substance name and select a letter system to analyze its alchemical balance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="substance-name" lang="en">
              Substance Name <span className="text-muted-foreground font-arabic" dir="rtl" lang="ar">(اسم المادة)</span>
            </Label>
            <div dir="rtl" lang="ar">
              <Input
                id="substance-name"
                type="text"
                value={substanceName}
                onChange={(e) => setSubstanceName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="أدخل اسم المادة"
                required
                disabled={isSubmitting}
                className="font-arabic text-base"
                aria-label="Arabic substance name input"
                autoComplete="off"
              />
            </div>
            <p className="text-xs text-muted-foreground" lang="en">
              Enter the Arabic name of the substance you wish to analyze
            </p>
            
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs text-muted-foreground self-center" lang="en">Quick examples:</span>
              {EXAMPLE_SUBSTANCES.map((example) => (
                <Button
                  key={example.name}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleExampleClick(example.name)}
                  disabled={isSubmitting || !selectedSystem}
                  className="font-arabic text-sm h-8"
                  dir="rtl"
                  lang="ar"
                >
                  {example.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="letter-system" lang="en">Letter System</Label>
            <Select
              value={selectedSystem}
              onValueChange={setSelectedSystem}
              disabled={isSubmitting || letterSystems.length === 0}
              required
            >
              <SelectTrigger id="letter-system" aria-label="Letter system selection">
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
            {selectedSystem && (
              <p className="text-xs text-muted-foreground" lang="en">
                {letterSystems.find(s => s.id === selectedSystem)?.description}
              </p>
            )}
          </div>

          {warning && (
            <Alert className="animate-in slide-in-from-top-1 duration-200">
              <Info className="h-4 w-4" />
              <AlertDescription lang="en">{warning}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="animate-in slide-in-from-top-1 duration-200" role="alert">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription lang="en">{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={!isFormValid || isSubmitting}
            size="lg"
            aria-label="Analyze substance balance"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                <span lang="en">Analyzing...</span>
              </>
            ) : (
              <span lang="en">Analyze Balance</span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
