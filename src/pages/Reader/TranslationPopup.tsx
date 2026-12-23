import { Copy, X } from 'lucide-react';
import type { TranslationResult } from '@/lib/translation';

interface TranslationPopupProps {
  onClose: () => void;
  result: TranslationResult;
}

export function TranslationPopup({ onClose, result }: TranslationPopupProps) {
  const handleCopy = async () => {
    if (!result.translatedText || result.translatedText === result.sourceText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
    } catch {
      // clipboard access may be denied
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 lg:p-8 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-text">Translation</h3>
          <button onClick={onClose} className="rounded p-1 text-muted hover:text-text hover:bg-surface/50">
            <X size={18} />
          </button>
        </div>

        <div className="mb-4">
          <div className="text-xs text-muted/70 uppercase tracking-wider mb-1">Original</div>
          <div className="text-text whitespace-pre-wrap break-words text-sm">{result.sourceText}</div>
        </div>

        <div className="border-t border-border/50 pt-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted/70 uppercase tracking-wider">
              Translation ({result.targetLang.toUpperCase()})
              {result.error ? ` · ${result.error}` : ''}
            </div>
            <button
              onClick={handleCopy}
              disabled={!result.translatedText || result.translatedText === result.sourceText}
              className="rounded text-xs text-accent underline underline-offset-4 hover:text-accent/80 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <Copy size={14} /> Copy
            </button>
          </div>
          <div className="text-accent font-medium whitespace-pre-wrap break-words text-sm bg-surface/50 rounded border border-border/30 p-3">
            {result.translatedText || result.sourceText}
          </div>
        </div>
      </div>
    </div>
  );
}
