---
description: Use when the user asks for a "quality review" / "품질 리뷰", a "security, stability, scalability, performance check" / "보안 안정 확장 성능 점검", to "harden the implementation" / "구현 보강", to "check for vulnerabilities and fix them" / "취약점 점검해서 반영", to "see if there is anything to fix" / "고칠 부분 없는지 봐줘", etc., or when the current implementation must be inspected for security, stability, scalability and performance and the findings applied
---

A skill that inspects the current implementation (branch diff) from four perspectives, **security, stability, scalability, performance**, verifies the valid findings and applies them to the code.

The inspection reuses existing skills — do not reimplement them.

## Step 1: Understand the scope of changes

```
git diff main...HEAD --stat
git diff main...HEAD
```

- If there are no changes, say so and stop. If there is a PR, you may use the PR diff.

## Step 2: Inspect (reuse existing skills)

| Perspective | Skill used            | Notes                                                     |
| ----------- | --------------------- | --------------------------------------------------------- |
| Security    | `/security-review`    | injection, permissions, secret exposure, input validation |
| Stability   | `/code-review high`   | correctness bugs, edge cases, error handling, regressions |
| Performance | `/code-review high`   | unnecessary recomputation, memory, inefficient paths      |
| Scalability | covered in this skill | coupling, hardcoded limits, interface boundaries          |

- Call `/code-review` without `--fix` to get findings only.
- When inspecting scalability directly, look at dotbugi pitfalls: dependence on selectors/keywords in LMS HTML parsing (breaks when the LMS is revamped), assumptions about the cache TTL and key generators (`makeVodKey`, etc.), the Shadow DOM isolation boundary, the message passing contract.

## Step 3: Verify validity

Verify the collected findings in the context of the code.

- **Valid** → to be applied.
- **False positive/out of scope/large trade-off** → hold it and record the reason.
- No guessing — confirm with actual code and behavior.

## Step 4: Apply (automatically after verification)

- Follow the `.claude/rules/` that apply to the changed code.
- After changes, run the same checks as CI (`common.md`: `npm run lint` / `npm run build` / `npm run test`).
- Do not apply held items.

## Step 5: Report

One line per perspective and item: **applied / held (reason)**. Ask explicitly about trade-offs that need the user's judgment.

## Notes

- The goal is to "harden the current implementation" — propose large out-of-scope refactoring as a separate issue (1 PR = 1 Issue).
- If the changes are large, commit them separately by perspective.
- Write commit messages and proposed issues in English.
