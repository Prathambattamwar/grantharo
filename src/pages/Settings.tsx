import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import type { UserSettings } from '@/types';
import { Save, Upload, Download, Cloud, Mic, Book, Bot, RotateCcw, Layout, Languages } from 'lucide-react';
import { exportBackup, importBackup, validateBackup } from '@/lib/backup';
import { ThemePanel } from '@/components/settings/ThemePanel';
import { TTSPanel } from '@/components/settings/TTSPanel';
import { DictionaryPanel } from '@/components/settings/DictionaryPanel';
import { AIPanel } from '@/components/settings/AIPanel';

type SettingsTab =
  | 'appearance'
  | 'theme'
  | 'tts'
  | 'dictionary'
  | 'translation'
  | 'ai'
  | 'backup';

const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
  { key: 'appearance', label: 'Appearance', icon: RotateCcw },
  { key: 'theme', label: 'Theme', icon: Layout },
  { key: 'tts', label: 'Text-to-Speech', icon: Mic },
  { key: 'dictionary', label: 'Dictionary', icon: Book },
  { key: 'translation', label: 'Translation', icon: Languages },
  { key: 'ai', label: 'AI Assistant', icon: Bot },
  { key: 'backup', label: 'Backup & Restore', icon: Cloud },
];

export function Settings({ settings }: { settings: UserSettings }) {
  const { updateSettings } = useAppStore();
  const [tab, setTab] = useState<SettingsTab>('appearance');
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const update = (key: string, value: any) => {
    updateSettings({ [key]: value } as any);
  };

  const handleExport = async () => {
    setImportError(null);
    try {
      await exportBackup();
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Export failed');
    }
  };

  const handleImportFile = async (file: File) => {
    setImporting(true);
    setImportError(null);
    setImportResult(null);
    try {
      const valid = await validateBackup(file);
      if (!valid.valid) {
        setImportError(valid.error ?? null);
        return;
      }
      const result = await importBackup(file);
      setImportResult(result);
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <Save size={20} className="text-accent" />
        <h1 className="text-2xl font-serif font-bold text-text tracking-tight">Settings</h1>
      </div>
      <p className="text-muted">Configure Grantharo. All settings are stored locally on your device.</p>

      {/* Tab navigation */}
      <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
        {TABS.map((t) => {
          const active = tab === t.key;
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-accent text-white'
                  : 'text-muted hover:bg-surface hover:text-text'
              }`}
              aria-pressed={active}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'appearance' && <AppearancePanel settings={settings} onChange={update} />}
      {tab === 'theme' && <ThemePanel settings={settings} onChange={update} />}
      {tab === 'tts' && <TTSPanel settings={settings} onChange={update} />}
      {tab === 'dictionary' && <DictionaryPanel settings={settings} onChange={update} />}
      {tab === 'translation' && <TranslationPanel settings={settings} onChange={update} />}
      {tab === 'ai' && <AIPanel settings={settings} onChange={update} />}
      {tab === 'backup' && (
        <BackupPanel
          settings={settings}
          onExport={handleExport}
          onImportFile={handleImportFile}
          importResult={importResult}
          importError={importError}
          importing={importing}
        />
      )}
    </div>
  );
}

function AppearancePanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Reading appearance</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Theme</label>
          <select
            value={settings.reading.theme}
            onChange={(e) => onChange('reading.theme', e.target.value)}
            className="input"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="sepia">Sepia</option>
            <option value="warm-paper">Warm paper</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Font size (px)</label>
          <input
            type="number"
            min={10} max={48}
            value={settings.reading.fontSize}
            onChange={(e) => onChange('reading.fontSize', Number(e.target.value))}
            className="input"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Line height</label>
          <input
            type="number" step="0.1" min={1} max={3}
            value={settings.reading.lineHeight}
            onChange={(e) => onChange('reading.lineHeight', Number(e.target.value))}
            className="input"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Text alignment</label>
          <select
            value={settings.reading.textAlign}
            onChange={(e) => onChange('reading.textAlign', e.target.value)}
            className="input"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="justify">Justify</option>
          </select>
        </div>
      </div>
    </section>
  );
}

function TranslationPanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Translation</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Translation provider</label>
          <select
            value={settings.translation.provider}
            onChange={(e) => onChange('translation.provider', e.target.value)}
            className="input"
          >
            <option value="browser">Browser (built-in)</option>
            <option value="google">Google Translate</option>
            <option value="deepl">DeepL</option>
            <option value="offline">Offline (identity)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Target language</label>
          <select
            value={settings.translation.targetLang}
            onChange={(e) => onChange('translation.targetLang', e.target.value)}
            className="input"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="hi">Hindi</option>
          </select>
        </div>
      </div>
    </section>
  );
}

function BackupPanel({
  onExport,
  onImportFile,
  importResult,
  importError,
  importing,
}: {
  settings: UserSettings;
  onExport: () => Promise<void>;
  onImportFile: (file: File) => Promise<void>;
  importResult: { imported: number; skipped: number } | null;
  importError: string | null;
  importing: boolean;
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Backup &amp; restore</h2>
      <p className="text-muted text-sm">All your books, annotations, vocabulary, and settings are stored locally on your device.</p>
      <div className="grid gap-3 md:grid-cols-2">
        <button className="btn-primary" onClick={onExport}>
          <Download size={18} className="mr-2" /> Export backup
        </button>
        <button
          className="btn-ghost"
          onClick={() => document.getElementById('import-file')!.click()}
          disabled={importing}
        >
          <Upload size={18} className="mr-2" /> Import backup
        </button>
        <input
          id="import-file"
          type="file"
          accept=".grantharo,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportFile(file);
          }}
        />
      </div>
      {importResult && (
        <div className="bg-[#EDE3CE]/50 border border-[#D8CFC2] rounded-lg p-3 text-xs">
          <div className="text-text font-medium mb-1">Import complete</div>
          <div className="text-muted">{importResult.imported} items restored{importResult.skipped > 0 ? ` (${importResult.skipped} skipped)` : ''}</div>
        </div>
      )}
      {importError && (
        <div className="bg-[#F7E7E7] border border-[#E2B8B8] rounded-lg p-3 text-xs text-[#7F1D1D]">
          {importError}
        </div>
      )}
      {importing && <p className="text-xs text-muted">Importing…</p>}
    </section>
  );
}
