import { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import type { Book, Annotation } from '@/types';
import {
  Search,
  Filter,
  Notebook as NotebookIcon,
  Highlighter,
  Bookmark,
  PenTool,
  Trash2,
  Edit2,
  ChevronRight,
  X,
  BookOpen,
} from 'lucide-react';

type TypeFilter = 'all' | 'highlight' | 'note' | 'bookmark';

const TYPE_FILTERS: { key: TypeFilter; label: string; icon: React.ElementType }[] = [
  { key: 'all', label: 'All types', icon: NotebookIcon },
  { key: 'highlight', label: 'Highlights', icon: Highlighter },
  { key: 'note', label: 'Notes', icon: PenTool },
  { key: 'bookmark', label: 'Bookmarks', icon: Bookmark },
];

const TYPE_ICONS: Record<Annotation['type'], React.ElementType> = {
  highlight: Highlighter,
  note: PenTool,
  bookmark: Bookmark,
};

export function Notebook({ books, onOpenBook }: { books: Book[]; onOpenBook: (book: Book) => void }) {
  const { annotations, updateAnnotation, removeAnnotation } = useAppStore();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [colorFilter, setColorFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return annotations.filter((ann) => {
      if (typeFilter !== 'all' && ann.type !== typeFilter) return false;
      if (colorFilter === 'none') {
        if (ann.color) return false;
      } else if (colorFilter !== 'all' && ann.color !== colorFilter) return false;
      if (q && !ann.excerpt.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [annotations, typeFilter, colorFilter, query]);

  const colors = useMemo(() => {
    const set = new Set<string>();
    for (const ann of annotations) if (ann.color) set.add(ann.color);
    return [...set];
  }, [annotations]);

  const bookById = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);
  const bookOrder = useMemo(() => new Map(books.map((b, i) => [b.id, i])), [books]);

  const byBook = useMemo(() => {
    const map = new Map<string, Annotation[]>();
    for (const ann of filtered) {
      const list = map.get(ann.bookId);
      if (list) list.push(ann);
      else map.set(ann.bookId, [ann]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return map;
  }, [filtered]);

  const bookIds = useMemo(
    () =>
      [...byBook.keys()].sort((a, b) => {
        const ia = bookOrder.get(a) ?? Infinity;
        const ib = bookOrder.get(b) ?? Infinity;
        return ia - ib;
      }),
    [byBook, bookOrder]
  );

  const saveNote = async (id: string) => {
    await updateAnnotation(id, { note: draftNote, updatedAt: new Date().toISOString() });
    setEditingId(null);
  };

  const chip = (active: boolean, className: string) =>
    `btn-ghost text-xs font-medium rounded-lg flex items-center gap-1.5 ${active ? 'bg-accent text-white' : className}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <NotebookIcon size={24} className="text-accent" />
          <h1 className="text-2xl font-serif font-bold text-text tracking-tight">Notebook</h1>
        </div>
        <div className="text-muted text-sm">
          {filtered.length} annotation{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <div className="relative flex-1 w-80 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search excerpts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-10"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 min-w-[200px]">
          <span className="text-[10px] text-muted uppercase tracking-wider px-2">Type</span>
          {TYPE_FILTERS.map((f) => {
            const active = typeFilter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setTypeFilter(f.key)}
                className={chip(active, '')}
                aria-pressed={active}
              >
                <f.icon size={14} /> {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 min-w-[200px]">
          <Filter size={14} className="text-muted" />
          <span className="text-[10px] text-muted uppercase tracking-wider px-2">Color</span>
          <button
            key="all"
            onClick={() => setColorFilter('all')}
            className={chip(colorFilter === 'all', 'border border-border')}
            aria-pressed={colorFilter === 'all'}
          >
            All colors
          </button>
          <button
            key="none"
            onClick={() => setColorFilter('none')}
            className={chip(colorFilter === 'none', 'border border-border')}
            aria-pressed={colorFilter === 'none'}
          >
            No color
          </button>
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setColorFilter(color)}
              className="w-5 h-5 rounded-full border border-black/20"
              aria-label={color}
              aria-pressed={colorFilter === color}
              style={{
                backgroundColor: color,
                ...(colorFilter === color
                  ? { boxShadow: `0 0 0 2px var(--accent)` }
                  : {}),
              }}
            />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted">
          <NotebookIcon size={48} className="opacity-30 mb-3" />
          {annotations.length === 0 ? (
            <>
              <p>No annotations yet</p>
              <p className="text-xs mt-1">
                Highlight text or add notes while reading to collect them here.
              </p>
            </>
          ) : (
            <>
              <p>No annotations match your filters</p>
              {query && (
                <button
                  className="mt-2 text-xs text-accent hover:underline"
                  onClick={() => setQuery('')}
                >
                  Clear search
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {bookIds.map((bookId) => {
            const book = bookById.get(bookId);
            const anns = byBook.get(bookId)!;
            const known = !!book;
            return (
              <div key={bookId} className="bg-surface border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => known && onOpenBook(book!)}
                  >
                    <BookOpen size={20} className="text-accent" />
                    <div className="flex flex-col">
                      <div className="font-semibold text-text truncate">
                        {known ? book!.title : 'Unknown book'}
                      </div>
                      <div className="text-xs text-muted truncate">
                        {known ? book!.author : ''} • {anns.length} annotation{anns.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  {known && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenBook(book!);
                      }}
                      className="btn-ghost text-xs"
                      title="Open in reader"
                    >
                      <ChevronRight size={14} /> Open
                    </button>
                  )}
                </div>
                <div className="divide-y divide-border/60">
                  {anns.map((ann) => {
                    const AnnIcon = TYPE_ICONS[ann.type];
                    return (
                      <div key={ann.id} className="p-4">
                        {editingId === ann.id ? (
                          <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                            <textarea
                              value={draftNote}
                              onChange={(e) => setDraftNote(e.target.value)}
                              className="input w-full text-sm"
                              rows={3}
                              placeholder="Add a note…"
                              autoFocus
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setEditingId(null)}
                                className="btn-ghost text-xs"
                              >
                                Cancel
                              </button>
                              <button onClick={() => saveNote(ann.id)} className="btn-primary text-xs">
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-medium text-muted uppercase tracking-wider">
                                {ann.type}
                              </span>
                              <AnnIcon size={13} className="text-muted" />
                              {ann.color && (
                                <span
                                  className="w-2 h-2 rounded-full border border-white"
                                  style={{ backgroundColor: ann.color }}
                                />
                              )}
                              {ann.location.page && (
                                <span className="text-[10px] text-muted">
                                  p. {ann.location.page}
                                </span>
                              )}
                              <span className="ml-auto text-[10px] text-muted">
                                {new Date(ann.createdAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                            <div className="text-text text-sm italic">{ann.excerpt}</div>
                            {ann.note ? (
                              <div className="text-muted text-sm">{ann.note}</div>
                            ) : (
                              <div className="text-muted/60 text-xs italic">No note</div>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                              <button
                                onClick={() => {
                                  setEditingId(ann.id);
                                  setDraftNote(ann.note ?? '');
                                }}
                                className="text-xs text-accent hover:underline flex items-center gap-1"
                                title="Edit note"
                              >
                                <Edit2 size={12} /> Edit note
                              </button>
                              <button
                                onClick={() => removeAnnotation(ann.id)}
                                className="text-xs text-accent hover:underline flex items-center gap-1"
                                title="Delete annotation"
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
