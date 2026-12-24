import { useEffect, useState } from 'react';
import type { Book } from '@/types';
import { useAppStore } from '@/lib/store';
import { getBookFileRecord } from '@/lib/db';
import { ArrowLeft, Minus, Plus, Sun, Moon } from 'lucide-react';

export function TxtReader({ book, onBack }: { book: Book; onBack: () => void }) {
  const { settings, updateSettings, updateBook } = useAppStore();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getBookFileRecord(book.id)
      .then(async (record) => {
        if (!record) throw new Error('The original file is not stored on this device. Re-import it to continue reading.');
        let text = await record.blob.text();
        if (book.format === 'html') {
          const parsed = new DOMParser().parseFromString(text, 'text/html');
          text = parsed.body.textContent ?? '';
        }
        if (active) {
          setContent(text);
          setLoading(false);
          void updateBook(book.id, { status: 'reading', lastReadAt: new Date().toISOString() });
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : 'Unable to open this file.');
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, [book.id, book.format, updateBook]);

  const reading = settings.reading;
  const isDark = reading.theme === 'dark';
  const background = reading.customColors?.background ?? (isDark ? '#211f1c' : reading.theme === 'sepia' || reading.theme === 'warm-paper' ? '#f3ead7' : '#fffefa');
  const foreground = reading.customColors?.text ?? (isDark ? '#eee8df' : '#342d26');
  const fontFamily = reading.fontFamily === 'serif' ? 'Georgia, serif' : reading.fontFamily === 'monospace' ? 'ui-monospace, monospace' : 'system-ui, sans-serif';

  return (
    <div className="flex h-full min-h-0 flex-col bg-background text-text">
      <header className="flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={onBack} className="btn-ghost" aria-label="Back to library"><ArrowLeft size={18} /></button>
          <div className="min-w-0">
            <div className="truncate font-semibold text-text">{book.title}</div>
            <div className="truncate text-xs text-muted">{book.author} · {book.format.toUpperCase()}</div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button className="btn-ghost" aria-label="Decrease font size" onClick={() => void updateSettings({ reading: { ...reading, fontSize: Math.max(12, reading.fontSize - 1) } })}><Minus size={16} /></button>
          <span className="min-w-8 text-center text-xs text-muted">{reading.fontSize}</span>
          <button className="btn-ghost" aria-label="Increase font size" onClick={() => void updateSettings({ reading: { ...reading, fontSize: Math.min(36, reading.fontSize + 1) } })}><Plus size={16} /></button>
          <button className="btn-ghost" aria-label="Toggle light and dark theme" onClick={() => void updateSettings({ reading: { ...reading, theme: isDark ? 'sepia' : 'dark' } })}>{isDark ? <Sun size={16} /> : <Moon size={16} />}</button>
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto" style={{ backgroundColor: background, color: foreground }}>
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm opacity-70">Opening document…</div>
        ) : error ? (
          <div role="alert" className="mx-auto max-w-xl px-6 py-20 text-center">
            <h2 className="font-serif text-xl font-semibold">This book could not be opened</h2>
            <p className="mt-3 text-sm opacity-75">{error}</p>
          </div>
        ) : (
          <article className="mx-auto max-w-3xl px-6 py-12 md:px-12 md:py-16" style={{
            fontFamily,
            fontSize: reading.fontSize + 'px',
            fontWeight: reading.fontWeight,
            lineHeight: reading.lineHeight,
            letterSpacing: reading.letterSpacing + 'px',
            wordSpacing: reading.wordSpacing + 'px',
            textAlign: reading.textAlign,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}>
            {content}
          </article>
        )}
      </main>
    </div>
  );
}
