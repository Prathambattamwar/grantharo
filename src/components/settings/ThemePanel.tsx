import type { UserSettings } from '@/types';

export function ThemePanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  const themes = [
    { key: 'light', label: 'Light', color: '#F7F1E3' },
    { key: 'dark', label: 'Dark', color: '#1a1715' },
    { key: 'sepia', label: 'Sepia', color: '#F5F1E7' },
    { key: 'warm-paper', label: 'Warm paper', color: '#F7F1E3' },
  ];

  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Theme</h2>
      <p className="text-muted text-sm">Choose the reading canvas theme. Applied per-book and remembered.</p>

      <div className="grid gap-3 md:grid-cols-4">
        {themes.map((t) => {
          const active = settings.reading.theme === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onChange('reading.theme', t.key)}
              className={`rounded-xl p-4 flex flex-col items-center justify-center gap-2 border-2 transition-colors ${
                active
                  ? 'border-accent bg-surface/50'
                  : 'border-transparent hover:border-border/50'
              }`}
              aria-pressed={active}
            >
              <div
                className="w-12 h-12 rounded-lg"
                style={{
                  backgroundColor:
                    t.key === 'dark' ? '#1a1715' : t.key === 'sepia' ? '#F5F1E7' : '#F7F1E3',
                  color: t.key === 'dark' ? '#F7F1E3' : '#2C241E',
                }}
              >
                {active ? (
                  <div className="w-3 h-3 rounded-full bg-accent" />
                ) : null}
              </div>
              <span className="text-xs font-medium text-text">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-4">
        <label className="block text-xs text-muted mb-2 font-medium">Font family</label>
        <select
          value={settings.reading.fontFamily}
          onChange={(e) => onChange('reading.fontFamily', e.target.value)}
          className="input"
        >
          <option value="serif">Serif (Merriweather)</option>
          <option value="sans-serif">Sans-serif (Inter)</option>
          <option value="monospace">Monospace</option>
        </select>
      </div>

      <div className="pt-4">
        <label className="block text-xs text-muted mb-2 font-medium">Default highlight color</label>
        <div className="flex gap-2">
          {['yellow', 'red', 'green', 'blue', 'violet'].map((color) => {
            const active = settings.reading.highlightColor === color;
            const colorMap: Record<string, string> = {
              yellow: '#FFFF00',
              red: '#FFB3BA',
              green: '#BAFFC9',
              blue: '#BAE1FF',
              violet: '#E6CCFF',
            };
            return (
              <button
                key={color}
                onClick={() => onChange('reading.highlightColor', color)}
                className={`w-8 h-8 rounded-full border-2 ${active ? 'ring-2 ring-accent' : ''}`} style={{ backgroundColor: colorMap[color] }}
                aria-pressed={active}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
