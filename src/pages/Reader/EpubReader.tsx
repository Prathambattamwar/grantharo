import { useCallback, useEffect, useRef, useState } from 'react';
import ePub from 'epubjs';
import { ArrowLeft, ChevronLeft, ChevronRight, Bookmark, Type, Mic, Maximize, Highlighter, PenLine } from 'lucide-react';
import type { Book, Annotation } from '@/types';
import { useAppStore } from '@/lib/store';
import { resolveBookAsset } from '@/lib/bookFiles';
import { speak, stop, isSupported, subscribe } from '@/lib/tts';

type Rendition = any;

export function EpubReader({ book, onBack }: { book: Book; onBack: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<Rendition>(null);
  const [rendition, setRendition] = useState<Rendition>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(1);
  const [progress, setProgress] = useState(book.progress ?? 0);
  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia'>('sepia');
  const [selectedText, setSelectedText] = useState('');
  const [selectionCfi, setSelectionCfi] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [error, setError] = useState('');
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const { annotations, addAnnotation, updateBook } = useAppStore();
  const bookAnnotations = annotations.filter((item) => item.bookId === book.id);

  const applyAppearance = useCallback((target: Rendition) => {
    if (!target) return;
    try {
      target.themes?.register('grantharo-custom', {
        body: {
          color: theme === 'dark' ? '#eee8df' : '#342d26',
          background: theme === 'dark' ? '#211f1c' : theme === 'sepia' ? '#f3ead7' : '#fffefa',
          'font-family': 'Georgia, serif',
          'line-height': '1.75',
        },
      });
      target.themes?.select('grantharo-custom');
      target.fontSize(String(fontSize) + 'px');
    } catch (reason) {
      console.warn('Unable to apply all EPUB appearance settings', reason);
    }
  }, [fontSize, theme]);

  useEffect(() => {
    let cancelled = false;
    let releaseAsset: () => void = () => undefined;
    let instance: any;
    let view: Rendition;

    const open = async () => {
      try {
        setError('');
        const asset = await resolveBookAsset(book.id, book.path);
        releaseAsset = asset.release;
        if (cancelled) { releaseAsset(); return; }

        instance = (ePub as any)(asset.url);
        await instance.ready;
        if (cancelled || !containerRef.current) return;

        view = instance.renderTo(containerRef.current, {
          width: '100%',
          height: '100%',
          flow: 'paginated',
          spread: 'auto',
          allowScriptedContent: false,
        });
        renditionRef.current = view;
        setRendition(view);
        applyAppearance(view);
        await view.display(book.lastPosition?.cfi || undefined);

        view.on('relocated', (location: any) => {
          const current = location.start?.index ?? 1;
          const endIndex = location.end?.index ?? 1;
          const percentage = Math.max(0, Math.min(100, Math.round((current / Math.max(endIndex, 1)) * 100)));
          setPage(current);
          setTotal(endIndex);
          setProgress(percentage);
          void updateBook(book.id, {
            progress: percentage,
            status: percentage >= 100 ? 'finished' : 'reading',
            lastReadAt: new Date().toISOString(),
            lastPosition: { cfi: location.start?.cfi, page: current, chapter: location.start?.href },
          });
        });

        view.on('selected', (cfi: string, contents: any) => {
          const text = contents?.window?.getSelection?.()?.toString?.().trim() ?? '';
          if (text) {
            setSelectedText(text);
            setSelectionCfi(cfi);
          }
        });
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to open this EPUB file.');
      }
    };

    void open();
    return () => {
      cancelled = true;
      view?.destroy?.();
      instance?.destroy?.();
      renditionRef.current = null;
      releaseAsset();
    };
  }, [book.id, book.path, book.lastPosition?.cfi, updateBook, applyAppearance]);

  useEffect(() => { applyAppearance(rendition); }, [rendition, applyAppearance]);

  useEffect(() => {
    if (!isSupported()) return;
    return subscribe((state) => setTtsPlaying(state === 'playing'));
  }, []);

  const saveAnnotation = async (type: 'highlight' | 'note' | 'bookmark', color?: string) => {
    const excerpt = type === 'bookmark' ? 'Bookmark' : selectedText;
    if (type !== 'bookmark' && !excerpt) return;
    const now = new Date().toISOString();
    const annotation: Annotation = {
      id: crypto.randomUUID(),
      bookId: book.id,
      type,
      color,
      note: type === 'note' ? noteDraft.trim() : undefined,
      location: { cfi: selectionCfi || book.lastPosition?.cfi, page },
      excerpt,
      createdAt: now,
      updatedAt: now,
    };
    await addAnnotation(annotation);
    setSelectedText('');
    setSelectionCfi('');
    setNoteDraft('');
    setShowNote(false);
  };

  const move = (direction: 'previous' | 'next') => {
    if (direction === 'previous') void renditionRef.current?.prev();
    else void renditionRef.current?.next();
  };

  const toggleTts = () => {
    if (ttsPlaying) { stop(); return; }
    const text = renditionRef.current?.getContents?.()
      ?.map((content: any) => content.document?.body?.innerText ?? '')
      .join('\\n\\n') ?? '';
    if (text.trim()) speak(text, { rate: 1 });
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background text-text">
      <header className="flex min-h-16 items-center justify-between gap-2 border-b border-border bg-surface px-3 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button className="btn-ghost" onClick={onBack} aria-label="Back to library"><ArrowLeft size={18} /></button>
          <div className="min-w-0">
            <div className="truncate font-semibold">{book.title}</div>
            <div className="truncate text-xs text-muted">{book.author} · EPUB</div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button className="btn-ghost" onClick={() => move('previous')} aria-label="Previous page"><ChevronLeft size={18} /></button>
          <button className="btn-ghost" onClick={() => move('next')} aria-label="Next page"><ChevronRight size={18} /></button>
          <button className="btn-ghost" onClick={() => setFontSize((value) => Math.max(12, value - 1))} aria-label="Decrease font size"><Type size={17} />−</button>
          <span className="hidden min-w-7 text-center text-xs text-muted sm:inline">{fontSize}</span>
          <button className="btn-ghost" onClick={() => setFontSize((value) => Math.min(36, value + 1))} aria-label="Increase font size">+</button>
          <button className="btn-ghost" onClick={() => setTheme((value) => value === 'sepia' ? 'light' : value === 'light' ? 'dark' : 'sepia')} aria-label="Change reading theme">◐</button>
          <button className="btn-ghost" onClick={toggleTts} aria-label={ttsPlaying ? 'Stop read aloud' : 'Read aloud'}><Mic size={17} /></button>
          <button className="btn-ghost" onClick={() => document.fullscreenElement ? document.exitFullscreen() : containerRef.current?.requestFullscreen()} aria-label="Toggle fullscreen"><Maximize size={17} /></button>
          <button className="btn-ghost" onClick={() => void saveAnnotation('bookmark')} aria-label="Add bookmark"><Bookmark size={17} /></button>
        </div>
      </header>

      {error && <div role="alert" className="border-b border-border bg-surface px-4 py-2 text-sm text-accent">{error}</div>}

      <div className="flex min-h-0 flex-1">
        <main className="relative min-w-0 flex-1 bg-surface">
          <div ref={containerRef} className="absolute inset-0 h-full w-full" />
          {selectedText && (
            <div className="absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100%-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-xl border border-border bg-background p-3 shadow-lg">
              <span className="max-w-48 truncate text-xs text-muted">{selectedText}</span>
              <button className="btn-ghost gap-1" onClick={() => void saveAnnotation('highlight', '#E9C46A')}><Highlighter size={15} /> Highlight</button>
              <button className="btn-ghost gap-1" onClick={() => setShowNote(true)}><PenLine size={15} /> Note</button>
              <button className="btn-ghost" onClick={() => { setSelectedText(''); setSelectionCfi(''); }}>×</button>
            </div>
          )}
          {showNote && (
            <div className="absolute bottom-20 left-1/2 z-30 w-[min(420px,calc(100%-24px))] -translate-x-1/2 rounded-xl border border-border bg-background p-4 shadow-lg">
              <label className="mb-2 block text-sm font-medium">Add a note to this passage</label>
              <textarea className="input min-h-24" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Write your note…" />
              <div className="mt-3 flex justify-end gap-2">
                <button className="btn-ghost" onClick={() => setShowNote(false)}>Cancel</button>
                <button className="btn-primary" onClick={() => void saveAnnotation('note')}>Save note</button>
              </div>
            </div>
          )}
        </main>
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-background p-4 xl:block">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Notebook</h2>
            <span className="text-xs text-muted">{bookAnnotations.length}</span>
          </div>
          {bookAnnotations.length ? bookAnnotations.slice().reverse().map((item) => (
            <article key={item.id} className="mb-3 border-b border-border pb-3">
              <div className="mb-1 flex items-center gap-2 text-[10px] uppercase tracking-wide text-muted">
                <span>{item.type}</span>{item.location.page ? <span>· page {item.location.page}</span> : null}
              </div>
              <p className="text-xs leading-5 text-text">{item.excerpt}</p>
              {item.note && <p className="mt-1 text-xs leading-5 text-muted">{item.note}</p>}
            </article>
          )) : <p className="text-xs leading-5 text-muted">Select a passage to create a highlight or note. Bookmarks appear here too.</p>}
        </aside>
      </div>

      <footer className="flex h-11 items-center gap-3 border-t border-border bg-surface px-4 text-xs text-muted">
        <span>{page} / {total}</span>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-border"><div className="h-full bg-accent" style={{ width: progress + '%' }} /></div>
        <span>{progress}%</span>
      </footer>
    </div>
  );
}
