---
description: Use when the user asks to "rebase" / "리베이스", "catch up with main" / "main 따라잡기", "bring it up to the latest main" / "main 최신으로 올려", "resolve conflicts" / "충돌 해결", etc., or when a PR branch is behind main and has conflicts
---

Rebase the current branch onto the latest `origin/main` so that my commits are replayed on top of it, and resolve conflicts if any. (Repository: `hs-shell/dotboogi`)

## Step 0: Check

```
git status
git branch --show-current
```

- **Stop if on `main`.** Rebase only on a work branch.
- If there are uncommitted changes, decide with the user which files to include, stage them with `git add <file>` and leave a **WIP commit** (`git commit -m "wip"`). Then confirm with `git status` that the working tree is clean. Do not use `git stash` — the stash is shared by all worktrees, so you could pop another task's work.
- Remember the point to return to: `git rev-parse HEAD` (if something goes wrong, `git reset --hard <that SHA>`).
- If the branch was already pushed, also record the remote tip: `git fetch origin <branch> && git rev-parse origin/<branch>` (the expected lease value for step 4).

## Step 1: Rebase

```
git fetch origin main
git log --oneline origin/main..HEAD     # my commits to be replayed
git rebase origin/main
```

If it finishes without conflicts, go to step 3.

## Step 2: Resolve conflicts

Look at the conflicted files with `git status`, and for each file merge so that **the intent of both sides survives**. Do not pick one side wholesale.

1. Understand the situation
   - Changes on main: see why it changed on main with `git log --oneline ORIG_HEAD..origin/main -- <file>` and `git diff <merge-base> origin/main -- <file>` (commit messages, PR numbers).
   - Changes on my side: the commit being applied, `git show REBASE_HEAD -- <file>`.
2. By file type
   - **Code and docs**: remove the conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) and apply both changes. If a function name or signature changed on main, adapt my code to it.
   - **`package-lock.json`**: do not edit by hand. Resolve the `package.json` conflict first, then regenerate with `git checkout --theirs package-lock.json && npm install`. (During a rebase, `--ours` = main, `--theirs` = my commit)
   - **`CHANGELOG.md`, `.release-please-manifest.json`, the manifest version**: release-please manages them, so use **main's side (`--ours`)** as is.
   - **`manifest.config.ts` permissions**: merge both sides' permissions, but confirm that the permissions I added are still needed.
   - **i18n strings (`src/i18n/locales`)**: keep the keys from both sides and confirm that each language file has the same keys.
   - **Deletion vs modification**: if I modified a file that main deleted, find out why it was deleted and decide with the user whether there is somewhere to move my change.
3. If you cannot determine the intent, do not guess; show the user both sides and ask.
4. For each resolved file, `git add <file>`, then `git rebase --continue`. If the next commit conflicts again, repeat.
5. If it really cannot be done, return to the original state with `git rebase --abort` and tell the user.

## Step 3: Verify (same conditions as CI)

```
git diff --check origin/main...HEAD     # leftover conflict markers and whitespace errors
npx prettier --check . && npm run lint && npm run build && npm run test
node .github/scripts/check-release-manifest.mjs
```

Fix any failure. If a fix is hard to put into the commit that caused it, stack it as a new commit (`fix: ... after rebase`), with the message in English.

## Step 4: push

If you made a WIP commit in step 0, handle it **before pushing**. Find the WIP commit with `git log --oneline origin/main..HEAD`; if it is on top, ask the user whether to undo it with `git reset --soft HEAD~1` (if fix commits were stacked on it, identify it by SHA and decide with the user). Check the history again afterwards.

If the branch was already pushed, the history changed, so a force push is needed. **So as not to overwrite someone else's commits, always use a lease that names the remote tip recorded in step 0.** `--force-with-lease` with no argument takes the tracking ref, which a background fetch may have updated, as the expected value and can overwrite others' commits.

```
git push --force-with-lease=<branch>:<remote tip SHA from step 0> origin <branch>
```

If the remote tip differs from the recorded SHA, the push is rejected — do not force it; tell the user. Get the user's confirmation once before pushing.

## Step 5: Result

- Give the list of replayed commits (`git log --oneline origin/main..HEAD`) and one line per file on how each conflict was resolved.
