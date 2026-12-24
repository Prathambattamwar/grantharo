import { useState, useEffect } from 'react';
import {
  Activity,
  BookOpen,
  Settings as SettingsIcon,
  MessageCircle,
  Notebook,
  Highlighter,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import type { Book } from '@/types';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { Home } from '@/pages/Home';
import { Library } from '@/pages/Library';
import { Reader } from '@/pages/Reader';
import { Vocabulary } from '@/pages/Vocabulary';
import { Notebook as NotebookPage } from '@/pages/Notebook';
import { Settings as SettingsPage } from '@/pages/Settings';
import { AIAssistant } from '@/components/AIAssistant';

type Route =
  | 'home'
  | 'library'
  | 'reader'
  | 'vocabulary'
  | 'notebook'
  | 'settings';

const ROUTES: { key: Route; label: string; icon: React.ElementType }[] = [
  { key: 'home', label: 'Home', icon: Activity },
  { key: 'library', label: 'My Library', icon: BookOpen },
  { key: 'reader', label: 'Reader', icon: BookOpen },
  { key: 'vocabulary', label: 'Vocabulary', icon: Highlighter },
  { key: 'notebook', label: 'Notebook', icon: Notebook },
  { key: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function App() {
  const {
    books,
    activeBook,
    isLoading,
    settings,
    sidebarOpen,
    setSidebarOpen,
    setActiveBook,
    init,
  } = useAppStore();
  const [route, setRoute] = useState<Route>('home');
  const [aiOpen, setAiOpen] = useState(false);

  const openBook = (book: Book | null) => {
    setActiveBook(book);
    if (book) setRoute('reader');
  };

  useEffect(() => {
    init();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-text">
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-muted">Loading Grantharo…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-text">
      <Sidebar
        routes={ROUTES}
        active={route}
        onSelect={(k: string) => setRoute(k as Route)}
        open={sidebarOpen}
        onToggle={setSidebarOpen}
      />
      <div className={`flex flex-col h-full w-full transition-all duration-300 ${sidebarOpen ? 'pl-14' : 'pl-0'}`}>
        <TopBar active={route} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          {route === 'home' && <Home books={books} />}
          {route === 'library' && <Library books={books} onOpenBook={openBook} />}
          {route === 'reader' && (
            <Reader book={activeBook} onBack={() => setRoute('library')} />
          )}
          {route === 'vocabulary' && <Vocabulary books={books} />}
          {route === 'notebook' && <NotebookPage books={books} onOpenBook={setActiveBook} />}
          {route === 'settings' && <SettingsPage settings={settings} />}
          {route === 'reader' && activeBook && settings.ai.enabled && (
            <button
              onClick={() => setAiOpen(true)}
              className="fixed bottom-6 right-6 z-40 btn-primary"
              aria-label="Ask this book"
            >
              <MessageCircle size={18} className="mr-2" /> Ask this book
            </button>
          )}
        </main>
        <AIAssistant
          book={activeBook}
          open={aiOpen && route === 'reader' && !!activeBook}
          onClose={() => setAiOpen(false)}
        />
      </div>
    </div>
  );
}
