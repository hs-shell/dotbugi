---
description: Use when the user asks to "write a test" / "테스트 써줘", "add tests" / "테스트 추가", "raise the coverage" / "커버리지 올려줘", etc., or when vitest tests matching a code change must be written (for bug reproduction tests use /repro-test)
---

Write **vitest** tests following this repository's patterns. A PR that changes `src/` must also change tests to pass the `테스트 필수` check. For a reproduction test before fixing a bug, use `/repro-test`.

## Step 1: State what to check in one sentence

"With what input / what is expected". If there is an issue, read the done criteria with `gh issue view <number> --repo hs-shell/dotboogi`.

## Step 2: Location

`src/__tests__/<target>.test.ts` (`.test.tsx` for components and hooks). **If a file for the same target already exists, add the case there**.

## Step 3: This repository's patterns

- vitest + jsdom, `globals: true`. Import the target with the `@/` alias.
- `src/__tests__/setup.ts` makes i18n return keys as they are — assert on translation keys for wording.
- Write new descriptions in English so that the behavior is clear. Leave existing Korean ones as they are.
- **Pure functions** (`src/lib`): call them directly with boundary and abnormal inputs and assert the results (`dateUtils.test.ts`, `stringUtils.test.ts`).
- **LMS HTML parsing**: without a fixture directory, put inline HTML into `document.body.innerHTML` or create it with `new DOMParser().parseFromString(html, 'text/html')` (`injectBadges.test.ts`, `vodDownload.test.ts`). The LMS parser itself is tested in the `@dotbugi/lms-parser` repository.
- **chrome.\* API**: fake only the needed methods with `vi.stubGlobal('chrome', …)` and the like (see `storage.test.ts`, `backgroundAuthRouting.test.ts`). Block `fetch` for the network.
- **Hooks and components**: there is no `@testing-library/react`. Render a small harness component with `createRoot` from `react-dom/client` + `act` to check (see `useCourseDataRefresh.test.tsx`). Do not add new dependencies. Do not test UI with no behavior, such as shadcn wrappers (`components/ui`).
- Time: `vi.useFakeTimers()` / `vi.setSystemTime()`.

## Step 4: Run

```
npx vitest run src/__tests__/<file name>   # this file only (full .test.ts / .test.tsx name)
npm run test:coverage                          # everything + coverage
```

If meaningful branches remain in `Uncovered Line #s` of a changed source file, add cases. Do not add meaningless assertions just to raise the number.

## Notes

- One case, one behavior.
- Assert on results visible from outside rather than implementation details.
