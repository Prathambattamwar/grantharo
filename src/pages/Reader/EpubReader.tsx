import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import type { Book, Annotation } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { defineWord, type DictionaryEntry } from '@/lib/dictionary';
import { DictionaryResult } from '@/components/DictionaryResult';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Layout,
  Maximize,
  MoreHorizontal,
  Mic,
  PenTool,
  X,
} from 'lucide-react';
import { speak, stop, isSupported, subscribe } from '@/lib/tts';

// epubjs is JS-only; types are loose
declare const epub: any;

export function EpubReader({ book, onBack }: { book: Book; onBack: () => void }) {
  const {
    annotations,
    addAnnotation,
    removeAnnotation,
    updateBook,
    settings,
  } = useAppStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const [rendition, setRendition] = useState<any>(null);
  const [pageInfo, setPageInfo] = useState({ current: 1, total: 1 });
  const [progress, setProgress] = useState(0);
  const [fontSize] = useState(18);
  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia'>('sepia');
  const [showAnnotationToolbar, setShowAnnotationToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const [selectedText, setSelectedText] = useState('');
  const [definition, setDefinition] = useState<{ word: string; entry: DictionaryEntry } | null>(null);
  const [ttsPlaying, setTtsPlaying] = useState(false);

  const bookAnnotations = annotations.filter((a) => a.bookId === book.id);

  const applyTheme = useCallback((rend: any, t: string) => {
    if (!rend || !rend.themes) return;
    const themeMap: Record<string, string> = {
      light: 'default',
      dark: 'dark',
      sepia: 'sepia',
    };
    try {
      rend.themes.select(themeMap[t] || 'default');
    } catch (e) {
      // theme API may differ by epubjs version — ignore
    }
  }, []);

  const applyFontSize = useCallback((rend: any, size: number) => {
    if (!rend || !rend.fontSize) return;
    try {
      rend.fontSize(size);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    const ebook = epub(book.path);

    ebook.loaded.then(() => {
      const rend = ebook.renderTo(containerRef.current!, {
        width: '100%',
        height: '100%',
        ignoreClass: '.no-annotate',
      });
      setRendition(rend);

      applyTheme(rend, theme);
      applyFontSize(rend, fontSize);

      rend.display().then(() => {
        const loc = rend.location;
        const total = loc?.end?.index ?? 1;
        setPageInfo({ current: loc?.start?.index ?? 1, total });
        setProgress(0);
      });

      rend.on('relocated', (location: any) => {
        const current = location.start?.index ?? 1;
        const total = location.end?.index ?? 1;
        setPageInfo({ current, total });
        setProgress(Math.round((current / Math.max(total, 1)) * 100));
        if (book.id) {
          updateBook(book.id, { progress, status: 'reading' } as any);
        }
      });

      // Text selection for annotations
      const handleSelect = () => {
        try {
          const sel = rend.getContents().window.getSelection();
          if (sel && sel.toString().trim().length > 0) {
            setSelectedText(sel.toString().trim());
            const range = sel.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            setToolbarPosition({ x: rect.left, y: rect.top - 40 });
            setShowAnnotationToolbar(true);
          }
        } catch (e) {
          // selection API may not be ready
        }
      };

      rend.on('rendered', () => {
        try {
          const contents = rend.getContents();
          if (contents && contents.window) {
            contents.window.addEventListener('mouseup', handleSelect);
            contents.window.addEventListener('keyup', handleSelect);
          }
        } catch (e) {
          // ignore
        }
      });

      window.addEventListener('click', hideToolbar);
    });

    return () => {
      window.removeEventListener('click', hideToolbar);
      rendition?.destroy();
      ebook.destroy();
    };
  }, [book, theme, fontSize, applyTheme, applyFontSize, updateBook]);

  // TTS playback state
  useEffect(() => {
    if (!isSupported()) return;
    const unsub = subscribe((s) => setTtsPlaying(s === 'playing'));
    return unsub;
  }, []);

  const speakSelected = () => {
    if (!selectedText) return;
    speak(selectedText, { rate: 1 });
  };

  const toggleTts = () => {
    if (ttsPlaying) {
      stop();
    } else {
      speakSelected();
    }
  };

  // Dictionary lookup on text selection
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const word = selectedText.trim();
      if (!word || !settings.dictionary.enabled) {
        setDefinition(null);
        return;
      }
      const provider =
        settings.dictionary.provider === 'wiktionary' ? 'wiktionary' : 'offline';
      try {
        const entry = await defineWord(word, provider);
        if (!cancelled) setDefinition(entry ? { word, entry } : null);
      } catch {
        if (!cancelled) setDefinition(null);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [selectedText, settings.dictionary.enabled, settings.dictionary.provider]);

  const hideToolbar = () => {
    setShowAnnotationToolbar(false);
    setSelectedText('');
  };

  const handlePrev = () => rendition?.prev();
  const handleNext = () => rendition?.next();

  const toggleTheme = () => {
    const next: 'light' | 'dark' | 'sepia' =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'sepia' : 'light';
    setTheme(next);
    if (rendition) applyTheme(rendition, next);
  };

  const saveAnnotation = (type: 'highlight' | 'note', color?: string, note?: string) => {
    if (!selectedText) return;
    const ann: Annotation = {
      id: uuidv4(),
      bookId: book.id,
      type,
      color,
      note,
      location: { cfi: '', page: pageInfo.current },
      excerpt: selectedText,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addAnnotation(ann);
    hideToolbar();
  };

  const deleteAnnotation = (id: string) => {
    removeAnnotation(id);
    if (book.id) updateBook(book.id, {} as any);
  };

  return (
    <div className="flex flex-col h-full bg-background text-text">
      <header className="h-16 border-b border-border bg-surface/80 backdrop-blur flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-text font-semibold text-lg truncate">{book.title}</div>
            <div className="text-xs text-muted truncate">{book.author} • {book.format.toUpperCase()}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handlePrev} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Previous page">
            <ChevronLeft size={18} />
          </button>
          <button onClick={handleNext} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Next page">
            <ChevronRight size={18} />
          </button>
          <button onClick={toggleTheme} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Theme">
            <Layout size={18} />
          </button>
          <button
            onClick={toggleTts}
            className={`rounded-lg p-2 ${ttsPlaying ? 'bg-accent text-white' : 'text-muted hover:bg-surface hover:text-text'}`}
            title={ttsPlaying ? 'Stop reading aloud' : 'Read aloud'}
          >
            <Mic size={18} />
          </button>
          <button className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Fullscreen">
            <Maximize size={18} />
          </button>
          <button className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="More options">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </header>

      {/* Annotation toolbar (floating) */}
      {showAnnotationToolbar && selectedText && (
        <div
          ref={toolbarRef}
          className="fixed z-50 bg-surface border border-border rounded-lg shadow-lg p-2"
          style={{ left: toolbarPosition.x, top: toolbarPosition.y }}
        >
          <div className="flex gap-1">
            {['#FFFF00', '#FFB3BA', '#BAFFC9', '#BAE1FF'].map((color) => (
              <button
                key={color}
                onClick={() => saveAnnotation('highlight', color)}
                className={`w-6 h-6 rounded-sm border border-black/20`} style={{ backgroundColor: color }}
                title="Highlight"
              />
            ))}
            <button
              onClick={() => saveAnnotation('note')}
              className="w-6 h-6 rounded bg-accent text-white flex items-center justify-center text-xs"
              title="Add note"
            >
              <PenTool size={14} />
            </button>
            <button onClick={hideToolbar} className="w-6 h-6 rounded text-muted hover:text-text">
              <X size={14} />
            </button>
          </div>
          {selectedText && (
            <div className="mt-2 pt-2 border-t border-border/50 text-xs text-muted/80 italic">
              “{selectedText.slice(0, 60)}{selectedText.length > 60 ? '…' : ''}”
            </div>
          )}
          {definition && (
            <div className="mt-2 pt-2 border-t border-border/50">
              <DictionaryResult
                word={definition.word}
                entry={definition.entry}
                onClose={() => setDefinition(null)}
              />
            </div>
          )}
        </div>
      )}

      <div className="flex-1 relative overflow-hidden bg-surface">
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      </div>

      {/* Progress + navigation footer */}
      <div className="h-12 border-t border-border bg-surface flex items-center justify-between px-6 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-muted">{pageInfo.current}</span>
          <span className="text-muted/60">/</span>
          <span className="text-text">{pageInfo.total}</span>
        </div>
        <div className="flex-1 mx-4 h-1 bg-border/50 rounded overflow-hidden">
          <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
        <div className="text-muted">{progress}%</div>
      </div>

      {/* Annotations panel (right side on desktop) */}
      <div className="hidden md:flex md:w-80 border-l border-border bg-surface flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-text">Annotations</h3>
            <button onClick={() => {}} className="text-xs text-accent hover:underline">Bookmark all</button>
          </div>
          <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-140px)]">
            {bookAnnotations.length === 0 ? (
              <div className="text-center text-muted text-xs py-4">No annotations yet. Select text to highlight.</div>
            ) : (
              bookAnnotations.map((ann) => (
                <div key={ann.id} className="border-b border-border/50 pb-2 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    {ann.color && (
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ann.color }} />
                    )}
                    <span className="text-[11px] font-medium text-text truncate">{ann.excerpt.slice(0, 40)}</span>
                  </div>
                  {ann.note && (
                    <div className="text-[11px] text-muted/80 italic line-clamp-2">{ann.note}</div>
                  )}
                  <div className="flex justify-end mt-1">
                    <button onClick={() => deleteAnnotation(ann.id)} className="text-[10px] text-accent hover:underline px-1">
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
