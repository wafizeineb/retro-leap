---
name: Milestone Status
description: Report the status of every Retro Leap milestone and its local/remote feature branch without modifying files.
---

# Milestone Status

Use this skill when the user asks where the project stands or which milestone/branch is active.

## Workflow

1. List all milestone files:

```powershell
Get-ChildItem milestones/*.md | Select-Object -ExpandProperty Name
```

2. Read each file and extract:
   - Milestone title/ID
   - Status
   - Branch
   - Completion summary if present

3. Check local and remote branches:

```powershell
git branch -vv
git ls-remote --heads origin
```

4. Report a compact table:

| Milestone | Status | Branch | Local | Remote |
| --- | --- | --- | --- | --- |

5. Mention the current checked-out branch and whether the working tree is clean:

```powershell
git status --short --branch
```

## Rules

- Do not modify milestone files from this skill.
- If a milestone is completed but not merged into `dev`, call that out explicitly.
- If a branch is missing remotely, recommend pushing it or finalizing the milestone.
