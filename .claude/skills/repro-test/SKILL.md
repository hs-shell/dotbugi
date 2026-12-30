---
description: Use when the user asks for a "reproduction test" / "재현 테스트", "repro test", "write the bug reproduction test first" / "버그 재현 테스트 먼저", to "write a failing test" / "failing test 만들어", to "catch this bug with a test" / "이 버그 테스트로 잡아", etc., or when a failing test that reproduces a bug must be written before fixing it
---

A skill that **first writes a failing test (vitest) reproducing a bug** before fixing it. (Goal-Driven: for bugs, reproduction test first → then make it pass)

It helps to find the location of the cause of the issue/report first with `/analyze-issue` and then move on to this skill.

## Step 1: Pin down the reproduction conditions

- For a bug issue, read the symptom and input with `gh issue view <number> --repo hs-shell/dotboogi --json title,body`.
- Summarize in one sentence "with what input / what was expected / what actually happens".

## Step 2: Write the test (this project's pattern)

- Location: `src/__tests__/<target>.test.ts` (prefer adding a case to an existing file; otherwise create a new one).
- Framework: **vitest** (`import { describe, it, expect } from 'vitest'`); import the target with the `@/` alias.
- **HTML parsing bugs**: there is no fixture directory — **write an inline HTML snippet, create a Document with DOMParser** and feed it to the parser. (For bugs in the LMS parser itself, write the reproduction test in the `@dotbugi/lms-parser` repository)
  ```ts
  function makeDoc(html: string): Document {
    return new DOMParser().parseFromString(html, 'text/html');
  }
  ```
- **Logic bugs** (deduplication/dates/key generation, etc.): call the function (`makeVodKey`, `deduplicateInto`, `dateUtils`, etc.) directly with the bug-triggering input and assert.
- Write assertions for the **expected behavior** (the result once fixed) — it should fail now.

## Step 3: Confirm failure (Red)

```
npm run test
```

- Confirm that the new test **fails**. If it does not, the bug was not reproduced — narrow the conditions again (if it already passes, the bug may be elsewhere or already fixed → tell the user).

## Step 4: Hand off

- Once you have confirmed the reproduction test is red, move on to `/implement <number>` (or fix directly) and fix it **so that this test passes (Green)**.
- After the fix, confirm with `npm run test` that this test and the whole suite (298+) pass.

## Notes

- Keep the reproduction test **minimal**, focused on the bug case — do not add unrelated cases.
- Write new test descriptions in English, so that "why this is a bug" is clear. Leave existing Korean ones as they are.
