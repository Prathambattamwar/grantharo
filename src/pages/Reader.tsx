import type { Book } from '@/types';
import { EpubReader } from './Reader/EpubReader';
import { PdfReader } from './Reader/PdfReader';
import { TxtReader } from './Reader/TxtReader';

export function Reader({ book, onBack }: { book: Book | null; onBack: () => void }) {
  if (!book) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-background text-muted">
        <p>No book selected. Open a book from the library to start reading.</p>
      </div>
    );
  }

  // Route to the correct renderer by format
  const epubFormats = ['epub', 'mobi', 'azw3', 'fb2'];
  const isEpub = epubFormats.includes(book.format);
  const isPdf = book.format === 'pdf';
  const isTxt = ['txt', 'html', 'md'].includes(book.format);

  return (
    <div className="flex h-full w-full bg-background">
      {isEpub ? <EpubReader book={book} onBack={onBack} /> : null}
      {isPdf ? <PdfReader book={book} onBack={onBack} /> : null}
      {isTxt ? <TxtReader book={book} onBack={onBack} /> : null}
      {!isEpub && !isPdf && !isTxt && (
        <div className="flex h-full flex-col items-center justify-center bg-background text-muted">
          <p>Reading for {book.format.toUpperCase()} is coming next.</p>
        </div>
      )}
    </div>
  );
}
