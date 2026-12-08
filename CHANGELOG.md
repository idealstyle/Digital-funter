# Changelog

All notable project changes are recorded here. This project is currently pre-1.0; breaking changes may occur between releases.

## 0.6.0 — 2026-12-08
### Changed
- Rebranded the application, documentation, API identity, metadata, and app icon to Digital Funter.
- Rebuilt the chat page with corrected React state and message submission flow.
- Updated repository documentation, Windows setup instructions, and community policies.
- Refined API CORS configuration and API description/version metadata.
- Updated CI to run backend tests, frontend lint, and frontend production build.
- Upgraded Next.js, React, and ESLint to stable maintained versions and corrected flat-config module resolution.

### Known limitations
- Usage quota state is currently in-memory on the backend and browser-local on the frontend; it is not durable across distributed API instances.
- Starter phrase-based safety checks are not comprehensive.
- Research retrieval, auditable citations, durable accounts, and chat history are not yet implemented.
