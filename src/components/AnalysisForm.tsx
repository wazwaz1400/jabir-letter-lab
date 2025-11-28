import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { analyzeLetterBalance, JabirAPIError } from '@/api/jabirClient';
import type { LetterBalanceResponse } from '@/types/api';

interface AnalysisFormProps {
  letterSystems: string[];
  onResultsReceived: (result: LetterBalanceResponse) => void;
}

export function AnalysisForm({ letterSystems, onResultsReceived }: AnalysisFormProps) {
  const [substanceName, setSubstanceName] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await analyzeLetterBalance({
        name: substanceName,
        system: selectedSystem,
      });
      
      onResultsReceived(result);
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

  const isFormValid = substanceName.trim() !== '' && selectedSystem !== '';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Substance Analysis</CardTitle>
        <CardDescription>
          Enter an Arabic substance name and select a letter system to analyze its alchemical balance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="substance-name">
              Substance Name <span className="text-muted-foreground">(Arabic)</span>
            </Label>
            <Input
              id="substance-name"
              type="text"
              dir="rtl"
              value={substanceName}
              onChange={(e) => setSubstanceName(e.target.value)}
              placeholder="أدخل اسم المادة"
              required
              disabled={isSubmitting}
              className="font-arabic text-base"
              aria-label="Arabic substance name input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="letter-system">Letter System</Label>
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
                  <SelectItem key={system} value={system}>
                    {system}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <Alert variant="destructive" className="animate-in slide-in-from-top-1 duration-200">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={!isFormValid || isSubmitting}
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Balance'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
