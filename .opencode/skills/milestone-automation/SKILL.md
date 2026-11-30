---
name: Milestone Automation
description: Use the GitHub Actions milestone workflow to create a milestone file, feature branch from dev, GitHub Milestone, and pull request from a labeled GitHub issue.
---

# Milestone Automation

Use this skill when the user wants GitHub to create the next milestone setup automatically instead of doing it manually.

## Where it lives

- Workflow: `.github/workflows/milestone-from-issue.yml`
- Trigger: a GitHub issue labeled `milestone` is opened or labeled
- Manual re-run: Actions → **Milestone From Issue** → **Run workflow** → supply `issue_number`

## Issue format

The issue body **must** contain a line:

```text
Slug: 06-comedy-pass
```

Supported optional fields:

```text
Goal: One-sentence description.

Scope:
- First task
- Second task

Acceptance Criteria:
- First check
- Second check
```

The issue title becomes the milestone title. The issue must have the `milestone` label.

## What the workflow creates

1. `feature/<slug>` from `dev`
2. `milestones/<slug>.md` with status `In Progress`
3. A native GitHub Milestone named `<slug>`
4. The triggering issue is assigned to that GitHub Milestone
5. A regular PR `feature/<slug>` → `dev`
6. A comment on the issue with all links

## Safety rules

- Bot-created issues are ignored.
- Only owners, members, and collaborators can trigger via issue events.
- Duplicate `milestones/<slug>.md` or `feature/<slug>` causes a skip comment.
- The workflow never merges and never touches `main`.

## Verification

After the workflow completes:

```powershell
git fetch origin --prune
git ls-remote --heads origin feature/<slug>
gh pr list --head feature/<slug> --base dev
gh issue view <issue-number> --json milestone,labels
```

## Finalizing

Develop on the generated feature branch, then use `finalize-milestone` to update the markdown file and merge into `dev`.
