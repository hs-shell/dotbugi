---
paths:
  - 'src/**/*.ts'
  - 'src/**/*.tsx'
  - '*.config.ts'
---

# TypeScript / React rules

- **Declare types explicitly.** Avoid `any` — if unavoidable, comment why.
- React uses **function components + hooks**. No class components.
- Import order: external libraries → internal modules (`@/...` or relative paths) → styles. Blank line between groups.
- Path alias `@/` → `./src`.
- Components/modules: 1 file, 1 responsibility.
- **LMS scraping is DOMParser-based** (not an API). The parsers live in the shared package `@dotbugi/lms-parser` (separate repository hs-shell/dotbugi-lms-parser), and the extension uses them by injecting the browser `fetchHtml` in `src/lib/fetchCourseData.ts`. Fix parsers in the package repository.
- Deduplication goes through the **key generators** (`src/lib/generateKey.ts`: `makeVodKey`, `makeItemKey` for assignments and quizzes, `makeVodGroupKey`) — so that key mismatches do not leak duplicates.
- Content script UI is isolated with **Shadow DOM** (through the `src/popover/lib/ShadowRootContext.tsx` context).
- background ↔ content communicate by chrome message passing (issuing Google OAuth tokens, etc.).
- User-visible strings go through i18n (`react-i18next`); the default language is Korean.
