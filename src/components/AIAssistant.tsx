import { useCallback, useState } from 'react';
import type { Book } from '@/types';
import { useAppStore } from '@/lib/store';
import { generateAnswer, chunkText, type AIProviderName, type TextChunk } from '@/lib/ai';
import { BookOpen, Send, Loader2, Copy, X, HelpCircle } from 'lucide-react';

export interface AIAssistantProps {
  book: Book | null;
  /** Raw book text (optional). When omitted, the assistant runs in stub mode. */
  bookText?: string;
  open: boolean;
  onClose: () => void;
}

export function AIAssistant({ book, bookText, open, onClose }: AIAssistantProps) {
  const settings = useAppStore((s) => s.settings);
  const enabled = settings.ai.enabled && settings.ai.provider !== 'none';
  const provider: AIProviderName = (settings.ai.provider as AIProviderName) ?? 'none';

  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [question, setQuestion] = useState('');
  const [sources, setSources] = useState<TextChunk[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = useCallback(async () => {
    if (!question.trim() || loading) return;
    const userText = question.trim();
    setQuestion('');
    setError(null);
    setLoading(true);
    const next: typeof messages = [...messages, { role: 'user', content: userText }];
    setMessages(next);
    try {
      const chunks = bookText ? chunkText(bookText) : [];
      const answer = await generateAnswer(chunks, userText, provider, settings.ai.apiKey ?? '');
      setMessages([...next, { role: 'assistant', content: answer.answer }]);
      setSources(answer.sources);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'AI request failed';
      setError(msg);
      setMessages([...next, { role: 'assistant', content: msg }]);
    } finally {
      setLoading(false);
    }
  }, [question, loading, bookText, messages, provider, settings.ai.apiKey]);

  const copySources = () => {
    navigator.clipboard.writeText(
      sources.map((s, i) => `[${i + 1}] (${s.chapter ?? 'passage'}${s.page ? `, p.${s.page}` : ''}) ${s.text}`).join('\n\n'),
    );
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Ask this book — AI reading assistant"
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-2xl max-h-[85vh] flex flex-col bg-surface border border-border rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <BookOpen size={20} className="text-accent" />
            <h3 className="font-semibold text-text">Ask this book</h3>
            {book && <span className="text-xs text-muted">{book.title}</span>}
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-surface/60 hover:text-text">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!enabled && (
            <div className="rounded-lg border border-border/50 bg-background/50 p-4 text-sm">
              <HelpCircle size={16} className="mr-2 text-accent" />
              <span className="text-text">AI reading assistant is disabled.</span>
              <span className="block text-xs text-muted mt-1">Turn on "Enable AI reading assistant" in Settings and add an API key to ask questions about this book.</span>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col gap-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`rounded-lg px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-accent text-white'
                    : 'bg-background border border-border text-text'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {error && (
            <div className="rounded-lg p-3 text-sm bg-[#F7E7E7] border border-[#E2B8B8] text-[#7F1D1D]">
              {error}
            </div>
          )}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <Loader2 className="w-4 h-4 animate-spin" /> Thinking…
            </div>
          )}
          {!enabled && messages.length === 0 && !loading && !error && null}
        </div>

        <div className="border-t border-border p-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask a question about this book…"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && ask()}
              disabled={!enabled || loading}
              className="input flex-1"
            />
            <button
              onClick={ask}
              disabled={!enabled || loading || !question.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-4"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send size={18} className="mr-2" />}
              Ask
            </button>
          </div>
          {sources.length > 0 && (
            <div className="mt-3">
              <button
                onClick={copySources}
                className="text-xs text-accent underline underline-offset-2 hover:opacity-80 flex items-center gap-1"
              >
                <Copy size={12} /> Copy sources
              </button>
              <div className="mt-2 space-y-1">
                {sources.map((s) => (
                  <div key={s.id} className="text-xs text-muted/80 truncate">
                    [{s.index}]{s.chapter ? ` ${s.chapter}` : ''}{s.page ? `, p.${s.page}` : ''}:{' '}
                    {s.text.slice(0, 120)}{s.text.length > 120 ? '…' : ''}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
