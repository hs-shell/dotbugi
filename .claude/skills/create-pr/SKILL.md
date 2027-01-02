---
description: Use when the user asks to "make a PR" / "PR 만들어", "create a PR" / "PR 생성", "push and create PR", etc., or when a PR must be created after implementation is done
---

Create a Pull Request from the current branch. (Repository: `hs-shell/dotboogi`) Write the commit messages, PR title and body in English.

## Step 0: Refactoring

Use the `/refactor` skill to check that the changed code follows `.claude/rules/` and fix it. If there are fixes, include them in the commit.

## Step 1: Check the state

Run in parallel:

- `git status`
- `git log origin/main..HEAD --oneline`
- `git diff origin/main...HEAD --stat`

If on the main branch, stop and create a `<type>/<description>` branch first.

## Step 2: Pre-PR checks (same conditions as CI)

```
npx prettier --check . && npm run lint && npm run build && npm run test:coverage
```

- On failure, fix and run again.
- **Tests required**: if `src/` changed but no `*.test.ts(x)` changed, the `테스트 필수` check fails. Write tests first with `/write-test` (`/repro-test` for bugs). If the change truly needs none, state why in the body and ask a maintainer for the `no-test` label.
- Skim the changes with `/ponytail-review` and delete unneeded code.

## Step 3: PR title

Only squash merge is used, so the **PR title = main commit title**, and release-please determines the version from it.

- `<type>: <description>` (Conventional Commits), in English. type is from the `.github/workflows/pr-title.yml` list: `feat`/`fix`/`docs`/`refactor`/`perf`/`test`/`chore`/`ci`/`style`/`build`/`revert`
- Example: `feat: add assignment deadline D-day notification`. `feat` → minor, `fix` → patch, `feat!:`/`BREAKING CHANGE` → major.
- `pr-autolabel` adds the type label.

## Step 4: Body

`.github/PULL_REQUEST_TEMPLATE.md` is guidance written as comments. Write a body, in English, that answers the questions in the comments (the comments may be deleted).

- What it solves, other approaches considered, parts for reviewers to look at, tests added or changed. Before/after screenshots for UI changes.
- **`Closes #<number>` is required**. The `issue-link` check only looks at the body outside comments. If there is no issue, create one first with `/create-issue`.
- If users will notice the change, add a `## Release note` section with `- ko:`, `- en:`, `- ja:` and `- zh:`, one short line each (nouns or -습니다, no HTML). It goes to the update log on release. Leave the section out for internal changes.
- If you find an issue number in the branch or body, inherit the issue labels with `gh issue view <number> --json labels`.
- If the system specified an attribution line for the end, append it.

## Step 5: push + create

```
git push -u origin HEAD
gh pr create --repo hs-shell/dotboogi --base main --title "<title>" --body-file <body file> --assignee @me --label "<inherited labels>"
```

## Step 6: Result

Give the PR URL. Tell the user that the CodeRabbit review and coverage comment are posted automatically, and that it can be squash merged once `verify`, `issue-link`, `CodeRabbit` and `test-required` pass and there is 1 approval.
