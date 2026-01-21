import { useState, useCallback } from 'react';
import { parseEmlFile } from '../services/emlParser';
import { resolveCidReferences, textToHtml } from '../services/cidResolver';
import type { ParsedEmail } from '../types/email';

interface UseEmlParserResult {
  email: ParsedEmail | null;
  processedHtml: string | null;
  isLoading: boolean;
  error: Error | null;
  parseFile: (file: File) => Promise<void>;
  reset: () => void;
}

export function useEmlParser(): UseEmlParserResult {
  const [email, setEmail] = useState<ParsedEmail | null>(null);
  const [processedHtml, setProcessedHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const parseFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const parsed = await parseEmlFile(file);
      setEmail(parsed);

      if (parsed.html) {
        const resolved = resolveCidReferences(parsed.html, parsed.attachments);
        setProcessedHtml(resolved);
      } else if (parsed.text) {
        setProcessedHtml(textToHtml(parsed.text));
      } else {
        setProcessedHtml(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to parse email'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setEmail(null);
    setProcessedHtml(null);
    setError(null);
  }, []);

  return { email, processedHtml, isLoading, error, parseFile, reset };
}
