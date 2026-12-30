---
description: Use when the user asks to "implement this issue" / "이슈 구현해줘", "let's work on this" / "이거 작업하자", "start issue 3" / "#3 시작", "implement N", etc., or when an issue must be picked and implementation started
---

Implement a GitHub Issue. (Repository: `hs-shell/dotboogi`) Implementation follows the **ponytail** principles (only as much as needed, reuse what exists, confirm with tests).

## Step 1: Pick an issue

- If `$ARGUMENTS` has a number, use that issue; otherwise show the list with `/issues` and let the user choose. For work without an issue, create one first with `/create-issue`.

```
gh issue view <number> --repo hs-shell/dotboogi --json number,title,body,labels,assignees
```

- If the content is unclear or the scope needs judgment, analyze with `/analyze-issue <number>`, agree, and then start.

## Step 2: Branch

```
git fetch origin main
git checkout -b <type>/<number>-<short-description> origin/main
```

## Step 3: Design (briefly)

- Read the architecture in the root `CLAUDE.md` and find every place to change, plus callers, tests and docs (`docs/`).
- First look for existing utilities, hooks and components (`src/lib`, `src/hooks`, `src/components/ui`). Do not add new dependencies.
- If manifest permissions must be added, discuss with the user first.

## Step 4: Tests first

- Bug: first write a failing test that reproduces it with `/repro-test`.
- Feature: turn the done criteria into tests, then implement (`/write-test`).

## Step 5: Implement

1. Write in small units and check with the user at each step.
2. Follow the conventions in `.claude/rules/`.

## Step 6: Verify (same conditions as CI)

```
npx prettier --check . && npm run lint && npm run build && npm run test:coverage
```

Check that coverage of the changed files did not drop, and skim the changes with `/ponytail-review`.

## Step 7: Finish

Open a PR with `/create-pr`.
