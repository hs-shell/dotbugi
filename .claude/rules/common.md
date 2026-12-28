---
paths:
  - '**/*'
---

# Common rules (all languages)

- Comment language is **Korean**.
- Issues, PR titles/bodies, commit messages, internal docs and new test descriptions are written in **English** by default. An issue may be written in Korean when the user explicitly asks for it. Claude still answers the user in the user's language.
- **1 file = 1 responsibility.** Do not cram several responsibilities into one file with section separators (`// ----`); split the file.
- Add **"why"** comments to complex or non-obvious logic. Omit "what" when the code shows it.
- **No magic numbers or magic strings** — extract them into meaningful constants. (Keep LMS keywords and selectors in a single source, such as `lmsKeywords` in `@dotbugi/lms-parser`)
- Write TODO/FIXME as `// TODO(issue number): content`.
- Commit messages follow **Conventional Commits**. The allowed types are defined in `.github/workflows/pr-title.yml`: `feat`/`fix`/`docs`/`refactor`/`perf`/`test`/`chore`/`ci`/`style`/`build`/`revert`. Because of squash merge and release-please reading the PR title, **PR titles follow this rule too**.
- Prettier: single quote / semicolon / 120 width / 2-space / es5 trailing comma.

## Pre-PR checks (same conditions as CI)

Pass these before opening a PR (same conditions as the `pr-checks` workflow):

| Target                 | Check                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Format                 | `npx prettier --check .`                                                                   |
| Lint                   | `npm run lint`                                                                             |
| Type check + build     | `npm run build` (`tsc -b && vite build`)                                                   |
| Release manifest check | `node .github/scripts/check-release-manifest.mjs` (right after the build, verify no `key`) |
| Tests                  | `npm run test` (vitest)                                                                    |

To check extension behavior, run `npm run build` and load `dist/` unpacked at `chrome://extensions`. If you need to check Google Calendar (OAuth), use `npm run build:local` (same extension ID as the store).

> This project has no Rust/Python/DB — fmt/clippy/ruff/pytest/migration checks do not apply.
