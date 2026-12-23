import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import type { Book } from '@/types';
import { Search, Filter, LayoutGrid, LayoutList, Plus, Book as LucideBook } from 'lucide-react';

export function Library({ books, onOpenBook }: { books: Book[]; onOpenBook: (b: Book | null) => void }) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'reading' | 'finished' | 'archived'>('all');

  const { addBook } = useAppStore();

  const filtered = books.filter((b) => {
    const matchesQuery =
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      b.author.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleImport = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.epub,.pdf,.mobi,.azw3,.fb2,.cbz,.txt,.html,.md';
    input.onchange = async (e) => {
      const target = e.target as HTMLInputElement | null;
      const files = target?.files ? Array.from(target.files) : [];
      for (const file of files) {
        const book: Book = {
          id: crypto.randomUUID(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          author: 'Unknown',
          format: ((file.name.split('.').pop() as string) || 'epub') as Book['format'],
          path: URL.createObjectURL(file),
          size: file.size,
          progress: 0,
          status: 'unread',
          tags: [],
          collections: [],
          isFavorite: false,
          addedAt: new Date().toISOString(),
        };
        await addBook(book);
      }
    };
    input.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <LucideBook size={24} className="text-accent" />
          <h1 className="text-2xl font-serif font-bold text-text tracking-tight">My Library</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost" onClick={handleImport} title="Import books">
            <Plus size={18} /> Import
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search title, author, tags…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-muted" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="input bg-background"
          >
            <option value="all">All status</option>
            <option value="unread">Unread</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <button
          onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
          className="btn-ghost"
          title={`Switch to ${view === 'grid' ? 'list' : 'grid'} view`}
        >
          {view === 'grid' ? <LayoutList size={18} /> : <LayoutGrid size={18} />}
        </button>
      </div>

      <div className={`${view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4' : 'space-y-2'}`}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted">
            <LucideBook size={48} className="opacity-30 mb-3" />
            <p>No books found</p>
            {query && <button className="mt-2 text-xs text-accent hover:underline">Clear search</button>}
          </div>
        ) : (
          filtered.map((book) => (
            <div
              key={book.id}
              onClick={() => onOpenBook(book)}
              className={view === 'grid' ? 'book-card cursor-pointer' : 'book-card flex items-center justify-between cursor-pointer'}
            >
              <div className="flex-1">
                <div className="text-text font-medium">{book.title}</div>
                <div className="text-muted text-xs">{book.author}</div>
                <div className="flex items-center gap-1 mt-1">
                  <span className="px-2 py-0.5 rounded text-[10px] border border-border text-muted">{book.format.toUpperCase()}</span>
                  <span className="text-xs text-muted">{Math.round(book.size / 1024)} KB</span>
                </div>
              </div>
              <div className="text-right text-xs text-muted">
                {book.progress}% complete
              </div>
            </div>
          ))
        )}
      </div>

      <div className="text-xs text-muted text-center">
        {filtered.length} of {books.length} books
      </div>
    </div>
  );
}
