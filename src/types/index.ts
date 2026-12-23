export type Book = {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  format: 'epub' | 'pdf' | 'mobi' | 'azw3' | 'fb2' | 'cbz' | 'txt' | 'html' | 'md' | 'docx' | 'rtf';
  path: string;
  size: number;
  coverPath?: string;
  totalPages?: number;
  progress: number; // 0-100
  lastReadAt?: string;
  addedAt: string;
  status: 'unread' | 'reading' | 'finished' | 'archived';
  rating?: number; // 1-5
  tags: string[];
  collections: string[];
  isFavorite: boolean;
  lastPosition?: { chapter?: string; cfi?: string; page?: number; offset?: number };
};

export type Collection = {
  id: string;
  name: string;
  color: string;
  bookIds: string[];
  createdAt: string;
};

export type Annotation = {
  id: string;
  bookId: string;
  chapterId?: string;
  type: 'highlight' | 'note' | 'bookmark';
  color?: string;
  text?: string;
  note?: string;
  location: { cfi?: string; page?: number; offset?: number };
  excerpt: string;
  createdAt: string;
  updatedAt: string;
};

export type ReadingSession = {
  id: string;
  bookId: string;
  startedAt: string; // ISO timestamp
  pagesRead: number;
  durationSec: number; // seconds
};

export type VocabularyWord = {
  id: string;
  word: string;
  definition?: string;
  phonetic?: string;
  partOfSpeech?: string;
  synonyms: string[];
  antonyms: string[];
  origin?: string;
  bookId?: string;
  location?: { cfi?: string; page?: number };
  isFavorite: boolean;
  createdAt: string;
};

export type Highlight = Annotation & { type: 'highlight' };
export type Note = Annotation & { type: 'note' };
export type Bookmark = Annotation & { type: 'bookmark' };

export type TranslationHistory = {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang?: string;
  targetLang: string;
  provider: string;
  createdAt: string;
};

export type ReadingSettings = {
  fontFamily: 'serif' | 'sans-serif' | 'monospace';
  fontSize: number; // px
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  paragraphSpacing: number;
  margin: number;
  textAlign: 'left' | 'center' | 'justify';
  columns: 1 | 2;
  pageWidth: number; // px or %
  theme: 'light' | 'dark' | 'sepia' | 'warm-paper';
  customColors?: { background: string; text: string; accent: string };
};

export type UserSettings = {
  reading: ReadingSettings;
  tts: { enabled: boolean; rate: number; voice?: string; language: string };
  dictionary: { enabled: boolean; provider: string };
  translation: { enabled: boolean; provider: string; targetLang: string };
  ai: { enabled: boolean; provider: string; apiKey?: string };
  keyboardShortcuts: boolean;
};

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  fontFamily: 'serif',
  fontSize: 18,
  fontWeight: 400,
  lineHeight: 1.6,
  letterSpacing: 0,
  wordSpacing: 0,
  paragraphSpacing: 1.2,
  margin: 60,
  textAlign: 'justify',
  columns: 1,
  pageWidth: 600,
  theme: 'sepia',
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  reading: DEFAULT_READING_SETTINGS,
  tts: { enabled: true, rate: 1.0, language: 'en-US' },
  dictionary: { enabled: true, provider: 'offline' },
  translation: { enabled: true, provider: 'browser', targetLang: 'en' },
  ai: { enabled: false, provider: 'none' },
  keyboardShortcuts: true,
};
