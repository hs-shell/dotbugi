---
name: refactor
description: Use when the user asks to "refactor this" / "리팩토링해줘", "refactor", "make it follow the rules" / "규칙 맞춰줘", "apply the conventions" / "컨벤션 적용", etc., or when code must be tidied before creating a PR
---

A skill that loads the project rules applying to the changed files, then finds and fixes convention violations.

## Step 1: Collect changed files

```
git diff --name-only
git diff --staged --name-only
```

Merge the two results and remove duplicates. If there are no changed files, say so and stop.

## Step 2: Decide which rules apply

| File path pattern                            | rules file                    |
| -------------------------------------------- | ----------------------------- |
| `src/**/*.ts`, `src/**/*.tsx`, `*.config.ts` | `.claude/rules/typescript.md` |

- **Always** include `.claude/rules/common.md`.
- Read all matching rules files.

## Step 3: Analyze the changes

```
git diff
git diff --staged
```

Compare the changed code with the rules and list the violations.

## Step 4: Refactor

Fix the violations found. The scope is **limited to changed code** — do not touch existing code that did not change.

Examples of what to fix:

- Comment language (Korean)
- Import order
- Magic numbers/strings
- TODO/FIXME format (`// TODO(issue number): content`)
- File responsibility violations
- Prettier format (single quote / semi / 120 / 2-space / es5 trailing comma)

## Step 5: Report the result

- Rules files applied
- One line per fix
- If there are no violations, "no violations"
