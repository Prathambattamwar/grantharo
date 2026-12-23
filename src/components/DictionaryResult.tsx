import { X } from 'lucide-react';
import type { DictionaryEntry } from '@/lib/dictionary';

export function DictionaryResult({
  word,
  entry,
  onClose,
}: {
  word: string;
  entry: DictionaryEntry | null;
  onClose: () => void;
}) {
  if (!entry) return null;

  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-text shadow-xl">
      <div className="flex items-center justify-between mb-1">
        <span className="font-semibold text-text">{word}</span>
        <span className="text-[10px] text-muted uppercase tracking-wider">
          {entry.source}
        </span>
        <button
          onClick={onClose}
          className="text-muted hover:text-text rounded p-1"
          aria-label="Close definition"
        >
          <X size={12} />
        </button>
      </div>

      {entry.phonetic && (
        <div className="text-xs text-muted/80 italic mb-1">{entry.phonetic}</div>
      )}
      {entry.partOfSpeech && (
        <div className="text-xs font-medium text-accent capitalize mb-1">
          {entry.partOfSpeech}
        </div>
      )}
      <p className="text-sm leading-relaxed mb-2">{entry.definition}</p>

      {entry.origin && (
        <div className="text-[10px] text-muted/70 mt-2">
          Origin: {entry.origin}
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {entry.synonyms.length > 0 && (
          <>
            <span className="text-[10px] text-muted/70 uppercase tracking-wider">Synonyms</span>
            {entry.synonyms.map((s) => (
              <span
                key={s}
                className="text-[10px] text-text/90 border border-border/60 rounded px-1.5 py-0.5 bg-surface/50"
              >
                {s}
              </span>
            ))}
          </>
        )}
        {entry.antonyms.length > 0 && (
          <>
            <span className="text-[10px] text-muted/70 uppercase tracking-wider ml-2">Antonyms</span>
            {entry.antonyms.map((a) => (
              <span
                key={a}
                className="text-[10px] text-text/90 border border-border/60 rounded px-1.5 py-0.5 bg-surface/50"
              >
                {a}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
