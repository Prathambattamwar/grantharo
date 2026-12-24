import { useMemo, useState } from 'react';
import {
  Search, Filter, LayoutGrid, LayoutList, Plus, Book as BookIcon,
  ArrowDownWideNarrow, X, LoaderCircle,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { createBookRecord } from '@/lib/bookFiles';
import type { Book } from '@/types';

type SortMode = 'recent' | 'title' | 'author' | 'progress';

export function Library({ books, onOpenBook }: {
  books: Book[];
  onOpenBook: (book: Book | null) => void;
}) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const { addBook } = useAppStore();

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = books.filter((book) => {
      const haystack = [book.title, book.author, book.publisher ?? '', ...(book.tags ?? [])].join(' ').toLowerCase();
      return (!term || haystack.includes(term)) && (statusFilter === 'all' || book.status === statusFilter);
    });
    return matches.sort((a, b) => {
      if (sortMode === 'title') return a.title.localeCompare(b.title);
      if (sortMode === 'author') return a.author.localeCompare(b.author);
      if (sortMode === 'progress') return b.progress - a.progress;
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });
  }, [books, query, statusFilter, sortMode]);

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.epub,.pdf,.mobi,.azw,.azw3,.fb2,.cbz,.txt,.html,.htm,.md,.markdown,.docx,.rtf';
    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      if (!files.length) return;
      setImporting(true);
      setImportMessage('');
      let imported = 0;
      let skipped = 0;
      const errors: string[] = [];
      try {
        for (const file of files) {
          const title = file.name.replace(/\.[^/.]+$/, '').toLowerCase();
          const duplicate = books.some((book) => book.title.toLowerCase() === title && book.size === file.size);
          if (duplicate) { skipped += 1; continue; }
          try {
            const record = await createBookRecord(file);
            await addBook(record);
            imported += 1;
          } catch (error) {
            errors.push(error instanceof Error ? error.message : String(error));
          }
        }
        const summary = 'Imported ' + imported + '; skipped ' + skipped + ' duplicate(s).';
        setImportMessage(errors.length ? summary + ' ' + errors[0] : summary);
      } finally {
        setImporting(false);
        input.value = '';
      }
    };
    input.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-accent">
            <BookIcon size={19} />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">Your collection</span>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text">My Library</h1>
          <p className="mt-1 text-sm text-muted">A quiet place for everything you want to read.</p>
        </div>
        <button className="btn-primary gap-2" onClick={handleImport} disabled={importing}>
          {importing ? <LoaderCircle size={17} className="animate-spin" /> : <Plus size={17} />}
          {importing ? 'Importing…' : 'Import books'}
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" placeholder="Search titles, authors, publishers, tags…" value={query}
            onChange={(event) => setQuery(event.target.value)} className="input pl-10" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={16} className="text-muted" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input w-auto min-w-32">
            <option value="all">All books</option>
            <option value="unread">Unread</option>
            <option value="reading">Currently reading</option>
            <option value="finished">Finished</option>
            <option value="archived">Archived</option>
          </select>
          <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)} className="input w-auto min-w-32" aria-label="Sort books">
            <option value="recent">Recently added</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
            <option value="progress">Progress</option>
          </select>
          <button className="btn-ghost" onClick={() => setView(view === 'grid' ? 'list' : 'grid')} title={view === 'grid' ? 'Switch to list' : 'Switch to grid'}>
            {view === 'grid' ? <LayoutList size={18} /> : <LayoutGrid size={18} />}
          </button>
        </div>
      </div>

      {importMessage && (
        <div role="status" className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted">
          <span>{importMessage}</span>
          <button onClick={() => setImportMessage('')} aria-label="Dismiss import message"><X size={15} /></button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/50 px-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background text-accent"><BookIcon size={27} strokeWidth={1.4} /></div>
          <h2 className="font-serif text-xl font-semibold text-text">{books.length ? 'No matching books' : 'Your library begins here'}</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            {books.length ? 'Try another search or filter, or clear the current search.' : 'Import an EPUB, PDF, or text document. Your book files are stored on this device.'}
          </p>
          <div className="mt-4 flex gap-2">
            {books.length > 0 && <button className="btn-ghost gap-1" onClick={() => { setQuery(''); setStatusFilter('all'); }}><X size={15} /> Clear filters</button>}
            <button className="btn-primary gap-2" onClick={handleImport}><Plus size={16} /> Import a book</button>
          </div>
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-2'}>
          {filtered.map((book) => (
            <button key={book.id} type="button" onClick={() => onOpenBook(book)}
              className={view === 'grid'
                ? 'group flex min-h-48 flex-col justify-between rounded-xl border border-border bg-surface p-5 text-left transition-colors hover:border-accent/60 hover:bg-surface/80'
                : 'group flex w-full items-center justify-between gap-4 rounded-lg border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-accent/60'}>
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-background text-[10px] font-semibold uppercase tracking-wider text-accent">{book.format}</div>
                <div className="min-w-0">
                  <div className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-text">{book.title}</div>
                  <div className="mt-1 truncate text-sm text-muted">{book.author || 'Unknown author'}</div>
                  {book.publisher && <div className="mt-1 truncate text-xs text-muted">{book.publisher}</div>}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3 text-xs text-muted">
                <span className="rounded-full border border-border px-2 py-1 uppercase">{book.status}</span>
                <span>{Math.round(book.progress)}% read</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent" style={{ width: Math.max(0, Math.min(100, book.progress)) + '%' }} /></div>
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{filtered.length} of {books.length} books</span>
        <span>Stored on this device</span>
      </div>
    </div>
  );
}
