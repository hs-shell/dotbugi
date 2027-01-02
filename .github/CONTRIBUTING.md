# Contributing Guide

English | [한국어](CONTRIBUTING.ko.md)

## 1. Issue first

Every change **needs an issue first** (`1 PR = 1 Issue`). Write issues in English by default; Korean is also fine if you are more comfortable with it.

1. Search the [issue list](https://github.com/hs-shell/dotboogi/issues) for an existing one.
2. If there is none, pick a template (bug / feature request / task), open an issue, and agree on the direction there.
3. For usage questions, use [Discussions](https://github.com/hs-shell/dotboogi/discussions).

## 2. Development environment

```bash
nvm use            # Node 24 (`nvm install` the first time)
npm install        # Install dependencies (sets up the husky git hooks automatically)
```

### Commands

| Command                | Purpose                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`          | Vite dev server. The crx plugin is left out and there is no HTML entry point, so nothing renders on its own. Build and load to test behavior |
| `npm run build`        | Type check + production build → `dist/` (same as the store upload)                                                                           |
| `npm run build:mock`   | Mock build for development: fetches real LMS data for the courses in `.env.mock`, with date filters off ([below](#mock-build-envmock))       |
| `npm run build:local`  | Local test build: same extension ID as the store, marked `DEV` ([below](#testing-google-calendar-integration-locally))                       |
| `npm run preview`      | `vite preview`. Not useful in practice, since the extension build has no HTML entry point                                                    |
| `npm run lint`         | ESLint                                                                                                                                       |
| `npm run format`       | Format everything with Prettier                                                                                                              |
| `npm run test`         | Run the tests once (Vitest)                                                                                                                  |
| `npm run test:watch`   | Test watch mode                                                                                                                              |
| `npm run docs:dev`     | Dev server for the docs site (VitePress)                                                                                                     |
| `npm run docs:build`   | Build the docs site                                                                                                                          |
| `npm run docs:preview` | Preview the docs site build                                                                                                                  |

To build for the beta channel, prefix with `RELEASE_CHANNEL=beta`. (e.g. `RELEASE_CHANNEL=beta npm run build`)

Before opening a PR, run the same checks as CI (`verify`) locally: `npx prettier --check .` → `npm run lint` → `npm run build` → `node .github/scripts/check-release-manifest.mjs` → `npm run test`

### Mock build (`.env.mock`)

Use this to check the UI with specific courses or data from a past semester. The content script still runs on LMS pages, so **you need to be logged in to the LMS**.

`.env.mock` is not included in the repository (`.gitignore`), so create it by copying the example file: `cp .env.mock.example .env.mock`

| Variable                     | Behavior                                                                                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_MOCK`                  | Must be `true` to turn on mock behavior (hardcoded mockData, simulated calendar token expiry, debug badge, short timers)                                                                  |
| `VITE_MOCK_COURSES`          | Instead of reading the course list from the page, fetches real LMS data for the given courses (a JSON array). If left empty (when `VITE_MOCK=true`), only the hardcoded mockData is shown |
| `VITE_MOCK_SKIP_DATE_FILTER` | Turns off the deadline and period filters so past-semester courses show too (on if it has any value; delete the line to turn it off)                                                      |

`build:mock` always uses the development OAuth client_id, and if `VITE_MOCK=true` it reproduces an expired calendar token state at startup.

### Loading the extension

After `npm run build`, turn on Developer mode in `chrome://extensions` and use **Load unpacked** on `dist/` to check it.

### Testing Google Calendar integration locally

An extension loaded unpacked gets its ID from the folder path, so Google sign-in is rejected. Use a **local test build** instead.

```bash
npm run build:local                          # Same extension ID as the stable item
RELEASE_CHANNEL=beta npm run build:local     # Same extension ID as the beta item
```

- The store item's public key (`key`) is added to the manifest, so the build gets the same extension ID as the store version. It is shown with a green `DEV` icon and a `(Dev)` name.
- It cannot be loaded alongside an installed store version with the same ID, so **remove the store version** or test in a **separate Chrome profile**.
- This build cannot be uploaded to the store (CI checks whether `key` is included).

## 3. Workflow

1. **Fork** the repository and create a branch. (`<type>/<short-description>`, e.g. `fix/vod-parse`, `feat/123-quiz-filter`)
2. Make your changes and commit. The pre-commit hook runs `prettier` + `eslint --fix` on changed files.
3. Open a PR.
   - **Title**: Conventional Commits format (on squash merge this title becomes the commit message and is used to compute the version)
   - **Body**: Reference the linked issue as `Closes #123`.
   - **Tests**: If you changed `src/`, also change the tests (`*.test.ts(x)`) that check the changed behavior. For changes that need no test (copy or style only, etc.), explain why in the PR and a maintainer will add the `no-test` label.
4. It is merged once the required checks pass and it has 1 approval.
   - Issue reference check (`issue-link`)
   - `prettier` / `lint` / `build` / manifest check / `test` + coverage (`verify`)
   - Whether source changes come with test changes (`test-required`)
   - CodeRabbit AI code review
   - Coverage is posted as a PR comment, both overall and for the files changed in the PR.
   - The PR title check (`validate`) also runs, so make sure it passes.
5. After you address review feedback, a maintainer merges it.

## 4. Commit / PR title rules (Conventional Commits)

Write PR titles, PR bodies and commit messages in English.

```text
<type>: <description>

feat: add D-day alerts for assignment deadlines
fix: correct VOD attendance parsing
docs: tidy up the contributing guide
```

| type       | Purpose                                                 |
| ---------- | ------------------------------------------------------- |
| `feat`     | New feature                                             |
| `fix`      | Bug fix                                                 |
| `docs`     | Documentation                                           |
| `refactor` | Structural improvement with no behavior change          |
| `perf`     | Performance improvement                                 |
| `test`     | Tests                                                   |
| `style`    | Changes with no effect on code meaning, like formatting |
| `build`    | Build and dependencies                                  |
| `ci`       | CI configuration                                        |
| `chore`    | Other                                                   |
| `revert`   | Revert                                                  |

## 5. Code style

- Prettier: single quotes, semicolons, 120 character width, 2 spaces, ES5 trailing commas
- Path alias `@/` → `./src`
- Write comments in Korean, and explain the "why" for complex logic.
- User-facing strings go through i18n (`react-i18next`).
