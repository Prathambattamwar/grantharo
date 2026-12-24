# Security and Privacy

- No mandatory account or remote storage.
- Treat imported EPUB/PDF/HTML/archive data as untrusted.
- Disable scripted EPUB content by default.
- Do not inject imported HTML with `dangerouslySetInnerHTML`.
- Electron: preserve context isolation and disabled renderer Node integration; expose only narrow validated preload APIs.
- Open external links in the system browser.
- Never commit API keys or expose them in client bundles/logs.
- Explain that browser-local keys are not stored in a secure secrets vault.
- Validate backup structure/version before import; do not clear current data until validation and user confirmation.
- Avoid logging book contents, private notes, or vocabulary.
