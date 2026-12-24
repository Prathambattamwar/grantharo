import { create } from 'zustand';
import type {
  Book,
  Collection,
  Annotation,
  VocabularyWord,
  UserSettings,
  ReadingSession,
} from '@/types';
import {
  getBooks, putBook, deleteBook,
  getCollections, putCollection,
  getAnnotations, putAnnotation, deleteAnnotation,
  getVocabulary, putVocabulary,
  getSettings, putSettings,
  getDB,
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

  // Vocabulary
  vocabulary: VocabularyWord[];
  setVocabulary: (v: VocabularyWord[]) => void;
  addVocabulary: (w: VocabularyWord) => Promise<void>;
  updateVocabulary: (id: string, patch: Partial<VocabularyWord>) => Promise<void>;
  removeVocabulary: (id: string) => Promise<void>;

  // Settings
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;

  // Reading sessions
  readingSessions: ReadingSession[];
  setReadingSessions: (s: ReadingSession[]) => void;
  addReadingSession: (s: ReadingSession) => Promise<void>;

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
  settings: DEFAULT_USER_SETTINGS,
  readingSessions: [],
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
  updateVocabulary: async (id, patch) => {
    const w = get().vocabulary.find((v) => v.id === id);
    if (!w) return;
    const updated = { ...w, ...patch };
    await putVocabulary(updated);
    set((s) => ({ vocabulary: s.vocabulary.map((v) => (v.id === id ? updated : v)) }));
  },
  removeVocabulary: async (id) => {
    const db = await getDB();
    const tx = db.transaction('vocabulary', 'readwrite');
    await tx.store.delete(id);
    await tx.done;
    set((s) => ({ vocabulary: s.vocabulary.filter((v) => v.id !== id) }));
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    await putSettings(next);
    set({ settings: next });
  },

  setReadingSessions: (s) => set({ readingSessions: s }),
  addReadingSession: async (s) => {
    const db = await getDB();
    const tx = db.transaction('readingSessions', 'readwrite');
    await tx.store.add(s);
    await tx.done;
    set((st) => ({ readingSessions: [...st.readingSessions, s] }));
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  init: async () => {
    set({ isLoading: true });
    try {
      const [books, collections, annotations, vocabulary, settings] = await Promise.all([
        getBooks(),
        getCollections(),
        getAnnotations(),
        getVocabulary(),
        getSettings(),
      ]);
      set({
        books,
        collections,
        annotations,
        vocabulary,
        settings: settings || DEFAULT_USER_SETTINGS,
        isLoading: false,
      });
    } catch (e) {
      console.error('Failed to init app state', e);
      set({ isLoading: false });
    }
  },
}));
