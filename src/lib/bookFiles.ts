import type { Book } from '@/types';
import { getBookFileRecord, putBookFileRecord } from '@/lib/db';

export interface ResolvedBookAsset {
  url: string;
  release: () => void;
}

const FORMAT_BY_EXTENSION: Record<string, Book['format']> = {
  epub: 'epub',
  pdf: 'pdf',
  mobi: 'mobi',
  azw: 'mobi',
  azw3: 'azw3',
  fb2: 'fb2',
  cbz: 'cbz',
  txt: 'txt',
  html: 'html',
  htm: 'html',
  md: 'md',
  markdown: 'md',
  docx: 'docx',
  rtf: 'rtf',
};

const MIME_BY_EXTENSION: Record<string, string> = {
  epub: 'application/epub+zip',
  pdf: 'application/pdf',
  txt: 'text/plain',
  html: 'text/html',
  htm: 'text/html',
  md: 'text/markdown',
  markdown: 'text/markdown',
};

export async function createBookRecord(file: File): Promise<Book> {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const format = FORMAT_BY_EXTENSION[extension];
  if (!format) throw new Error('Unsupported file extension: .' + (extension || '(none)'));

  const id = crypto.randomUUID();
  await putBookFileRecord({
    id,
    blob: file,
    fileName: file.name,
    mimeType: file.type || MIME_BY_EXTENSION[extension] || 'application/octet-stream',
    updatedAt: new Date().toISOString(),
  });

  return {
    id,
    title: file.name.replace(/\.[^/.]+$/, '') || 'Untitled',
    author: 'Unknown',
    format,
    path: 'grantharo-file://' + id,
    size: file.size,
    progress: 0,
    status: 'unread',
    tags: [],
    collections: [],
    isFavorite: false,
    addedAt: new Date().toISOString(),
  };
}

export async function resolveBookAsset(bookId: string, legacyPath: string): Promise<ResolvedBookAsset> {
  const record = await getBookFileRecord(bookId);
  if (record) {
    const url = URL.createObjectURL(record.blob);
    return { url, release: () => URL.revokeObjectURL(url) };
  }
  if (legacyPath.startsWith('grantharo-file://')) {
    throw new Error('The stored book file is missing. Re-import the original file to restore it.');
  }
  return { url: legacyPath, release: () => undefined };
}
