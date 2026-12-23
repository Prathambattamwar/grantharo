import { v4 as uuidv4 } from 'uuid';
import {
  addTranslationHistory,
  clearTranslationHistory,
  getTranslationHistory,
} from '@/lib/db';
import type { TranslationHistory } from '@/types';

export type TranslationProviderId = 'browser' | 'google' | 'deepl' | 'offline';

export interface TranslationResult {
  sourceText: string;
  translatedText: string;
  sourceLang?: string;
  targetLang: string;
  provider: string;
  cached: boolean;
  error?: string;
}

export interface TranslationProvider {
  id: TranslationProviderId;
  label: string;
  translate(text: string, targetLang: string, sourceLang?: string): Promise<TranslationResult>;
}

declare global {
  interface Window {
    ai?: {
      translator?: {
        capabilities(): Promise<{
          available: 'no' | 'readily' | 'after-download';
        }>;
        createTranslator(options: {
          sourceLang?: string;
          targetLang: string;
        }): Promise<{
          translate(text: string): Promise<string>;
        }>;
      };
    };
  }
}

export {};

function resultOf(
  provider: string,
  text: string,
  targetLang: string,
  translated: string,
  sourceLang?: string
): TranslationResult {
  return {
    sourceText: text,
    translatedText: translated,
    sourceLang,
    targetLang,
    provider,
    cached: false,
  };
}

// Chrome built-in Translator API (self.ai / window.ai.translator).
// Absent in other browsers — callers must catch and fall back.
async function browserTranslate(
  text: string,
  targetLang: string,
  sourceLang?: string
): Promise<TranslationResult> {
  const translatorApi = (typeof window !== 'undefined' && (window as any).ai)?.translator;
  if (!translatorApi || typeof translatorApi.createTranslator !== 'function') {
    throw new Error('Browser Translate API is not available in this browser');
  }
  const capabilities = await translatorApi.capabilities?.();
  const available = capabilities?.available === 'readily' || capabilities?.available === 'after-download';
  if (!available) {
    throw new Error('Browser translation model is not available');
  }
  const translator = await translatorApi.createTranslator({ sourceLang, targetLang });
  const translated = await translator.translate(text);
  return resultOf('browser', text, targetLang, translated, sourceLang);
}

// Unofficial Google Translate endpoint, used only as a network fallback.
async function googleTranslate(
  text: string,
  targetLang: string,
  sourceLang?: string
): Promise<TranslationResult> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang || 'auto'}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google Translate failed (${res.status})`);
  const body = (await res.json()) as unknown[];
  const segments = body[0] as unknown[];
  const translated = segments
    .filter((s) => Array.isArray(s) && (s as unknown[])[0] != null)
    .map((s) => (s as unknown[])[0] as string)
    .join('');
  if (!translated) throw new Error('Google Translate returned an empty translation');
  const detected = body[2] as string | undefined;
  return resultOf('google', text, targetLang, translated, detected);
}

async function deeplTranslate(): Promise<TranslationResult> {
  throw new Error('DeepL translation requires a provider API key');
}

// Identity fallback: usable offline and in tests without keys or network.
async function offlineTranslate(text: string, targetLang: string): Promise<TranslationResult> {
  return resultOf('offline', text, targetLang, text);
}

const PROVIDERS: Record<TranslationProviderId, TranslationProvider> = {
  browser: { id: 'browser', label: 'Browser (built-in)', translate: browserTranslate },
  google: { id: 'google', label: 'Google Translate', translate: googleTranslate },
  deepl: { id: 'deepl', label: 'DeepL', translate: deeplTranslate },
  offline: { id: 'offline', label: 'Offline (identity)', translate: offlineTranslate },
};

export function resolveProvider(providerId?: string): TranslationProvider {
  return PROVIDERS[(providerId ?? 'browser') as TranslationProviderId] ?? PROVIDERS.browser;
}

/**
 * Translate text with the selected provider adapter, falling back through the
 * available providers until one works. Never throws — returns a result with
 * `error` set when every provider fails.
 */
export async function translateText(
  text: string,
  targetLang: string,
  options: { provider?: TranslationProviderId; sourceLang?: string } = {}
): Promise<TranslationResult> {
  if (!text?.trim()) {
    return resultOf('browser', '', targetLang, '');
  }
  const { provider: providerId = 'browser', sourceLang } = options;
  const first = resolveProvider(providerId);
  const fallbacks = providerId === 'browser' ? [PROVIDERS.offline] : [PROVIDERS.browser, PROVIDERS.offline];
  let lastError: unknown;
  for (const provider of [first, ...fallbacks]) {
    try {
      return await provider.translate(text, targetLang, sourceLang);
    } catch (e) {
      lastError = e;
    }
  }
  return {
    sourceText: text,
    translatedText: text,
    targetLang,
    provider: 'offline',
    cached: false,
    error: lastError instanceof Error ? lastError.message : 'Translation failed',
  };
}

/**
 * Translate a reader selection and persist the result to IndexedDB history.
 */
export async function translateSelection(
  selectedText: string,
  targetLang: string,
  providerId?: TranslationProviderId
): Promise<TranslationResult> {
  const result = await translateText(selectedText, targetLang, { provider: providerId });
  const entry: TranslationHistory = {
    id: uuidv4(),
    sourceText: result.sourceText,
    translatedText: result.translatedText,
    sourceLang: result.sourceLang,
    targetLang: result.targetLang,
    provider: result.provider,
    createdAt: new Date().toISOString(),
  };
  try {
    await addTranslationHistory(entry);
  } catch {
    // History persistence must never block a translation.
  }
  return result;
}

export { getTranslationHistory, clearTranslationHistory };
