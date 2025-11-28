import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ChevronDown, ChevronRight, Copy, Check, Code } from 'lucide-react';
import type { LetterBalanceResponse } from '@/types/api';

interface RawDataPanelProps {
  result: LetterBalanceResponse;
  title?: string;
}

export function RawDataPanel({ result, title = 'Raw API Response' }: RawDataPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(result, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy JSON:', error);
    }
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-muted">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </div>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" aria-label={isOpen ? 'Collapse' : 'Expand'}>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          </div>
          <CardDescription className="text-xs">
            Exact JSON payload from backend – for research and debugging
          </CardDescription>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-3">
            <Alert variant="default" className="bg-muted/50">
              <AlertDescription className="text-xs">
                This is the raw, unmodified response from the mawazin-lab API. 
                Use this to verify calculations, debug issues, or export data for external analysis.
              </AlertDescription>
            </Alert>

            <div className="relative">
              <pre className="p-4 bg-muted rounded-md overflow-auto max-h-96 text-xs font-mono border">
                <code>{jsonString}</code>
              </pre>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="absolute top-2 right-2"
                aria-label="Copy JSON to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copy JSON
                  </>
                )}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Source:</strong> {result.source || 'live'}</p>
              <p><strong>System:</strong> {result.system}</p>
              <p><strong>Letter count:</strong> {result.letter_count}</p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
