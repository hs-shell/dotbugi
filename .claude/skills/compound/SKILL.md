---
description: Use when the user asks to "add a lesson" / "교훈 추가", "remember this" / "이거 기억해", "compound", "add a rule" / "규칙 추가", etc., or when an AI mistake is found and a rule must be added to prevent it from recurring
---

A skill that records AI mistakes or lessons as permanent rules in `.claude/rules/`.

## Input

The user provides one of:

- A concrete mistake (e.g. "the fetch module skipped the key generator and dedupe broke")
- A lesson/rule (e.g. "parse the LMS by keywords instead of selectors")
- Called without arguments → ask for the content

## Procedure

1. **Classify**: decide which rules file it belongs to

   - `common.md` — language-agnostic common rules
   - `typescript.md` — TypeScript/React related
   - If there is no matching file, create one (including the paths scope)

2. **Write the rule**: concise, one line, in English

   - Format: `- **Forbidden/Required/Recommended**: specific rule — reason`
   - Example: `- **Required**: deduplication goes through the makeVodKey/makeAssignKey/makeQuizKey key generators — we once missed duplicates because of a key mismatch`

3. **Add it to the rules file**: if there is no `## Lessons` section, create it at the end of the file

4. **Confirm**: show the added rule to the user and confirm
