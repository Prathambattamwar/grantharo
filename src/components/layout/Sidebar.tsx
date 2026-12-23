import { ChevronLeft } from 'lucide-react';

export interface SidebarProps {
  routes: { key: string; label: string; icon: React.ElementType }[];
  active: string;
  onSelect: (key: string) => void;
  open: boolean;
  onToggle: (open: boolean) => void;
}

export function Sidebar({ routes, active, onSelect, open, onToggle }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-full border-r border-border bg-surface z-50 transition-all duration-300 w-14 md:w-14 ${open ? 'md:w-64' : ''} overflow-hidden`}
      aria-label="Main navigation"
    >
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-xs">
            G
          </div>
          {!open && <span className="text-text font-semibold tracking-tight">Grantharo</span>}
        </div>
        <button
          onClick={() => onToggle(false)}
          className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text hidden md:block"
          aria-label="Close sidebar"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {routes.map((r) => {
          const Icon = r.icon;
          const isActive = active === r.key;
          return (
            <button
              key={r.key}
              onClick={() => onSelect(r.key)}
              className={`sidebar-item w-full ${isActive ? 'sidebar-item-active' : ''}`}
              aria-pressed={isActive}
            >
              <Icon size={18} />
              <span className={open ? 'block' : 'hidden'}>{r.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 text-xs">
          <div className="w-6 h-6 rounded-full bg-border" />
          <div>
            {open && (
              <>
                <div className="text-text text-xs font-medium">Local library</div>
                <div className="text-muted text-[10px]">Import your first book to start</div>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
