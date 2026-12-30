---
description: Use when the user asks to "analyze this issue" / "이슈 분석", "find where this problem is" / "이 문제 어디 있는지 찾아", "find the cause of this bug" / "이 버그 원인 찾아줘", "analyze issue N", "find the cause before implementing" / "구현 전에 원인 파악", etc., or when the cause and location of a reported issue must be found in the code
---

An **analysis skill that reads a reported GitHub Issue and finds where in the code the problem is and what causes it**. (Repository: `hs-shell/dotboogi`)

Open-source issues are closer to user **reports**. The purpose of this skill is for the **developer to understand the cause and location** before implementing — not to write the analysis back as a comment on the reporter's issue (by default). **Report the result to the developer in the conversation.**

## Step 1: Load the issue

- If `$ARGUMENTS` has a number, use that issue; otherwise show the list with `/issues` and have the user choose.

```
gh issue view <number> --repo hs-shell/dotboogi --json number,title,body,labels,author
```

## Step 2: Trace the cause and location (no guessing)

Start from the symptom and dig into the related code.

1. **Find the location**: first narrow down related files with `hedwig-cg search "<English keywords>"` (query in English). Open the seed `file:line` with `Read`, and confirm specific symbols with `Grep`.
   - Area hints: LMS parsing (VOD/attendance/assignments/quizzes) → shared package `@dotbugi/lms-parser` (hs-shell/dotbugi-lms-parser — fixes go to that repository), injection and aggregation → `src/lib/fetchCourseData.ts`·`fetchHtml.ts`·`useCourseData.tsx`, duplicates → key generators (`makeVodKey`, etc.), UI → `src/popover/`.
2. **Cause hypothesis**: form a hypothesis about which code path produces the symptom and verify it against the code. For LMS HTML parsing problems, look at the package's selectors/keywords (`lmsKeywords`) and parsing logic.
3. **Validity/duplicates**: whether it is reproducible, whether there is enough information, whether it is a duplicate — `gh issue list --repo hs-shell/dotboogi --search "<keyword>" --state all`.

## Step 3: Report to the developer (conversation)

Summarize the following in the conversation. Distinguish confirmed facts from guesses and cite files and lines.

- **Probable cause**: `src/lib/fetchCourseData.ts:NN` — what is wrong and why
- **Impact**: which features break
- **Validity**: valid / not enough information / duplicate (→ `#N`) / out of scope
- **Recommended next step**: direction of the fix; if ready to start, `/implement <number>`

## Step 4: (optional) Ask the author for information — OFF by default

Do not write the analysis to the issue automatically. **Only when a real lack of information blocks progress**, and the user explicitly asks, leave a comment in English asking the author for more information.

```
gh issue comment <number> --repo hs-shell/dotboogi --body "<request for the needed information, in English>"
```

## Notes

- The reporter is not always right — verify with code/behavior before judging.
- This skill's scope ends at analysis. Implement separately with `/implement` (1 PR = 1 Issue).
