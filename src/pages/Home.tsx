import { useState } from 'react';
import { BookOpen, Clock, CheckCircle2, Star, BookMarked, Plus, Activity, FileText } from 'lucide-react';
import type { Book } from '@/types';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';

const READING_GOAL_BOOKS = 4;

export function Home({ books }: { books: Book[] }) {
  const { addBook, annotations, readingSessions } = useAppStore();
  const [importing, setImporting] = useState(false);

  // --- Quick Import: pick EPUB/PDF/etc. files and add them to the store ---

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.epub,.pdf,.mobi,.azw3,.fb2,.cbz,.txt,.html,.md';
    input.className = 'hidden';
    input.onchange = async (e) => {
      const target = e.target as HTMLInputElement | null;
      const files = target?.files ? Array.from(target.files) : [];
      if (files.length === 0) return;
      setImporting(true);
      try {
        for (const file of files) {
          const book: Book = {
            id: crypto.randomUUID(),
            title: file.name.replace(/\.[^/.]+$/, '') || 'Untitled',
            author: 'Unknown',
            format: (((file.name.split('.').pop() as string) || 'epub') as Book['format']),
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
      } finally {
        setImporting(false);
      }
    };
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  };

  // --- Reading goals computed from readingSessions in the store ---

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthSessions = readingSessions.filter((s) => new Date(s.startedAt) >= startOfMonth);
  const booksReadThisMonth = new Set(monthSessions.map((s) => s.bookId)).size;
  const hoursRead = monthSessions.reduce((acc, s) => acc + s.durationSec, 0) / 3600;
  const goalProgress = Math.min(100, Math.round((booksReadThisMonth / READING_GOAL_BOOKS) * 100));

  // --- Recently created notes from annotations ---

  const notes = annotations
    .filter((a) => a.type === 'note')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const continueReading = books.filter((b) => b.status === 'reading').slice(0, 4);
  const recentlyAdded = books.slice(0, 4);
  const favorites = books.filter((b) => b.isFavorite).slice(0, 4);
  const finished = books.filter((b) => b.status === 'finished').slice(0, 4);

  const sections = [
    { title: 'Continue Reading', icon: BookOpen, books: continueReading },
    { title: 'Recently Added', icon: Clock, books: recentlyAdded },
    { title: 'Favourite Books', icon: Star, books: favorites },
    { title: 'Recently Finished', icon: CheckCircle2, books: finished },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-text tracking-tight">Home</h1>
          <p className="text-muted">Pick up where you left off or start something new.</p>
        </div>
        <button
          className="btn-primary hidden md:flex items-center gap-2"
          onClick={handleImport}
          disabled={importing}
        >
          <Plus size={18} />
          {importing ? 'Importing…' : 'Quick Import'}
        </button>
      </div>

      {/* Reading goals */}
      <section className="bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-6">
          <Activity size={20} className="text-accent" />
          <h2 className="font-semibold text-text">Reading Goals</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-background rounded-lg p-3">
            <div className="text-xs text-muted">Books read this month</div>
            <div className="text-2xl font-bold text-text">{booksReadThisMonth}</div>
          </div>
          <div className="bg-background rounded-lg p-3">
            <div className="text-xs text-muted">Hours read</div>
            <div className="text-2xl font-bold text-text">{hoursRead.toFixed(1)}</div>
          </div>
          <div className="bg-background rounded-lg p-3">
            <div className="text-xs text-muted">Goal target</div>
            <div className="text-2xl font-bold text-text">{READING_GOAL_BOOKS} books</div>
          </div>
          <div className="bg-background rounded-lg p-3">
            <div className="text-xs text-muted">Progress</div>
            <div className="text-2xl font-bold text-text">{goalProgress}%</div>
          </div>
        </div>
        <div className="w-full bg-border rounded-full h-2">
          <div className="bg-accent h-2 rounded-full transition-all duration-500" style={{ width: `${goalProgress}%` }} />
        </div>
        <p className="text-xs text-muted mt-2">{goalProgress}% toward {READING_GOAL_BOOKS} books this month</p>
      </section>

      <div className="md:col-span-4 space-y-4">
        <section className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={20} className="text-accent" />
            <h2 className="font-semibold text-text">Your library</h2>
          </div>
          <p className="text-muted text-sm mb-4">{books.length} books in your collection</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1 text-text">
              <Clock size={14} /> <span>{books.filter((b) => b.status === 'reading').length} reading</span>
            </div>
            <div className="flex items-center gap-1 text-text">
              <CheckCircle2 size={14} /> <span>{books.filter((b) => b.status === 'finished').length} finished</span>
            </div>
            <div className="flex items-center gap-1 text-text">
              <Star size={14} /> <span>{books.filter((b) => b.isFavorite).length} favorites</span>
            </div>
            <div className="flex items-center gap-1 text-text">
              <BookMarked size={14} /> <span>{books.length} total</span>
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <section key={section.title} className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <section.icon size={20} className="text-accent" />
                <h2 className="font-semibold text-text">{section.title}</h2>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {section.books.length > 0 ? (
                section.books.map((b) => (
                  <BookCard key={b.id} book={b} />
                ))
              ) : (
                <div className="flex items-center justify-center h-24 text-muted text-sm">
                  No books yet. Import your first EPUB or PDF to get started.
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Recently created notes */}
      <section className="bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={20} className="text-accent" />
          <h2 className="font-semibold text-text">Recently Created Notes</h2>
        </div>
        <div className="space-y-3">
          {notes.length > 0 ? (
            notes.map((note) => {
              const book = books.find((b) => b.id === note.bookId);
              return (
                <div key={note.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-text line-clamp-1">{note.note ?? note.excerpt}</div>
                    <div className="text-xs text-muted truncate">
                      {book ? book.title : 'Unknown book'} • {format(new Date(note.createdAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex items-center justify-center h-24 text-muted text-sm">
              No notes yet. Create your first note while reading.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function BookCard({ book }: { book: Book }) {
  const progress = book.progress || 0;
  return (
    <div className="book-card min-w-[150px]">
      <div className="relative h-24 mb-2 overflow-hidden rounded-lg bg-border flex items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center text-muted text-xs font-medium">
          {book.format.toUpperCase()}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-background/90 to-transparent flex items-center justify-center text-xs font-bold text-text">
          {progress}%
        </div>
      </div>
      <div className="line-clamp-2 text-text text-sm font-medium">{book.title}</div>
      <div className="text-muted text-xs line-clamp-1">{book.author}</div>
    </div>
  );
}
