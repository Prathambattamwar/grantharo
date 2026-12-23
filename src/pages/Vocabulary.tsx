import { useCallback, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { putVocabulary } from '@/lib/db';
import { defineWord } from '@/lib/dictionary';
import type { Book, VocabularyWord } from '@/types';
import type { DictionaryEntry } from '@/lib/dictionary';
import { DictionaryResult } from '@/components/DictionaryResult';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';

export function Vocabulary({ books }: { books: Book[] }) {
  const {
    vocabulary,
    setVocabulary,
    addVocabulary,
    settings,
  } = useAppStore();
  const [query, setQuery] = useState('');
  const [bookFilter, setBookFilter] = useState<'all' | string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // 'Save word' dialog
  const [openAdd, setOpenAdd] = useState(false);
  const [lookupInput, setLookupInput] = useState('');
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [fields, setFields] = useState<{
    definition?: string;
    phonetic?: string;
    partOfSpeech?: string;
    synonyms?: string;
    antonyms?: string;
    origin?: string;
  }>({});

  const deck = useCallback(() => {
    const q = query.toLowerCase();
    return vocabulary.filter((w) => {
      const matchesQuery =
        !q ||
        w.word.toLowerCase().includes(q) ||
        (w.definition ?? '').toLowerCase().includes(q);
      const matchesBook = bookFilter === 'all' || w.bookId === bookFilter;
      const matchesFavorite = !favoritesOnly || w.isFavorite;
      return matchesQuery && matchesBook && matchesFavorite;
    });
  }, [vocabulary, query, bookFilter, favoritesOnly]);

  const safeIndex = Math.min(Math.max(reviewIndex, 0), deck().length - 1);
  const current = deck()[safeIndex];

  const bookLabel = (id?: string) => {
    if (!id) return '—';
    return books.find((b) => b.id === id)?.title ?? 'Unknown book';
  };

  const toggleFavorite = async (id: string) => {
    const word = vocabulary.find((w) => w.id === id);
    if (!word) return;
    const updated = { ...word, isFavorite: !word.isFavorite };
    await putVocabulary(updated);
    setVocabulary(vocabulary.map((w) => (w.id === id ? updated : w)));
  };

  const handleLookup = async () => {
    const word = lookupInput.trim();
    if (!word) return;
    setLookupLoading(true);
    setLookupError('');
    setEntry(null);
    try {
      const defined = await defineWord(word, settings.dictionary.provider as 'offline' | 'wiktionary' | undefined);
      if (!defined) throw new Error('No definition found');
      setEntry(defined);
      setLookupInput(defined.word);
    } catch (e) {
      setLookupError(e instanceof Error ? e.message : 'Lookup failed');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSave = async () => {
    const word = lookupInput.trim();
    if (!word) return;
    const synonyms = fields.synonyms
      ? fields.synonyms.split(',').map((s) => s.trim()).filter(Boolean)
      : entry?.synonyms ?? [];
    const antonyms = fields.antonyms
      ? fields.antonyms.split(',').map((s) => s.trim()).filter(Boolean)
      : entry?.antonyms ?? [];
    const w: VocabularyWord = {
      id: crypto.randomUUID(),
      word,
      definition: fields.definition ?? entry?.definition,
      phonetic: fields.phonetic ?? entry?.phonetic,
      partOfSpeech: fields.partOfSpeech ?? entry?.partOfSpeech,
      synonyms,
      antonyms,
      origin: fields.origin ?? entry?.origin,
      createdAt: new Date().toISOString(),
      isFavorite: false,
    };
    await addVocabulary(w);
    setOpenAdd(false);
    setEntry(null);
    setLookupError('');
    setLookupInput('');
    setFields({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-text tracking-tight">
            Vocabulary
          </h1>
          <p className="text-muted">
            {vocabulary.length} saved word{vocabulary.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setReviewMode(false);
              setFlipped(false);
            }}
            className={`btn-ghost ${!reviewMode ? 'bg-accent text-white' : ''}`}
            aria-pressed={!reviewMode}
          >
            List
          </button>
          <button
            onClick={() => {
              setReviewMode(true);
              setFlipped(false);
            }}
            className={`btn-ghost ${reviewMode ? 'bg-accent text-white' : ''}`}
            aria-pressed={reviewMode}
          >
            Review
          </button>
          <button className="btn-primary" onClick={() => setOpenAdd(true)}>
            <Plus size={18} /> Save word
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 w-80">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            placeholder="Search word or definition…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex-none w-80">
          <label className="block text-xs text-muted mb-2 font-medium">
            Filter by book
          </label>
          <select
            value={bookFilter}
            onChange={(e) => setBookFilter(e.target.value as 'all' | string)}
            className="input bg-background"
          >
            <option value="all">All books</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
        </div>
        <div className="flex-none flex items-center gap-2">
          <input
            id="fav-filter"
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
            className="rounded border-border text-accent focus:ring-accent"
          />
          <label htmlFor="fav-filter" className="text-xs text-muted font-medium">
            Favorites only
          </label>
        </div>
      </div>

      {reviewMode ? (
        <div className="space-y-4">
          {deck().length === 0 ? (
            <div className="flex h-[400px] flex-col items-center justify-center bg-surface border border-border rounded-xl p-6 text-muted">
              <BookOpen size={48} className="opacity-30 mb-3" />
              <p>No words in this deck</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted uppercase tracking-wider">
                  {safeIndex + 1} of {deck().length}
                </span>
                <button
                  onClick={() => toggleFavorite(current!.id)}
                  className="rounded p-2 text-muted hover:bg-surface hover:text-text transition-colors"
                  aria-label={current.isFavorite ? 'Unfavorite' : 'Favorite'}
                >
                  <Star
                    size={18}
                    className={current.isFavorite ? 'fill-accent text-accent' : ''}
                  />
                </button>
              </div>
              <div
                onClick={() => setFlipped(!flipped)}
                className="cursor-pointer w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-lg text-center transition-all"
              >
                {!flipped ? (
                  <div className="flex h-full flex-col items-center justify-center">
                    <div className="text-6xl font-serif font-bold text-text">
                      {current.word}
                    </div>
                    <p className="mt-4 text-sm text-muted">Tap to flip</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {current.partOfSpeech && (
                      <div className="text-xs font-medium text-muted uppercase tracking-wider">
                        {current.partOfSpeech}
                      </div>
                    )}
                    <div className="text-2xl font-serif text-text">
                      {current.definition ?? 'No definition saved'}
                    </div>
                    {current.phonetic && (
                      <div className="text-sm text-muted">/{current.phonetic}/</div>
                    )}
                    {current.synonyms.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-2">
                        {current.synonyms.map((s) => (
                          <span
                            key={s}
                            className="text-xs bg-accent/10 text-accent rounded px-2.5 py-0.5 border border-accent/20"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                    {current.antonyms.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-2">
                        {current.antonyms.map((a) => (
                          <span
                            key={a}
                            className="text-xs bg-[#F7E7E7]/60 text-[#7F1D1D] rounded px-2.5 py-0.5 border border-[#E2B8B8]/60"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                    {current.origin && (
                      <div className="text-xs text-muted italic">
                        Origin: {current.origin}
                      </div>
                    )}
                    <p className="text-xs text-muted">Tap to flip back</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setFlipped(false);
                    setReviewIndex(safeIndex === 0 ? deck().length - 1 : safeIndex - 1);
                  }}
                  className="btn-ghost flex items-center gap-2"
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <button
                  onClick={() => {
                    setFlipped(false);
                    setReviewIndex(
                      safeIndex === deck().length - 1 ? 0 : safeIndex + 1,
                    );
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {deck().length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted">
              <BookOpen size={48} className="opacity-30 mb-3" />
              <p>No vocabulary words yet.</p>
              <button
                className="mt-4 btn-primary"
                onClick={() => setOpenAdd(true)}
              >
                Save your first word
              </button>
            </div>
          ) : (
            <>
              {deck().map((w) => (
                <div
                  key={w.id}
                  className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4 hover:bg-surface/80 transition-colors group"
                >
                  <div className="text-2xl font-serif font-bold text-text">
                    {w.word}
                  </div>
                  {w.partOfSpeech && (
                    <span className="text-xs font-medium text-muted bg-background border border-border rounded px-2.5 py-0.5">
                      {w.partOfSpeech}
                    </span>
                  )}
                  <span className="text-xs px-2 py-0.5 rounded border border-border text-muted">
                    {bookLabel(w.bookId)}
                  </span>
                  <div className="flex-1 text-text text-sm">
                    {w.definition ?? (
                      <em className="text-muted">No definition saved</em>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      onClick={() => toggleFavorite(w.id)}
                      className="rounded p-1.5 text-muted hover:bg-surface hover:text-text transition-colors"
                      aria-label={w.isFavorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Star
                        size={16}
                        className={w.isFavorite ? 'fill-accent text-accent' : ''}
                      />
                    </button>
                    <span className="text-muted">
                      {new Date(w.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
              <div className="text-xs text-muted text-center">
                {deck().length} of {vocabulary.length} words
              </div>
            </>
          )}
        </div>
      )}

      {/* Save word dialog — lookup via dictionary provider, then save */}
      {openAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpenAdd(false)}
          />
          <div
            className="relative bg-surface border border-border rounded-xl p-6 w-full max-w-lg mx-4 md:mx-0 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-serif font-bold text-text">
                Save word
              </h2>
              <button
                onClick={() => setOpenAdd(false)}
                className="rounded p-2 text-muted hover:bg-surface hover:text-text"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-muted text-sm mb-6">
              Look up a word with your dictionary provider, review the result,
              and save it to your vocabulary.
            </p>

            <div className="space-y-5">
              <div>
                <label className="block text-xs text-muted mb-2 font-medium">
                  Word
                </label>
                <div className="flex gap-2">
                  <input
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    className="input flex-1"
                  />
                  <button
                    disabled={lookupLoading || !lookupInput.trim()}
                    onClick={handleLookup}
                    className="btn-primary px-4"
                  >
                    {lookupLoading ? 'Looking up…' : 'Look up'}
                  </button>
                </div>
                {lookupError && (
                  <p className="text-xs text-[#7F1D1D] mt-1">
                    {lookupError}
                  </p>
                )}
              </div>

              {entry && <DictionaryResult word={lookupInput} entry={entry} onClose={() => setEntry(null)} />}

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Definition
                  </label>
                  <textarea
                    value={fields.definition ?? entry?.definition ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, definition: e.target.value }))
                    }
                    className="input h-32"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Phonetic
                  </label>
                  <input
                    value={fields.phonetic ?? entry?.phonetic ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, phonetic: e.target.value }))
                    }
                    placeholder="/ˈwɜːd/"
                    className="input"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Part of speech
                  </label>
                  <input
                    value={fields.partOfSpeech ?? entry?.partOfSpeech ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, partOfSpeech: e.target.value }))
                    }
                    placeholder="e.g. noun"
                    className="input"
                  />
                </div>
                <div className="flex flex-col md:col-span-2">
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Synonyms (comma separated)
                  </label>
                  <input
                    value={fields.synonyms ?? entry?.synonyms.join(', ') ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, synonyms: e.target.value }))
                    }
                    placeholder="e.g. term, name, designation"
                    className="input"
                  />
                </div>
                <div className="flex flex-col md:col-span-2">
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Antonyms (comma separated)
                  </label>
                  <input
                    value={fields.antonyms ?? entry?.antonyms.join(', ') ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, antonyms: e.target.value }))
                    }
                    placeholder="e.g. opposite, contrast"
                    className="input"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="block text-xs text-muted mb-2 font-medium">
                    Origin
                  </label>
                  <input
                    value={fields.origin ?? entry?.origin ?? ''}
                    onChange={(e) =>
                      setFields((f) => ({ ...f, origin: e.target.value }))
                    }
                    className="input"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  className="btn-ghost"
                  onClick={() => setOpenAdd(false)}
                >
                  Cancel
                </button>
                <button className="btn-primary" onClick={handleSave}>
                  Save word
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
