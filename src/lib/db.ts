import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Book, Collection, Annotation, VocabularyWord, UserSettings, ReadingSession, TranslationHistory } from '@/types';

export interface GrantharoDB extends DBSchema {
  books: {
    key: string;
    value: Book;
    indexes: { 'by-status': string; 'by-addedAt': string; 'by-lastReadAt': string };
  };
  collections: {
    key: string;
    value: Collection;
    indexes: { 'by-name': string };
  };
  annotations: {
    key: string;
    value: Annotation;
    indexes: { 'by-bookId': string; 'by-type': string };
  };
  vocabulary: {
    key: string;
    value: VocabularyWord;
    indexes: { 'by-word': string; 'by-bookId': string };
  };
  translationHistory: {
    key: string;
    value: TranslationHistory;
    indexes: { 'by-createdAt': string; 'by-targetLang': string };
  };
  settings: {
    key: string;
    value: UserSettings;
  };
  readingSessions: {
    key: string;
    value: ReadingSession;
    indexes: { 'by-bookId': string };
  };
}

const DB_NAME = 'grantharo';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<GrantharoDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<GrantharoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<GrantharoDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const books = db.createObjectStore('books', { keyPath: 'id' });
        books.createIndex('by-status', 'status');
        books.createIndex('by-addedAt', 'addedAt');
        books.createIndex('by-lastReadAt', 'lastReadAt');

        db.createObjectStore('collections', { keyPath: 'id' }).createIndex('by-name', 'name');

        const annotations = db.createObjectStore('annotations', { keyPath: 'id' });
        annotations.createIndex('by-bookId', 'bookId');
        annotations.createIndex('by-type', 'type');

        const vocabulary = db.createObjectStore('vocabulary', { keyPath: 'id' });
        vocabulary.createIndex('by-word', 'word');
        vocabulary.createIndex('by-bookId', 'bookId');

        db.createObjectStore('settings', { keyPath: 'key' });
        db.createObjectStore('readingSessions', { keyPath: 'id' }).createIndex('by-bookId', 'bookId');
        const translationHistory = db.createObjectStore('translationHistory', { keyPath: 'id' });
        translationHistory.createIndex('by-createdAt', 'createdAt');
        translationHistory.createIndex('by-targetLang', 'targetLang');
      },
    });
  }
  return dbPromise;
}

// Books
export async function getBooks(): Promise<Book[]> {
  const db = await getDB();
  return db.getAllFromIndex('books', 'by-addedAt');
}

export async function getBook(id: string): Promise<Book | undefined> {
  const db = await getDB();
  return db.get('books', id);
}

export async function putBook(book: Book): Promise<void> {
  const db = await getDB();
  await db.put('books', book);
}

export async function deleteBook(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('books', id);
}

// Collections
export async function getCollections(): Promise<Collection[]> {
  const db = await getDB();
  return db.getAll('collections');
}

export async function putCollection(c: Collection): Promise<void> {
  const db = await getDB();
  await db.put('collections', c);
}

export async function deleteCollection(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('collections', id);
}

// Annotations
export async function getAnnotations(bookId?: string): Promise<Annotation[]> {
  const db = await getDB();
  if (bookId) return db.getAllFromIndex('annotations', 'by-bookId', bookId);
  return db.getAll('annotations');
}

export async function putAnnotation(a: Annotation): Promise<void> {
  const db = await getDB();
  await db.put('annotations', a);
}

export async function deleteAnnotation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('annotations', id);
}

// Vocabulary
export async function getVocabulary(): Promise<VocabularyWord[]> {
  const db = await getDB();
  return db.getAllFromIndex('vocabulary', 'by-word');
}

export async function putVocabulary(w: VocabularyWord): Promise<void> {
  const db = await getDB();
  await db.put('vocabulary', w);
}

export async function deleteVocabulary(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('vocabulary', id);
}

// Settings
export async function getSettings(): Promise<UserSettings | null> {
  const db = await getDB();
  const s = await db.get('settings', 'user');
  return s ?? null;
}

export async function putSettings(s: UserSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...s, key: 'user' } as any);
}

// Sessions
export async function addReadingSession(s: ReadingSession): Promise<void> {
  const db = await getDB();
  await db.add('readingSessions', s);
}

export async function getReadingSessions(): Promise<ReadingSession[]> {
  const db = await getDB();
  return db.getAllFromIndex('readingSessions', 'by-bookId');
}

// Translation history
export async function addTranslationHistory(entry: TranslationHistory): Promise<void> {
  const db = await getDB();
  await db.add('translationHistory', entry);
}

export async function getTranslationHistory(): Promise<TranslationHistory[]> {
  const db = await getDB();
  return db.getAllFromIndex('translationHistory', 'by-createdAt');
}

export async function clearTranslationHistory(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('translationHistory', 'readwrite');
  await tx.store.clear();
  await tx.done;
}
