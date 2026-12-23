import type { Book } from '@/types';
import { ArrowLeft, MoreHorizontal } from 'lucide-react';

export function TxtReader({ book, onBack }: { book: Book; onBack: () => void }) {
  return (
    <div className="flex flex-col h-full bg-background text-text">
      <header className="h-16 border-b border-border bg-surface/80 backdrop-blur flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-text font-semibold text-lg truncate">{book.title}</div>
            <div className="text-xs text-muted truncate">{book.author} • TXT</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" title="More options">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </header>
      <div className="flex-1 p-12 overflow-y-auto">
        <p className="text-muted">TXT reader coming next. Import a .txt file and it will open here with full typography control.</p>
      </div>
    </div>
  );
}
