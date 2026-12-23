/* Grantharo — AI reading assistant provider architecture (RAG stub).
 *
 * Optional, provider-based, book-scoped Q&A. Grantharo works fully offline:
 * nothing in this file calls out to a provider unless the user has enabled AI
 * in Settings and supplied an API key. No API keys or secrets are embedded here.
 */

export interface TextChunk {
  id: string;
  /** Passage text. */
  text: string;
  /** Detected chapter heading preceding the passage, when present. */
  chapter?: string;
  /** Estimated 1-based page number within the book. */
  page?: number;
  /** 1-based index of the chunk within the document. */
  index: number;
}

export interface AIAnswer {
  answer: string;
  /** Chunks used to compose the answer, for citation in the UI. */
  sources: TextChunk[];
}

export type AIProviderName = 'none' | 'openai-compatible' | 'nvidia' | 'local';

export interface AIProviderConfig {
  baseURL?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export class AIProviderError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'AIProviderError';
  }
}

/** Abstract base class for AI providers. */
export abstract class AIProvider {
  readonly name: AIProviderName;
  readonly apiKey: string;
  protected readonly config: Required<AIProviderConfig>;

  protected constructor(name: AIProviderName, apiKey: string, config: AIProviderConfig = {}) {
    this.name = name;
    this.apiKey = apiKey;
    this.config = {
      baseURL: config.baseURL ?? '',
      model: config.model ?? 'default',
      temperature: config.temperature ?? 0.3,
      maxTokens: config.maxTokens ?? 512,
      timeoutMs: config.timeoutMs ?? 30000,
    };
  }

  /** False when the provider cannot make live requests (missing key/endpoint). */
  get isConfigured(): boolean {
    return Boolean(this.apiKey && this.config.baseURL);
  }

  abstract generateAnswer(chunks: TextChunk[], question: string): Promise<AIAnswer>;

  /** POST a JSON chat request with a hard timeout. */
  protected async fetchChat(url: string, body: unknown, extraHeaders: Record<string, string> = {}): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);
    try {
      return await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(body),
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  /** Render chunks as numbered, citable passages for the system prompt. */
  protected buildContext(chunks: TextChunk[]): string {
    return chunks
      .map((c) => {
        const ref = c.chapter ? `[${c.index}] ${c.chapter}` + (c.page ? `, p.${c.page}` : '') : `[${c.index}]` + (c.page ? ` p.${c.page}` : '');
        return `${ref}: ${c.text}`;
      })
      .join('\n\n');
  }
}

function systemPrompt(context: string): string {
  return `You are Grantharo's reading assistant. Answer using only the provided book passages.
Cite passages with their bracketed numbers, e.g. [1]. If the answer is not supported by the
passages, say so. Be concise.

Book passages:
${context || '(no passages available)'}`;
}

export class OpenAICompatibleProvider extends AIProvider {
  readonly name = 'openai-compatible' as const;

  constructor(apiKey: string, config: AIProviderConfig = {}) {
    super('openai-compatible', apiKey, { baseURL: 'https://api.openai.com/v1', ...config });
  }

  async generateAnswer(chunks: TextChunk[], question: string): Promise<AIAnswer> {
    if (!this.isConfigured) {
      return { answer: 'OpenAI-compatible provider is not configured: a base URL and API key are required.', sources: [] };
    }
    const context = this.buildContext(chunks);
    const base = this.config.baseURL.replace(/\/+$/, '');
    const res = await this.fetchChat(`${base}/chat/completions`, {
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt(context) },
        { role: 'user', content: question },
      ],
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
      stream: false,
    }, { Authorization: `Bearer ${this.apiKey}` });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new AIProviderError(`OpenAI-compatible request failed (${res.status}): ${text || res.statusText}`, res.status);
    }
    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content ?? 'No answer returned.';
    return { answer, sources: chunks };
  }
}

export class NVIDIAProvider extends AIProvider {
  readonly name = 'nvidia' as const;

  constructor(apiKey: string, config: AIProviderConfig = {}) {
    super('nvidia', apiKey, { baseURL: 'https://integrate.api.nvidia.com/v1', model: 'nvidia/nemotron', ...config });
  }

