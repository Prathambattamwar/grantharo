# Feature Status

| Feature | State | Notes |
|---|---|---|
| Local library metadata | Implemented | IndexedDB |
| Library search/status/grid/list | Implemented | Basic filtering and sorting |
| Original imported file storage | Implemented in current change | IndexedDB Blob store migration |
| Duplicate warning | Implemented | Filename + size heuristic only |
| TXT/HTML text reader | Implemented in current change | HTML is converted to text |
| EPUB rendering | Partially implemented | epub.js adapter; runtime validation needed |
| PDF rendering | Partially implemented | PDF.js canvas reader; runtime validation needed |
| Reading progress persistence | Partially implemented | EPUB location/PDF page |
| Highlights, notes, bookmarks | Partially implemented | EPUB selection + existing PDF workflow |
| Vocabulary and notebook | Partially implemented | Existing screens/services |
| Dictionary | Partially implemented | Offline/Wiktionary service |
| Translation | Partially implemented | Provider/CORS limitations apply |
| Text-to-speech | Partially implemented | Browser speech synthesis; native background playback unverified |
| Backup/restore | Partially implemented | Current archive does not include original binary book files |
| AI assistant | Partially implemented | Provider/RAG and secret handling need further work |
| Parallel Read / RSVP | Planned | Not verified as working |
| OPDS / Calibre / sync | Planned | No production service implemented |
| Windows installer / Android APK | Scaffolded | CI and physical device validation required |
| Vercel web deployment | Configured | Rebuild from Git-backed source and review access protection |

**Implemented** means a code path is wired. **Partially implemented** means meaningful gaps remain. Use **Tested** only after reproducible testing on that platform.


## Public website
- Implemented: responsive product landing page at `/`, navigation, FAQ accordion, platform cards, feature sections, and web-reader link at `/app`.
- Implemented: Windows preview artifact download link from GitHub Actions (ZIP contains the setup installer).
- Partially implemented: Android download card; links to build status because no verified APK artifact exists yet.
- The website mock UI is illustrative, not a claim that every pictured study feature is already implemented.
