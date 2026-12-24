export type BookFormat =
  | 'epub'
  | 'pdf'
  | 'mobi'
  | 'azw3'
  | 'fb2'
  | 'cbz'
  | 'txt'
  | 'html'
  | 'md'
  | 'docx'
  | 'rtf';

export type ReadingStatus = 'unread' | 'reading' | 'finished' | 'archived';

export type HighlightStyle = 'highlight' | 'underline' | 'squiggly';

export type HighlightColor =
  | 'yellow'
  | 'red'
  | 'green'
  | 'blue'
  | 'violet'
  | string;

export const DEFAULT_HIGHLIGHT_COLORS: HighlightColor[] = [
  'yellow',
  'red',
  'green',
  'blue',
  'violet',
];

export type BookNoteType = 'bookmark' | 'annotation' | 'excerpt' | 'notebook' | 'highlight' | 'note';

export type NotebookTab = 'notes' | 'ai' | 'dictionary';

export interface BookLocation {
  cfi?: string;
  page?: number;
  offset?: number;
  chapter?: string;
}

export interface UserHighlightColor {
  hex: string;
  label?: string;
}

export interface ReadingSession {
  id: string;
  bookId: string;
  startedAt: string;
  pagesRead: number;
  durationSec: number;
}

export type Book = {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  format: BookFormat;
  path: string;
  size: number;
  coverPath?: string;
  totalPages?: number;
  progress: number; // 0-100
  lastReadAt?: string;
  addedAt: string;
  status: ReadingStatus;
  rating?: number; // 1-5
  tags: string[];
  collections: string[];
  isFavorite: boolean;
  highlightColor?: HighlightColor;
  lastPosition?: BookLocation;
  series?: string;
  seriesIndex?: number;
  language?: string;
  isbn?: string;
};

export interface Collection {
  id: string;
  name: string;
  color: string;
  bookIds: string[];
  createdAt: string;
}

export interface Annotation {
  id: string;
  bookId: string;
  chapterId?: string;
  type: BookNoteType;
  color?: HighlightColor;
  style?: HighlightStyle;
  text?: string;
  note?: string;
  location: BookLocation;
  excerpt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Highlight extends Annotation {
  type: 'highlight';
}

export interface Note extends Annotation {
  type: 'note';
}

export interface Bookmark extends Annotation {
  type: 'bookmark';
}

export interface VocabularyWord {
  id: string;
  word: string;
  definition?: string;
  phonetic?: string;
  partOfSpeech?: string;
  synonyms: string[];
  antonyms: string[];
  origin?: string;
  bookId?: string;
  location?: BookLocation;
  isFavorite: boolean;
  createdAt: string;
}

export interface ReadingSettings {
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
  pageWidth: number; // px
  theme: 'light' | 'dark' | 'sepia' | 'warm-paper';
  customColors?: { background: string; text: string; accent: string };
  highlightColor: HighlightColor;
}

export interface TTSSettings {
  enabled: boolean;
  rate: number;
  voice?: string;
  language: string;
}

export interface DictionarySettings {
  enabled: boolean;
  provider: 'offline' | 'wiktionary';
}

export interface TranslationSettings {
  enabled: boolean;
  provider: 'browser' | 'google' | 'deepl' | 'offline';
  targetLang: string;
}

export interface AISettings {
  enabled: boolean;
  provider: 'none' | 'openai-compatible' | 'nvidia' | 'local';
  apiKey?: string;
}

export interface UserSettings {
  reading: ReadingSettings;
  tts: TTSSettings;
  dictionary: DictionarySettings;
  translation: TranslationSettings;
  ai: AISettings;
  keyboardShortcuts: boolean;
}

export interface TranslationHistory {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang?: string;
  targetLang: string;
  provider: string;
  createdAt: string;
}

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
  highlightColor: 'yellow',
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  reading: DEFAULT_READING_SETTINGS,
  tts: { enabled: true, rate: 1.0, language: 'en-US' },
  dictionary: { enabled: true, provider: 'offline' },
  translation: { enabled: true, provider: 'browser', targetLang: 'en' },
  ai: { enabled: false, provider: 'none' },
  keyboardShortcuts: true,
};

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  definition: string;
  synonyms: string[];
  antonyms: string[];
  origin?: string;
  source: 'offline' | 'wiktionary';
}
