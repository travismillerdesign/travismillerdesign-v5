---
name: deploy
description: >-
  Confirm PR checks pass, mark a draft PR ready, merge it to main with gh,
  verify production deployment, and switch back to updated main. Only run when
  explicitly instructed by the user or /deploy.
---

# Deploy

Merge an approved PR to `main` and verify production deployment. **Only run this when the user explicitly says to deploy/merge.**

## Steps

1. **Identify the PR and confirm approval**
   Run `gh pr view` to inspect the current branch's PR (or ask the user which PR to deploy if on `main` or ambiguous). Confirm the user explicitly asked to merge/deploy this PR before proceeding.

2. **Confirm PR checks pass**
   Run:
   ```bash
   gh pr checks
   ```
   If any required check is failing or pending, stop and report the check status without marking ready or merging.

3. **Mark ready and merge**
   Convert the PR from draft (if still a draft) and merge it while deleting the remote branch:
   ```bash
   gh pr ready
   gh pr merge --merge --delete-branch
   ```

4. **Confirm production deployment**
   Check whether the Vercel CLI is installed, authenticated, and linked:
   ```bash
   command -v vercel >/dev/null 2>&1 && vercel whoami && [ -f .vercel/project.json ]
   ```
   - **If installed and linked:** run `vercel ls --prod` (re-check every 30s with `schedule` if the newest production deployment is still building) and report the newest deployment's status and URL.
   - **If not installed or not linked:** skip the Vercel CLI step and tell the user to check https://travismillerdesign.com in a couple of minutes.

5. **Return to updated `main`**
   ```bash
   git checkout main
   git pull
   ```
