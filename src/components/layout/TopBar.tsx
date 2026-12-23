import { useState } from 'react';
import { Search, BookOpen, Bookmark, Highlighter, PenTool, Mic, MoreVertical } from 'lucide-react';

export interface TopBarProps {
  active: string;
  onToggleSidebar: () => void;
}

export function TopBar({ active, onToggleSidebar }: TopBarProps) {
  const [query, setQuery] = useState('');

  const toolbarItems = [
    { label: 'Contents', icon: BookOpen },
    { label: 'Search', icon: Search },
    { label: 'Bookmark', icon: Bookmark },
    { label: 'Notebook', icon: PenTool },
    { label: 'Highlights', icon: Highlighter },
    { label: 'Dictionary', icon: BookOpen },
    { label: 'Translate', icon: MoreVertical },
    { label: 'Read aloud', icon: Mic },
    { label: 'Parallel Read', icon: MoreVertical },
    { label: 'More', icon: MoreVertical },
  ];

  return (
    <header className="h-16 border-b border-border bg-surface/80 backdrop-blur flex items-center justify-between px-4 z-40">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text md:hidden"
          aria-label="Open menu"
        >
          <MoreVertical size={20} />
        </button>
        {active === 'reader' ? (
          <div className="flex-1 max-w-2xl">
            <h1 className="text-text font-semibold text-lg tracking-tight">Reading</h1>
          </div>
        ) : (
          <div className="relative w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search library…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {active === 'reader' && (
          <div className="flex -space-x-1">
            {toolbarItems.slice(0, 6).map((item) => (
              <button key={item.label} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" aria-label={item.label} title={item.label}>
                <item.icon size={18} />
              </button>
            ))}
          </div>
        )}
        <div className="hidden md:flex items-center gap-1">
          {toolbarItems.map((item) => (
            <button key={item.label} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text" aria-label={item.label} title={item.label}>
              <item.icon size={16} />
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
