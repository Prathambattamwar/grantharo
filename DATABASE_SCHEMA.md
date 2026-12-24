# GRANTHARO Database Schema

The browser build uses IndexedDB database `grantharo`. Version 2 adds `bookFiles` additively; version 1 user data is retained.

| Store | Key | Purpose |
|---|---|---|
| books | id | Metadata, reading status/progress, tags |
| collections | id | Named collections and book IDs |
| annotations | id | Highlights, notes, excerpts, bookmarks |
| vocabulary | id | Saved words and dictionary metadata |
| settings | key | User settings |
| readingSessions | id | Session records |
| translationHistory | id | Saved translations |
| bookFiles | id | Source Blob, filename, MIME type, timestamp |

Relationships: annotations and sessions reference a book ID; vocabulary optionally references a book; collections contain book IDs; bookFiles uses the same ID as its book metadata record.

## File references
New book metadata stores `grantharo-file://<id>`. Source bytes live in `bookFiles`. The reader creates a temporary object URL when opening and revokes it when closing. Legacy object URLs cannot be reconstructed after their originating browser session ends.

## Backup limitation
The existing backup module exports metadata, annotations, vocabulary, and settings. It does not yet promise archival of source book bytes. Do not label a backup as a complete library archive until file payloads and hashes are included.

## Migration rules
Migrations are additive; never recreate existing stores or clear metadata during upgrades. Preserve annotation and progress IDs when metadata changes.
