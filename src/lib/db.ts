import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  Book,
  Collection,
  Annotation,
  VocabularyWord,
  UserSettings,
  ReadingSession,
  TranslationHistory,
} from '@/types';

export interface BookFileRecord {
  id: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  updatedAt: string;
}

export interface GrantharoDB extends DBSchema {
  books: {
    key: string;
    value: Book;
    indexes: { 'by-status': string; 'by-addedAt': string; 'by-lastReadAt': string };
  };
  collections: { key: string; value: Collection; indexes: { 'by-name': string } };
  annotations: { key: string; value: Annotation; indexes: { 'by-bookId': string; 'by-type': string } };
  vocabulary: { key: string; value: VocabularyWord; indexes: { 'by-word': string; 'by-bookId': string } };
  settings: { key: string; value: UserSettings };
  readingSessions: { key: string; value: ReadingSession; indexes: { 'by-bookId': string } };
  translationHistory: { key: string; value: TranslationHistory; indexes: { 'by-createdAt': string; 'by-targetLang': string } };
  bookFiles: { key: string; value: BookFileRecord };
}

const DB_NAME = 'grantharo';
const DB_VERSION = 2;
let dbPromise: Promise<IDBPDatabase<GrantharoDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<GrantharoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<GrantharoDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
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

          const translations = db.createObjectStore('translationHistory', { keyPath: 'id' });
          translations.createIndex('by-createdAt', 'createdAt');
          translations.createIndex('by-targetLang', 'targetLang');
        }
        if (oldVersion < 2) {
          db.createObjectStore('bookFiles', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getBooks(): Promise<Book[]> {
  const db = await getDB();
  return db.getAllFromIndex('books', 'by-addedAt');
}
export async function getBook(id: string): Promise<Book | undefined> {
  return (await getDB()).get('books', id);
}
export async function putBook(book: Book): Promise<void> {
  await (await getDB()).put('books', book);
}
export async function deleteBook(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['books', 'bookFiles'], 'readwrite');
  await Promise.all([tx.objectStore('books').delete(id), tx.objectStore('bookFiles').delete(id)]);
  await tx.done;
}

export async function putBookFileRecord(record: BookFileRecord): Promise<void> {
  await (await getDB()).put('bookFiles', record);
}
export async function getBookFileRecord(id: string): Promise<BookFileRecord | undefined> {
  return (await getDB()).get('bookFiles', id);
}
export async function deleteBookFileRecord(id: string): Promise<void> {
  await (await getDB()).delete('bookFiles', id);
}

export async function getCollections(): Promise<Collection[]> {
  return (await getDB()).getAll('collections');
}
export async function putCollection(collection: Collection): Promise<void> {
  await (await getDB()).put('collections', collection);
}
export async function deleteCollection(id: string): Promise<void> {
  await (await getDB()).delete('collections', id);
}

export async function getAnnotations(bookId?: string): Promise<Annotation[]> {
  const db = await getDB();
  return bookId ? db.getAllFromIndex('annotations', 'by-bookId', bookId) : db.getAll('annotations');
}
export async function putAnnotation(annotation: Annotation): Promise<void> {
  await (await getDB()).put('annotations', annotation);
}
export async function deleteAnnotation(id: string): Promise<void> {
  await (await getDB()).delete('annotations', id);
}

export async function getVocabulary(): Promise<VocabularyWord[]> {
  return (await getDB()).getAllFromIndex('vocabulary', 'by-word');
}
export async function putVocabulary(word: VocabularyWord): Promise<void> {
  await (await getDB()).put('vocabulary', word);
}
export async function deleteVocabulary(id: string): Promise<void> {
  await (await getDB()).delete('vocabulary', id);
}

export async function getSettings(): Promise<UserSettings | null> {
  const record = await (await getDB()).get('settings', 'user');
  return record ?? null;
}
export async function putSettings(settings: UserSettings): Promise<void> {
  await (await getDB()).put('settings', { ...settings, key: 'user' } as UserSettings & { key: string });
}

export async function addReadingSession(session: ReadingSession): Promise<void> {
  await (await getDB()).add('readingSessions', session);
}
export async function getReadingSessions(): Promise<ReadingSession[]> {
  return (await getDB()).getAllFromIndex('readingSessions', 'by-bookId');
}

export async function addTranslationHistory(entry: TranslationHistory): Promise<void> {
  await (await getDB()).add('translationHistory', entry);
}
export async function getTranslationHistory(): Promise<TranslationHistory[]> {
  return (await getDB()).getAllFromIndex('translationHistory', 'by-createdAt');
}
export async function clearTranslationHistory(): Promise<void> {
  const tx = (await getDB()).transaction('translationHistory', 'readwrite');
  await tx.store.clear();
  await tx.done;
}
