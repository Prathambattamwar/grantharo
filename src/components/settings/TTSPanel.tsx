import { useState, useEffect } from 'react';
import type { UserSettings } from '@/types';

export function TTSPanel({
  settings,
  onChange,
}: {
  settings: UserSettings;
  onChange: (key: string, value: any) => void;
}) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      const updateVoices = () => setVoices(synth.getVoices());
      updateVoices();
      synth.addEventListener('voiceschanged', updateVoices);
      return () => synth.removeEventListener('voiceschanged', updateVoices);
    }
  }, []);

  return (
    <section className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="font-semibold text-text">Text-to-speech</h2>
      <p className="text-muted text-sm">Read text aloud using your system's built-in voice. Works offline.</p>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={settings.tts.enabled}
          onChange={(e) => onChange('tts.enabled', e.target.checked)}
          className="rounded border-border text-accent focus:ring-accent"
        />
        <div>
          <div className="text-text font-medium">Read aloud</div>
          <div className="text-muted text-xs">Use system TTS to read selected text aloud</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Playback rate</label>
          <input
            type="range" min="0.5" max="2.5" step="0.1"
            value={settings.tts.rate}
            onChange={(e) => onChange('tts.rate', Number(e.target.value))}
            className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <div className="flex justify-between text-xs text-muted mt-1">
            <span>0.5x</span>
            <span>{settings.tts.rate}x</span>
            <span>2.5x</span>
          </div>
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Voice</label>
          <select
            value={settings.tts.voice || ''}
            onChange={(e) => onChange('tts.voice', e.target.value || undefined)}
            className="input"
          >
            <option value="">System default</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-2 font-medium">Language</label>
          <select
            value={settings.tts.language}
            onChange={(e) => onChange('tts.language', e.target.value)}
            className="input"
          >
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
            <option value="es-ES">Spanish</option>
            <option value="fr-FR">French</option>
            <option value="de-DE">German</option>
            <option value="hi-IN">Hindi</option>
          </select>
        </div>
      </div>

      <div className="pt-4">
        <button
          className="btn-ghost flex items-center gap-2"
          onClick={() => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
          }}
        >
          <span className="text-xs">Test voice</span>
        </button>
        <p className="text-xs text-muted">
          {typeof window === 'undefined' || !('speechSynthesis' in window)
            ? 'Text-to-speech not supported in this browser.'
            : 'Supported — voices load from your operating system.'}
        </p>
      </div>
    </section>
  );
}
