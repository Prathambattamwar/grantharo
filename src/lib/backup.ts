import type { Book, Collection, Annotation, VocabularyWord, UserSettings } from '@/types';
import {
  getDB,
  getBooks, getCollections, getAnnotations, getVocabulary, getSettings,
  putBook, putCollection, putAnnotation, putVocabulary, putSettings,
} from '@/lib/db';

export type BackupArchive = {
  version: 1;
  exportedAt: string;
  books: Book[];
  collections: Collection[];
  annotations: Annotation[];
  vocabulary: VocabularyWord[];
  settings: UserSettings | null;
};

export type BackupSummary = {
  version: number;
  exportedAt: string;
  books: number;
  collections: number;
  annotations: number;
  vocabulary: number;
  settings: boolean;
};

const BACKUP_MIME = 'application/grantharo+json';
const BACKUP_EXTENSION = '.grantharo';

/** Export the entire local database to a downloadable JSON file. */
export async function exportBackup(): Promise<string> {
  const [books, collections, annotations, vocabulary, settings] = await Promise.all([
    getBooks(),
    getCollections(),
    getAnnotations(),
    getVocabulary(),
    getSettings(),
  ]);

  const archive: BackupArchive = {
    version: 1,
    exportedAt: new Date().toISOString(),
    books,
    collections,
    annotations,
    vocabulary,
    settings,
  };

  const json = JSON.stringify(archive, null, 2);
  const blob = new Blob([json], { type: BACKUP_MIME });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `grantharo-backup-${new Date().toISOString().slice(0, 10)}${BACKUP_EXTENSION}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return json;
}

/** Import a backup archive from a File, restoring all local data. */
export async function importBackup(file: File): Promise<{ imported: number; skipped: number }> {
  const text = await file.text();
  let archive: BackupArchive;
  try {
    archive = JSON.parse(text) as BackupArchive;
  } catch (e) {
    throw new Error('Invalid backup file: not valid JSON');
  }

  if (archive.version !== 1) {
    throw new Error(`Unsupported backup version: ${archive.version}`);
  }

  // Clear existing data
  await Promise.all([
    clearStore('books'),
    clearStore('collections'),
    clearStore('annotations'),
    clearStore('vocabulary'),
    clearStore('settings'),
  ]);

  // Restore
  let imported = 0;
  let skipped = 0;

  for (const book of archive.books ?? []) {
    try {
      await putBook(book);
      imported++;
    } catch { skipped++; }
  }
  for (const c of archive.collections ?? []) {
    try {
      await putCollection(c);
      imported++;
    } catch { skipped++; }
  }
  for (const ann of archive.annotations ?? []) {
    try {
      await putAnnotation(ann);
      imported++;
    } catch { skipped++; }
  }
  for (const word of archive.vocabulary ?? []) {
    try {
      await putVocabulary(word);
      imported++;
    } catch { skipped++; }
  }
  if (archive.settings) {
    try {
      await putSettings(archive.settings);
      imported++;
    } catch { skipped++; }
  }

  return { imported, skipped };
}

/** Validate a backup file without importing it. */
export async function validateBackup(file: File): Promise<{ valid: boolean; summary?: BackupSummary; error?: string }> {
  try {
    const text = await file.text();
    const archive = JSON.parse(text) as BackupArchive;
    if (archive.version !== 1) {
      return { valid: false, error: `Unsupported version: ${archive.version}` };
    }
    return {
      valid: true,
      summary: {
        version: archive.version,
        exportedAt: archive.exportedAt,
        books: archive.books?.length ?? 0,
        collections: archive.collections?.length ?? 0,
        annotations: archive.annotations?.length ?? 0,
        vocabulary: archive.vocabulary?.length ?? 0,
        settings: !!archive.settings,
      },
    };
  } catch (e) {
    return { valid: false, error: 'Invalid JSON backup file' };
  }
}

// ---- internal helpers ----

async function clearStore(name: 'books' | 'collections' | 'annotations' | 'vocabulary' | 'settings'): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(name, 'readwrite');
  await tx.store.clear();
  await tx.done;
}
