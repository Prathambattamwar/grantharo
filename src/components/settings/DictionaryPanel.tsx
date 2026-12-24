import type { UserSettings } from '@/types';

export function DictionaryPanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Dictionary</h2>
      <p className="text-muted text-sm">Look up word definitions while reading. Select any word in the reader to see its definition.</p>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={settings.dictionary.enabled}
          onChange={(e) => onChange('dictionary.enabled', e.target.checked)}
          className="rounded border-border text-accent focus:ring-accent"
        />
        <div>
          <div className="text-text font-medium">Enable dictionary lookup</div>
          <div className="text-muted text-xs">Select text while reading to view definitions</div>
        </div>
      </div>

      <div>
        <label className="block text-xs text-muted mb-2 font-medium">Dictionary provider</label>
        <select
          value={settings.dictionary.provider}
          onChange={(e) => onChange('dictionary.provider', e.target.value)}
          className="input"
        >
          <option value="offline">Offline (built-in)</option>
          <option value="wiktionary">Wiktionary (online)</option>
        </select>
      </div>

      <div className="pt-4">
        <h3 className="text-xs font-semibold text-text uppercase tracking-wider mb-3">Sample definitions (offline)</h3>
        <div className="space-y-2">
          {[
            { word: 'serendipity', def: 'The occurrence of fortunate discoveries by accident.' },
            { word: 'ephemeral', def: 'Lasting for a very short time.' },
            { word: 'quintessential', def: 'Representing the most perfect example of a quality.' },
          ].map((item) => (
            <div key={item.word} className="flex justify-between items-start p-3 rounded-lg bg-background/50 border border-border/50">
              <div>
                <div className="text-text font-semibold">{item.word}</div>
                <div className="text-muted text-xs">{item.def}</div>
              </div>
              <span className="text-accent text-xs font-mono">offline</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
