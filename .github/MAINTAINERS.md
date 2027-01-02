# Maintainer Guide

English | [한국어](MAINTAINERS.ko.md)

This covers maintainer permissions, release approval, and operating procedures. For how to contribute, see [CONTRIBUTING.md](./CONTRIBUTING.md).

## Roles and permissions

| Role          | GitHub permission | What they can do                                                               |
| ------------- | ----------------- | ------------------------------------------------------------------------------ |
| Project owner | **Admin**         | Repository, branch protection and environment settings, store release approval |
| Maintainer    | **Maintain**      | Review and merge PRs, manage issues, merge release PRs                         |
| Contributor   | None (Fork)       | Submit PRs                                                                     |

- **Admin is not granted to anyone but the owner.** Admin can directly change branch protection and environment approval rules, so no control can stop it.
- Maintainers get **Maintain** at most. Maintain cannot change protection rules, environments, or Variables.
- Both the owner and maintainers must use GitHub two-factor authentication (passkeys if possible).

## Code ownership

Reviewer assignment rules are in [`.github/CODEOWNERS`](./CODEOWNERS). Paths that affect releases, permissions, or the supply chain stay under **project owner review** even as maintainers are added.

```mermaid
flowchart LR
  subgraph OWNER["Project owner review<br/>(Code Owners enforcement is turned on when a maintainer joins)"]
    direction TB
    W[".github/<br/>workflows · scripts · CODEOWNERS"]
    M["manifest.config.ts<br/>permissions · OAuth client_id · version"]
    P["package.json · package-lock.json<br/>dependencies (supply chain)"]
    R["release-please config<br/>version calculation"]
    H[".coderabbit.yaml · .husky/<br/>automated review · hooks"]
  end
  subgraph TEAM["@hs-shell/maintainers review<br/>(team auto-assignment · round robin)"]
    direction TB
    S["src/ · docs/ · public/ etc.<br/>everything else"]
  end
```

## Release structure and control points

```mermaid
flowchart TD
  PR["Feature PR"] --> G1{"Merge control<br/>1 approval + CI<br/>(with Code Owners enforced,<br/>sensitive paths need owner approval)"}
  G1 -->|squash merge| RP["release-please<br/>updates the Release PR automatically"]
  RP -->|Release PR merged| REL["GitHub Release + zip<br/>(automatic, sha256 recorded)"]
  REL --> DC["Discord notification<br/>awaiting approval + change comparison link"]
  DC --> G2{"Release control<br/>stable/beta environment approval<br/>(approver: owner)"}
  G2 -->|approved| WIF["GCP WIF<br/>issues short-lived token"]
  WIF --> CWS["verify zip hash →<br/>upload to store · submit for review"]
  CWS --> GR["passes Google review →<br/>users update automatically"]

  classDef gate fill:#fff3cd,stroke:#d4a017,color:#000
  classDef auto fill:#e7f1ff,stroke:#4a7fd0,color:#000
  class G1,G2 gate
  class RP,REL,DC,WIF,CWS auto
```

- The repository holds no long-lived secrets for store publishing. Tokens are issued only in approved `stable`/`beta` environment jobs (a GCP WIF condition).
- Release approval requests arrive on Discord. **Before approving, use the "View changes" link (labeled `변경 사항 보기`) in the notification to check the changes since the previous release** (stable only; for beta, check the Release page).

## Release / versioning rules

Releases are managed with **release-please** (integration and release are separate).

- Merging an ordinary PR into main does not release anything. release-please reads the Conventional Commits and automatically creates and updates a **Release PR** (version bump + CHANGELOG).
- The update log in the docs is filled in on the Release PR from the `## Release note` section of each PR. To change a line, edit `docs/**/updates/changelog.md` on the Release PR just before merging; the next merge into main rebuilds that branch.
- To publish, **merge the Release PR** → tag + GitHub Release + (if enabled) publish to the Chrome Web Store after stable environment approval.
- **To open a release on a chosen day**, run `gh variable set CWS_STAGED_PUBLISH --body true` before approving the stable environment. After the review passes, publish it by hand in the store developer dashboard **within 30 days**; after that it goes back to a draft and needs a new review. Remove the variable afterwards with `gh variable delete CWS_STAGED_PUBLISH`, or later releases wait too. Beta is not affected.
- The version is derived automatically from commit types (`feat` → minor, `fix` → patch, `feat!`/`BREAKING CHANGE` → major). `build`/`ci`/`docs`/`chore` do not bump the version.
- **Beta**: running the `Release Beta` workflow manually publishes a `vX.Y.Z-beta.N` prerelease (the store manifest version is `X.Y.Z.N`). There is no separate beta branch.

## Checklist when a maintainer joins (owner)

Some settings are off while you run the project alone, because there is nobody to approve. Turn them on once there is a maintainer.

1. Add the new maintainer to the `hs-shell/maintainers` team (the team is already connected to the repository with **Maintain** permission), and require 2FA for the organization
2. Team settings → **Code review** → check that auto assignment is on (1 reviewer, **Round robin**, notifying the whole team off). Since `*` in CODEOWNERS points to the team, one member is assigned in turn when a PR opens.
3. Branch protection (`main`)
   - Turn on **Require review from Code Owners** → owner approval is mandatory for sensitive paths
   - Turn on **Require approval of the most recent reviewable push** → blocks commits slipped in after approval
   - Turn on **Do not allow bypassing the above settings** (applies to admins too) → you can now approve each other's PRs, so `--admin` merges are no longer needed
4. Environments (`stable`, `beta`)
   - Turn off **Allow administrators to bypass**
   - If you add more release approvers, be sure to turn on **Prevent self-reviews** (if turned on while you are alone, nobody can approve)

## Day-to-day operations

- **Merging**: squash merge only. PR titles must be Conventional Commits for release-please to compute the version.
- **Dependabot**: version updates arrive as weekly group PRs (npm minor/patch, actions), and npm majors as individual PRs (actions go in one PR, majors included). Security updates open immediately, one PR per ecosystem. Merge after confirming CI passes, and check the changelog for majors.
- **Review assignment**: when a PR opens, review is requested from the `@hs-shell/maintainers` team per CODEOWNERS, and team auto assignment picks one member in turn (round robin). Setting your status to "Busy" takes you out of assignment. Files on sensitive paths are requested from the owner (and from the team too if other files also changed).
- **CodeRabbit**: the free limit is 1 review per hour, so reviews queue up if several PRs are opened at once. Re-request with `@coderabbitai review` if needed.
- **Store publishing check**: run Actions → `CWS Auth Check` manually (read-only, requires environment approval).

## Emergency response (suspected compromise of the release path)

1. `gh variable set ENABLE_STORE_PUBLISH --body false` to stop automatic publishing immediately
2. Cancel any pending submission in the store developer dashboard, and remove the service account in the account settings
3. GCP: disable the service account or the WIF provider (`github/dotbugi`)
4. Revoke the suspect account's repository access, then investigate the cause
