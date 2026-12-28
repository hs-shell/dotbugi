# Claude Code team instructions (dotbugi)

> For the project overview, architecture and CI/CD details, see the **root `CLAUDE.md`**. This document covers only how the team works.

## MCP

- Use context7 for: checking library APIs, generating code, setup/configuration work.

## Working principles

- Split work into units as small as possible.
- Pair Programming: always ask, answer and discuss.
- **1 PR = 1 Issue**; the issue must be filed first (issue-first policy, enforced by `pr-checks`).
- Task management: GitHub Issues
  - `/create-issue` — create an issue with a full body per type (bug/feature/docs/task)
  - `/analyze-issue` — verify, reproduce and check duplicates of an issue someone else filed
  - `/issues` — list issues
  - `/repro-test` — write a failing test (vitest) that reproduces a bug before fixing it
  - `/write-test` — write tests that fit the feature or change (tests are required for `src/` changes)
  - `/implement` — pick an issue and start implementing

## Branches, commits and PRs

- Branch strategy: GitHub Flow (main + feature branch).
- Branch naming: `<type>/<short-description>` (e.g. `fix/vod-parse`; an issue number may be included: `fix/123-vod-parse`).
- Commit messages: **Conventional Commits** (the allowed types are defined in `.github/workflows/pr-title.yml`: `feat`/`fix`/`docs`/`refactor`/`perf`/`test`/`chore`/`ci`/`style`/`build`/`revert`).
- Language: issues, PR titles/bodies, commit messages, internal docs and new test descriptions are written in English by default. An issue may be written in Korean when the user explicitly asks for it. Code comments stay Korean, and Claude still answers the user in the user's language.
- Create a PR: `/create-pr`. Apply reviews: `/apply-pr-reviews`. Catch up with main and resolve conflicts: `/rebase`.
- **Only squash merge is allowed.** The squash commit title = PR title stays on main and **release-please reads it to compute the version**, so **PR titles must be Conventional Commits**.

## Releases

- Based on **release-please**. Merging an ordinary PR does not release; it only updates the Release PR. A release is published **only when the Release PR is merged**.
- Betas are run manually with the `Release Beta` workflow (`vX.Y.Z-beta.N`). For details, see CI/CD in the root `CLAUDE.md`.

## Code conventions

- Comment language: Korean.
- Separate file responsibilities: 1 file = 1 responsibility. Prefer splitting files over section separators.
- Add "why" comments to complex logic.
- Per-language rules: `.claude/rules/` (path-scoped — loaded automatically when working on matching files).

## Project document structure

```text
CLAUDE.md            # (root) project overview, architecture, build, CI/CD — core reference
.claude/
  CLAUDE.md          # how the team works (this document)
  rules/             # path-scoped conventions (common, typescript)
  skills/            # custom Claude Code skills
```

- Architecture and data flow: root `CLAUDE.md`
- Code conventions: `.claude/rules/`
- Tasks: `/issues` or GitHub Issues

## Behavioral guidelines

The behavioral guidelines for reducing LLM coding mistakes are defined **at the top of the root `CLAUDE.md`** (Think Before Coding / Simplicity First / Surgical Changes / Goal-Driven Execution). Follow them.
