import type { UserSettings } from '@/types';

export function AIPanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">AI assistant (optional)</h2>
      <p className="text-muted text-sm">Grantharo works fully offline. AI is optional and requires a provider API key you supply. No keys are hardcoded.</p>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={settings.ai.enabled}
          onChange={(e) => onChange('ai.enabled', e.target.checked)}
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
          onChange={(e) => onChange('ai.provider', e.target.value)}
          className="input"
        >
          <option value="none">None</option>
          <option value="openai-compatible">OpenAI-compatible</option>
          <option value="nvidia">NVIDIA API</option>
          <option value="local">Local model</option>
        </select>
      </div>

      <div className="pt-4">
        <label className="block text-xs text-muted mb-2 font-medium">API key (stored locally)</label>
        <input
          type="password"
          placeholder="••••••••"
          value={settings.ai.apiKey || ''}
          onChange={(e) => onChange('ai.apiKey', e.target.value)}
          className="input"
        />
      </div>
      <p className="text-xs text-muted">
        Keys are never transmitted by Grantharo except to your chosen provider when you invoke AI features. Book-scoped retrieval means only relevant passages are sent — never your entire book.
      </p>

      <div className="pt-4">
        <h3 className="text-xs font-semibold text-text uppercase tracking-wider mb-3">Capabilities</h3>
        <div className="grid gap-2 md:grid-cols-2">
          {[
            'Ask this book',
            'Explain selected text',
            'Simplify difficult concepts',
            'Summarize chapters',
            'Generate flashcards',
            'Generate MCQs',
          ].map((cap) => (
            <div key={cap} className="flex items-center gap-2 p-2 rounded-lg bg-background/50 border border-border/50 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              <span className="text-text">{cap}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
