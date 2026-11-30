---
name: Create Milestone
description: Create a new development milestone with a local markdown file and a dedicated feature branch created only from dev, then reflect it in the remote repository.
---

# Create Milestone

Use this skill when the user wants to start a new milestone/feature.

## Automated alternative

For GitHub-automated milestone creation, open an issue labeled `milestone` with a `Slug: <slug>` line in the body. The `milestone-automation` workflow will create the branch, milestone file, GitHub Milestone, and PR. Use this skill only when creating a milestone manually on the local machine.

## Rules

- **One file per milestone** in `milestones/`.
- **One dedicated feature branch per milestone**.
- Feature branch **must be created from `dev` only**.
- The milestone file and branch must be reflected in the remote repository.

## Inputs

Collect from the user if missing:
- Milestone ID/slug (kebab-case, e.g. `01-player-double-jump`)
- Title
- Goal/description
- Acceptance criteria

## Workflow

1. **Check repo state**
   - Ensure working tree is clean enough; do not discard unrelated user changes.
   - Confirm `dev` exists locally. If not, create/sync it as appropriate.
   - `git fetch origin --prune` if remote exists.

2. **Create branch from dev only**
   - `git checkout dev`
   - `git pull --ff-only origin dev` (if remote dev exists)
   - `git checkout -b feature/<milestone-slug>`

3. **Create milestone file**
   - Path: `milestones/<milestone-slug>.md`
   - Use this structure:

```md
# Milestone: <Title>

- **ID:** <milestone-slug>
- **Branch:** feature/<milestone-slug>
- **Status:** In Progress
- **Created:** <YYYY-MM-DD>

## Goal

<goal>

## Scope

- [ ] <task>

## Acceptance Criteria

- [ ] <criterion>

## Notes

- 

## Completion

- **Completed:** 
- **PR/Merge:** 
- **Summary:** 
```

4. **Commit and push**
   - `git add milestones/<milestone-slug>.md`
   - `git commit -m "chore(milestone): create <milestone-slug>"`
   - `git push -u origin feature/<milestone-slug>`

5. **Report**
   - Show milestone file path, branch name, and remote branch status.
   - Remind user to develop on the feature branch and use `finalize-milestone` when done.
