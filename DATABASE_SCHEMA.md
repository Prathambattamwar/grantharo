# Grantharo — Database Schema

Local-first, IndexedDB-backed schema. All data lives on the user's device; nothing leaves without an explicit backup export.

## Entity-relationship summary

```
Book (1) ─────< (N) Annotation
Book (1) ─────< (N) ReadingSession
Collection (1) ─────< (N) Book  (via book.collections array)
Book (1) ─────< (N) VocabularyWord
```

## Stores

### books
| Key | Indexes |
|-----|---------|
| `id` (PK) | `by-status`, `by-addedAt`, `by-lastReadAt` |

Fields: `id, title, author, publisher?, format, path, size, coverPath?, totalPages?, progress, lastReadAt?, addedAt, status, rating?, tags[], collections[], isFavorite, lastPosition?`

### collections
| Key | Indexes |
|-----|---------|
| `id` (PK) | `by-name` |

Fields: `id, name, color, bookIds[], createdAt`

### annotations
| Key | Indexes |
|-----|---------|
| `id` (PK) | `by-bookId`, `by-type` |

Fields: `id, bookId, chapterId?, type ('highlight'\|'note'\|'bookmark'), color?, text?, note?, location {cfi?, page?, offset?}, excerpt, createdAt, updatedAt`

### vocabulary
| Key | Indexes |
|-----|---------|
| `id` (PK) | `by-word`, `by-bookId` |

Fields: `id, word, definition?, phonetic?, partOfSpeech?, synonyms[], antonyms[], origin?, bookId?, location?, isFavorite, createdAt`

### settings
| Key | Indexes |
|-----|---------|
| `key` (PK = 'user') | none |

Fields: full `UserSettings` object (reading, tts, dictionary, translation, ai, keyboardShortcuts)

### readingSessions
| Key | Indexes |
|-----|---------|
| `id` (PK) | `by-bookId` |

Fields: `id, bookId, startedAt, pagesRead, durationSec`

## Migration strategy

Schema version is pinned at `1` in `src/lib/db.ts`. Future versions use the `idb` `upgrade` callback with versioned `db.createObjectStore` / index additions. Never delete or rename stores; additive changes only.

## Backup/restore

Backup = JSON serialization of all six stores. Restore = clear stores, write records back, re-index automatically via `idb`.
