import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { resolveBookAsset } from '@/lib/bookFiles';
import type { Book, Annotation } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { defineWord, type DictionaryEntry } from '@/lib/dictionary';
import { DictionaryResult } from '@/components/DictionaryResult';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize,
  MoreHorizontal,
  Mic,
  PenTool,
  X,
} from 'lucide-react';
import { speak, stop, isSupported, subscribe } from '@/lib/tts';

// Configure the PDF worker for pdfjs-dist v4
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url,
).toString();

export function PdfReader({ book, onBack }: { book: Book; onBack: () => void }) {
  const {
    annotations,
    addAnnotation,
    removeAnnotation,
    updateBook,
    settings,
  } = useAppStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [progress, setProgress] = useState(0);
  const [zoom, setZoom] = useState(1.2);
  const [rendering, setRendering] = useState(false);
  const [showAnnotationToolbar, setShowAnnotationToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const [selectedText, setSelectedText] = useState('');
  const [definition, setDefinition] = useState<{ word: string; entry: DictionaryEntry } | null>(null);
  const [ttsPlaying, setTtsPlaying] = useState(false);

  const bookAnnotations = annotations.filter((a) => a.bookId === book.id);

  const renderPage = useCallback((num: number) => {
    if (!pdfDoc || rendering) return;
    setRendering(true);
    pdfDoc.getPage(num).then((page: any) => {
      const viewport = page.getViewport({ scale: zoom });
      const canvas = canvasRef.current!;
      const context = canvas.getContext('2d')!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderTask = page.render({ canvasContext: context, viewport });
      renderTask.promise.then(() => {
        setRendering(false);
      });
    });
  }, [pdfDoc, zoom, rendering]);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: any;
    let releaseAsset: () => void = () => undefined;

    const openPdf = async () => {
      try {
        const asset = await resolveBookAsset(book.id, book.path);
        releaseAsset = asset.release;
        if (cancelled) { releaseAsset(); return; }
        loadingTask = pdfjsLib.getDocument(asset.url);
        const document = await loadingTask.promise;
        if (cancelled) return;
        setPdfDoc(document);
        setTotalPages(document.numPages);
        setPageNum(Math.max(1, Math.min(document.numPages, book.lastPosition?.page ?? 1)));
      } catch (reason) {
        console.error('Unable to open PDF', reason);
      }
    };

    void openPdf();
    return () => {
      cancelled = true;
      loadingTask?.destroy?.();
      releaseAsset();
    };
  }, [book.id, book.path, book.lastPosition?.page]);

  useEffect(() => {
    renderPage(pageNum);
    if (book.id && totalPages > 0) {
      const p = Math.round((pageNum / totalPages) * 100);
      setProgress(p);
      updateBook(book.id, { progress: p, status: p >= 100 ? 'finished' : 'reading', totalPages, lastReadAt: new Date().toISOString(), lastPosition: { page: pageNum } });
    }
  }, [pageNum, totalPages, book, updateBook]);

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

  const handlePrev = () => setPageNum((p) => Math.max(1, p - 1));
  const handleNext = () => setPageNum((p) => Math.min(totalPages, p + 1));
  const handleZoomIn = () => setZoom((z) => Math.min(3, z + 0.2));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, z - 0.2));
  const handlePageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= totalPages) setPageNum(val);
  };

  const handleSelect = (e: React.MouseEvent) => {
    try {
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) {
        setSelectedText(sel.toString().trim());
        setToolbarPosition({ x: e.clientX, y: e.clientY - 40 });
        setShowAnnotationToolbar(true);
      }
    } catch {
      // ignore
    }
  };

  const hideToolbar = () => {
    setShowAnnotationToolbar(false);
    setSelectedText('');
  };

  const saveAnnotation = (type: 'highlight' | 'note', color?: string, note?: string) => {
    if (!selectedText) return;
    const ann: Annotation = {
      id: uuidv4(),
      bookId: book.id,
      type,
      color,
      note,
      location: { page: pageNum },
      excerpt: selectedText,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addAnnotation(ann);
    hideToolbar();
  };

  const deleteAnnotation = (id: string) => {
    removeAnnotation(id);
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
            <div className="text-xs text-muted truncate">{book.author} • PDF • {Math.round(book.size / 1024)} KB</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handlePrev} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Previous page">
            <ChevronLeft size={18} />
          </button>
          <button onClick={handleNext} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Next page">
            <ChevronRight size={18} />
          </button>
          <button onClick={handleZoomOut} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Zoom out">−</button>
          <span className="text-xs text-muted w-8 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={handleZoomIn} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="Zoom in">+</button>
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
          onClick={(e) => e.stopPropagation()}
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

      <div className="flex-1 relative overflow-hidden bg-surface flex items-center justify-center p-4">
        <div className="relative w-full max-w-[900px]">
          <canvas
            ref={canvasRef}
            className="rounded-lg shadow-2xl border border-border/30 bg-background"
            onMouseUp={handleSelect}
          />
        </div>
      </div>

      {/* Page controls footer */}
      <div className="h-12 border-t border-border bg-surface flex items-center justify-between px-6 text-xs">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={pageNum}
            onChange={handlePageChange}
            className="w-12 text-center text-xs border border-border rounded px-1"
          />
          <span className="text-muted/60">/</span>
          <span className="text-text">{totalPages}</span>
        </div>
        <div className="flex-1 mx-4 h-1 bg-border/50 rounded overflow-hidden">
          <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
        <div className="text-muted">{progress}%</div>
      </div>

      {/* Annotations panel */}
      <div className="hidden md:flex md:w-80 border-l border-border bg-surface flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-text mb-3">Annotations</h3>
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
