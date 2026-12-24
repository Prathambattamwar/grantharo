# Provider and API Boundaries

The core reader does not require a GRANTHARO HTTP API. Domain operations should be local TypeScript services backed by IndexedDB.

## Optional AI adapter
```ts
export interface AIProvider {
  id: string;
  label: string;
  complete(input: {
    prompt: string;
    context: Array<{ text: string; source: string }>;
    signal?: AbortSignal;
  }): Promise<{ text: string }>;
}
```

UI components should call provider adapters, not hardcode vendor endpoints. NVIDIA and OpenAI-compatible providers are optional. No provider key is needed for reading, local search, notes, or highlights.

## Secret handling
A browser-only app cannot hide a secret from its own user or browser tooling. Never ship long-lived keys in a Vite client bundle or public `VITE_*` variables. Options are a user-managed local key (with a clear warning), a local model endpoint, or a future trusted proxy (which adds a hosted service and possible cost).

## Translation
Expose provider availability and credential requirements. Do not imply hosted translation services are free or credential-free.

## Future synchronisation
No sync API exists yet. A real sync protocol must define encryption, device identity, conflict resolution, deletion tombstones, retries, and recovery.
