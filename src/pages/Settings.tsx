import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import type { UserSettings, TranslationHistory } from '@/types';
import { Save, Upload, Download } from 'lucide-react';
import { exportBackup, importBackup, validateBackup } from '@/lib/backup';
import { getTranslationHistory, clearTranslationHistory } from '@/lib/db';

export function Settings({ settings }: { settings: UserSettings }) {
  const { updateSettings } = useAppStore();
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [history, setHistory] = useState<TranslationHistory[]>([]);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    getTranslationHistory().then((rows) => setHistory(rows));
  }, []);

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

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      await clearTranslationHistory();
      setHistory([]);
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Failed to clear history');
    } finally {
      setClearing(false);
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
    <div className="max-w-2xl space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <Save size={20} className="text-accent" />
        <h1 className="text-2xl font-serif font-bold text-text tracking-tight">Settings</h1>
      </div>
      <p className="text-muted">Configure Grantharo. All settings are stored locally on your device.</p>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">Reading appearance</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Theme</label>
            <select
              value={settings.reading.theme}
              onChange={(e) => update('reading.theme', e.target.value)}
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
              onChange={(e) => update('reading.fontSize', Number(e.target.value))}
              className="input"
            />
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Line height</label>
            <input
              type="number" step="0.1" min={1} max={3}
              value={settings.reading.lineHeight}
              onChange={(e) => update('reading.lineHeight', Number(e.target.value))}
              className="input"
            />
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Text alignment</label>
            <select
              value={settings.reading.textAlign}
              onChange={(e) => update('reading.textAlign', e.target.value)}
              className="input"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="justify">Justify</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">Text-to-speech</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.tts.enabled}
              onChange={(e) => update('tts.enabled', e.target.checked)}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <div>
              <div className="text-text font-medium">Read aloud</div>
              <div className="text-muted text-xs">Use system TTS to read text aloud</div>
            </div>
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Playback rate</label>
            <input
              type="range" min="0.5" max="2.5" step="0.1"
              value={settings.tts.rate}
              onChange={(e) => update('tts.rate', Number(e.target.value))}
              className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">Dictionary &amp; translation</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2 flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.dictionary.enabled}
              onChange={(e) => update('dictionary.enabled', e.target.checked)}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <div>
              <div className="text-text font-medium">Enable dictionary lookup</div>
              <div className="text-muted text-xs">Define selected words while reading</div>
            </div>
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Dictionary provider</label>
            <select
              value={settings.dictionary.provider}
              onChange={(e) => update('dictionary.provider', e.target.value)}
              className="input"
            >
              <option value="offline">Offline (built-in)</option>
              <option value="wiktionary">Wiktionary</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Translation target language</label>
            <select
              value={settings.translation.targetLang}
              onChange={(e) => update('translation.targetLang', e.target.value)}
              className="input"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="hi">Hindi</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">Translation provider</label>
            <select
              value={settings.translation.provider}
              onChange={(e) => update('translation.provider', e.target.value)}
              className="input"
            >
              <option value="browser">Browser (built-in)</option>
              <option value="google">Google Translate</option>
              <option value="deepl">DeepL</option>
              <option value="offline">Offline (no-op)</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">Translation history</h2>
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">Translations are stored locally on your device.</p>
          <button
            onClick={handleClearHistory}
            disabled={clearing}
            className="text-xs text-accent underline underline-offset-4 hover:text-accent/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear history
          </button>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-muted text-center py-4">No translations yet. Select text in a reader and translate it.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto border border-border rounded-lg p-3">
            {history.map((h) => (
              <div key={h.id} className="border-b border-border/50 pb-2 last:border-0 text-sm">
                <div className="text-text truncate">{h.sourceText}</div>
                <div className="text-accent font-medium truncate">{h.translatedText}</div>
                <div className="text-xs text-muted/70 flex justify-between">
                  <span>{h.provider} → {h.targetLang.toUpperCase()}</span>
                  <span>{new Date(h.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">AI assistant (optional)</h2>
        <p className="text-muted text-sm">Grantharo works fully offline. AI is optional and requires a provider API key you supply.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.ai.enabled}
              onChange={(e) => update('ai.enabled', e.target.checked)}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <div>
              <div className="text-text font-medium">Enable AI reading assistant</div>
              <div className="text-muted text-xs">Ask this book, summarize chapters, generate flashcards</div>
            </div>
          </div>
          <div>
            <label className="block text-xs text-muted mb-2 font-medium">AI provider</label>
            <select
              value={settings.ai.provider || 'none'}
              onChange={(e) => update('ai.provider', e.target.value)}
              className="input"
            >
              <option value="none">None</option>
              <option value="openai-compatible">OpenAI-compatible</option>
              <option value="nvidia">NVIDIA API</option>
              <option value="local">Local model</option>
            </select>
          </div>
        </div>
        <div className="pt-4">
          <label className="block text-xs text-muted mb-2 font-medium">API key (stored locally)</label>
          <input
            type="password"
            placeholder="••••••••"
            className="input"
          />
        </div>
        <p className="text-xs text-muted">Keys are never transmitted by Grantharo except to your chosen provider when you invoke AI features.</p>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-semibold text-text">Data &amp; backup</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <button className="btn-primary" onClick={handleExport}>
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
              if (file) handleImportFile(file);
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
    </div>
  );
}
