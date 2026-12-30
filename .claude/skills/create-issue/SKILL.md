---
description: Use when the user asks to "create an issue" / "이슈 만들어", "report a bug" / "버그 등록", "open a feature request issue" / "기능 제안 이슈", "add a task" / "작업 추가", etc., or when new work or a report must be registered as a GitHub Issue
---

Create a GitHub Issue by **filling in the issue template (`.github/ISSUE_TEMPLATE/`) as is**. (Repository: `hs-shell/dotboogi`) Write the title and body in English by default, or in Korean when the user explicitly asks for it.

`gh issue create` does not apply YAML form templates, so read the template file and render the same body the web form would produce.

## Step 1: Check for duplicates

```
gh issue list --repo hs-shell/dotboogi --state all --search "<keywords>" --limit 10
```

If there is a similar issue, show it to the user and ask whether to create a new one or comment on it.

## Step 2: Type → template

| Type                    | Template                                     | Labels                                          |
| ----------------------- | -------------------------------------------- | ----------------------------------------------- |
| Bug                     | `.github/ISSUE_TEMPLATE/bug_report.yml`      | `bug`                                           |
| Feature request         | `.github/ISSUE_TEMPLATE/feature_request.yml` | `feat`                                          |
| Task (docs/CI/refactor) | `.github/ISSUE_TEMPLATE/task.yml`            | `chore`/`docs`/`ci`/`refactor` as fits the work |

- If unsure, ask. Do not add a prefix such as `[Bug]` or a Conventional Commits prefix (`fix:`) to the title — the label shows the type.

## Step 3: Render the body

1. Read the template file.
2. Convert the `body:` items into what the GitHub form would output.
   - Do not include `markdown` (guidance text).
   - `textarea`/`input`/`dropdown` → the answer, in the language of the issue, under `### <label>`. Keep logs and error messages verbatim, apart from the personal details removed in step 4 below; do not translate them. An empty optional field is `_No response_`.
   - `checkboxes` (validations) → `- [x] <option>`. Mark `x` only for what was actually checked, and ask the user about required items you could not check.
   - For fields with `render:`, wrap them in a code block of that language.
3. Do not leave `required: true` fields empty; ask the user and fill them in.
4. Remove any student ID, name or session cookie from logs and screenshots.

## Step 4: Create

```
gh issue create --repo hs-shell/dotboogi --title "<description>" --label "<label>" --body-file <rendered body file>
```

## Step 5: Result

Give the issue number and URL, and point to `/implement <number>` to start work right away, or `/analyze-issue <number>` to analyze an issue someone else filed.