  async generateAnswer(chunks: TextChunk[], question: string): Promise<AIAnswer> {
    if (!this.isConfigured) {
      return { answer: 'NVIDIA provider is not configured: an API key is required.', sources: [] };
    }
    const context = this.buildContext(chunks);
    const base = this.config.baseURL.replace(/\/+$/, '');
    const res = await this.fetchChat(`${base}/chat/completions`, {
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt(context) },
        { role: 'user', content: question },
      ],
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
      stream: false,
    }, { Authorization: `Bearer ${this.apiKey}` });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new AIProviderError(`NVIDIA request failed (${res.status}): ${text || res.statusText}`, res.status);
    }
    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content ?? 'No answer returned.';
    return { answer, sources: chunks };
  }
}

/** Local model provider — stub. Local inference is not bundled with Grantharo yet. */
export class LocalProvider extends AIProvider {
  readonly name = 'local' as const;

  constructor(apiKey: string, _config: AIProviderConfig = {}) {
    super('local', apiKey, _config);
  }

  get isConfigured(): boolean {
    return false;
  }

  async generateAnswer(): Promise<AIAnswer> {
    return {
      answer: 'Local model provider is a stub: local inference is not bundled with Grantharo yet. Use OpenAI-compatible or NVIDIA in Settings, or keep AI disabled for fully offline use.',
      sources: [],
    };
  }
}

export function createProvider(name: AIProviderName, apiKey: string, config?: AIProviderConfig): AIProvider {
  switch (name) {
    case 'openai-compatible':
      return new OpenAICompatibleProvider(apiKey, config);
    case 'nvidia':
      return new NVIDIAProvider(apiKey, config);
    case 'local':
      return new LocalProvider(apiKey, config);
    default:
      throw new AIProviderError(`Unknown AI provider: ${name}`);
  }
}

export function providerLabel(name: AIProviderName): string {
  const labels: Record<AIProviderName, string> = {
    none: 'None',
    'openai-compatible': 'OpenAI-compatible',
    nvidia: 'NVIDIA API',
    local: 'Local model',
  };
  return labels[name];
}

/** Detect chapter-like headings while scanning paragraphs. */
const CHAPTER_RE = /^(chapter|part|section|book)\s+([^\n]{0,60})\s*$/i;

/** Split book text into citable passages with chapter/page references. */
export function chunkText(
  text: string,
  options: { targetChars?: number; chunksPerPage?: number } = {},
): TextChunk[] {
  const targetChars = options.targetChars ?? 1000;
  const chunksPerPage = Math.max(1, options.chunksPerPage ?? 3);

  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const chunks: TextChunk[] = [];
  let current = '';
  let chapter: string | undefined;

  const flush = () => {
    const trimmed = current.trim();
    if (!trimmed) return;
    chunks.push({
      id: `chunk-${chunks.length + 1}`,
      text: trimmed,
      chapter,
      page: Math.floor(chunks.length / chunksPerPage) + 1,
      index: chunks.length + 1,
    });
    current = '';
  };

  for (const para of paragraphs) {
    const m = para.match(CHAPTER_RE);
    if (m && para.length < 120) {
      if (current.trim()) flush();
      chapter = m[0];
    }
    if (current && (current + '\n\n' + para).length > targetChars) {
      flush();
    }
    current = current ? `${current}\n\n${para}` : para;
  }
  flush();

  if (chunks.length === 0 && text.trim()) {
    chunks.push({
      id: 'chunk-1',
      text: text.trim().slice(0, targetChars),
      chapter,
      page: 1,
      index: 1,
    });
  }
  return chunks;
}

/**
 * Book-scoped Q&A entry point.
 * Returns a friendly offline message when AI is disabled or no API key is
 * configured — Grantharo keeps working without any AI provider.
 */
export async function generateAnswer(
  bookTextChunks: TextChunk[],
  question: string,
  provider: AIProviderName,
  apiKey: string,
): Promise<AIAnswer> {
  if (provider === 'none' || !apiKey) {
    return {
      answer: "Grantharo works fully offline — AI is optional. Enable the reading assistant in Settings and add an API key to ask questions about this book.",
      sources: [],
    };
  }

  const p = createProvider(provider, apiKey);
  try {
    return await p.generateAnswer(bookTextChunks, question);
  } catch (e) {
    if (e instanceof AIProviderError) {
      return { answer: `AI request failed: ${e.message}`, sources: [] };
    }
    return { answer: `AI request failed: ${e instanceof Error ? e.message : String(e)}`, sources: [] };
  }
}
