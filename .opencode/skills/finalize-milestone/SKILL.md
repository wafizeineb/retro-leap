---
name: Finalize Milestone
description: Finalize a completed milestone after development is done, update its milestone file, merge the feature branch through dev, and reflect final state in the remote repository.
---

# Finalize Milestone

Use this skill when development for a milestone is complete and the user wants to finalize it.

## Rules

- Finalize only after development/work for the milestone is done.
- Update the milestone's single markdown file in `milestones/`.
- The milestone's dedicated feature branch should be merged into `dev` (and `dev` reflected remotely). Only merge to `main` if the user explicitly requests a release.
- Do not delete user work or force-push without explicit confirmation.

## Inputs

Collect if missing:
- Milestone slug/file
- Summary of what was completed
- Whether to merge to `main` as well (default: no, keep on `dev`)

## Workflow

1. **Verify state**
   - `git status` must be clean, or only intended changes staged/unstaged for this milestone.
   - Identify current milestone branch: `feature/<milestone-slug>`.
   - Run relevant checks/tests for the project.

2. **Update milestone file**
   - Edit `milestones/<milestone-slug>.md`:
     - Set `Status` to `Completed`
     - Check off completed scope/acceptance criteria
     - Fill `Completion` section with date, merge/PR info, summary
   - Commit any final milestone/code changes on the feature branch.

3. **Push feature branch**
   - `git push origin feature/<milestone-slug>`

4. **Merge into dev**
   - `git checkout dev`
   - `git pull --ff-only origin dev`
   - `git merge --no-ff feature/<milestone-slug> -m "feat: finalize <milestone-slug>"`
   - `git push origin dev`

5. **Optional release merge**
   - Only if explicitly requested:
     - `git checkout main`
     - `git pull --ff-only origin main`
     - `git merge --no-ff dev -m "release: include <milestone-slug>"`
     - `git push origin main`

6. **Cleanup (optional, confirm first)**
   - Delete local/remote feature branch only after merge is confirmed and user agrees.

7. **Report**
   - Milestone file status, commits/merge, branches updated remotely, and any remaining manual steps (PR, release tag).
