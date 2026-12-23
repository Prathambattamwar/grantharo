import { create } from 'zustand';
import type { Book, Collection, Annotation, VocabularyWord, UserSettings, ReadingSession } from '@/types';
import {
  getBooks, putBook, deleteBook,
  getCollections, putCollection,
  getAnnotations, putAnnotation, deleteAnnotation,
  getVocabulary, putVocabulary,
  getSettings, putSettings,
  getReadingSessions,
} from '@/lib/db';
import { DEFAULT_USER_SETTINGS } from '@/types';

interface AppState {
  // Books
  books: Book[];
  activeBook: Book | null;
  isLoading: boolean;
  setBooks: (books: Book[]) => void;
  addBook: (book: Book) => Promise<void>;
  updateBook: (id: string, patch: Partial<Book>) => Promise<void>;
  removeBook: (id: string) => Promise<void>;
  setActiveBook: (book: Book | null) => void;

  // Collections
  collections: Collection[];
  setCollections: (c: Collection[]) => void;
  addCollection: (c: Collection) => Promise<void>;

  // Annotations
  annotations: Annotation[];
  setAnnotations: (a: Annotation[]) => void;
  addAnnotation: (a: Annotation) => Promise<void>;
  updateAnnotation: (id: string, patch: Partial<Annotation>) => Promise<void>;
  removeAnnotation: (id: string) => Promise<void>;

  // Reading sessions
  readingSessions: ReadingSession[];
  setReadingSessions: (s: ReadingSession[]) => void;

  // Vocabulary
  vocabulary: VocabularyWord[];
  setVocabulary: (v: VocabularyWord[]) => void;
  addVocabulary: (w: VocabularyWord) => Promise<void>;

  // Settings
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  init: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  books: [],
  activeBook: null,
  collections: [],
  annotations: [],
  vocabulary: [],
  readingSessions: [],
  settings: DEFAULT_USER_SETTINGS,
  isLoading: false,
  sidebarOpen: typeof window !== 'undefined' && window.innerWidth > 768,

  setBooks: (books) => set({ books }),
  addBook: async (book) => {
    await putBook(book);
    set((s) => ({ books: [...s.books, book] }));
  },
  updateBook: async (id, patch) => {
    const book = get().books.find((b) => b.id === id);
    if (!book) return;
    const updated = { ...book, ...patch };
    await putBook(updated);
    set((s) => ({ books: s.books.map((b) => (b.id === id ? updated : b)) }));
  },
  removeBook: async (id) => {
    await deleteBook(id);
    set((s) => ({ books: s.books.filter((b) => b.id !== id) }));
  },
  setActiveBook: (book) => set({ activeBook: book }),

  setCollections: (c) => set({ collections: c }),
  addCollection: async (c) => {
    await putCollection(c);
    set((s) => ({ collections: [...s.collections, c] }));
  },

  setAnnotations: (a) => set({ annotations: a }),
  addAnnotation: async (a) => {
    await putAnnotation(a);
    set((s) => ({ annotations: [...s.annotations, a] }));
  },

  setReadingSessions: (s) => set({ readingSessions: s }),
  updateAnnotation: async (id, patch) => {
    const ann = get().annotations.find((a) => a.id === id);
    if (!ann) return;
    const updated = { ...ann, ...patch };
    await putAnnotation(updated);
    set((s) => ({ annotations: s.annotations.map((a) => (a.id === id ? updated : a)) }));
  },
  removeAnnotation: async (id) => {
    await deleteAnnotation(id);
    set((s) => ({ annotations: s.annotations.filter((a) => a.id !== id) }));
  },

  setVocabulary: (v) => set({ vocabulary: v }),
  addVocabulary: async (w) => {
    await putVocabulary(w);
    set((s) => ({ vocabulary: [...s.vocabulary, w] }));
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    await putSettings(next);
    set({ settings: next });
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  init: async () => {
    set({ isLoading: true });
    try {
      const [books, collections, annotations, vocabulary, settings, readingSessions] = await Promise.all([
        getBooks(),
        getCollections(),
        getAnnotations(),
        getVocabulary(),
        getSettings(),
        getReadingSessions(),
      ]);
      set({
        books,
        collections,
        annotations,
        vocabulary,
        settings: settings || DEFAULT_USER_SETTINGS,
        readingSessions,
        isLoading: false,
      });
    } catch (e) {
      console.error('Failed to init app state', e);
      set({ isLoading: false });
    }
  },
}));
