---
description: Use when the user asks for the "issue list" / "이슈 목록", to "check the to-dos" / "할 일 확인", "issues", etc., or when the current issue status must be understood before starting work
---

A skill that lists GitHub Issues. (Repository: `hs-shell/dotboogi`)

## Step 1: Query issues

```
gh issue list --repo hs-shell/dotboogi --state open \
  --json number,title,labels,assignees --limit 100
```

- If a project board is used and you also want Status, try `gh project item-list <project number> --owner hs-shell --format json`. Here `<project number>` is **the project number, not an issue number** (e.g. board #1 → `1`). If there is no board, or it fails for lack of the `read:project` scope, skip it (print only the issue list).

## Step 2: Output

Print number · title · labels · assignees as a table.

- By default only open issues. If the user asks, show all with `--state all`.
- For tracker issues (those with sub-issues), also show the progress badge (`n/m`) if there is one.
