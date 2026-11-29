---
name: ship
description: >-
  Run tests, lint, and production build, create a branch off main if needed,
  commit, push, open a draft PR with gh, and wait for the Vercel preview link
  without merging. Use when the user asks to ship changes or invokes /ship.
---

# Ship

Verify the build, open a draft pull request against `main`, and return the Vercel preview link. **Never merge in this workflow.**

## Steps

1. **Check working tree**
   Run `git status` to inspect pending changes. Never stage or commit `_site/` (it is gitignored).

2. **Run verification checks (stop on any failure)**
   Run these commands in order and confirm each exits `0`:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
   If **any** command fails, stop immediately, report the failure, and do not branch, commit, push, or open a PR.

3. **Ensure a branch off `main`**
   Check the current branch with `git branch --show-current`.
   - If on `main`, create and switch to a short, descriptive branch off `main`:
     ```bash
     git checkout -b <short-descriptive-branch>
     ```
   - If already on another branch, stay on it.

4. **Commit changes**
   Stage the intended files and commit with a short, present-tense message (e.g. `Add motion case study assets`).
   - Do **not** pass `--no-verify` to `git commit` (the pre-commit hook runs `npm test`).

5. **Push and open a draft PR**
   Push the branch to `origin`:
   ```bash
   git push -u origin <branch>
   ```
   Check if a PR already exists for this branch with `gh pr view`. If not, open a draft PR against `main` with a summary of the changes:
   ```bash
   gh pr create --draft --base main --title "<Short present-tense title>" --body "<Summary of changes>"
   ```

6. **Wait for the Vercel preview link**
   Check `gh pr view --comments` for the `vercel[bot]` comment.
   - If it is not there yet, use the `schedule` tool to re-check every **30 seconds** for up to **5 minutes** (10 checks max), rather than sleeping in a shell command.
   - Once `vercel[bot]` comments, extract the **Preview** URL and share both the PR URL and the Preview link.
   - If 5 minutes pass without a `vercel[bot]` comment, report the PR link and note that the preview comment hasn't appeared yet.
   - **Never merge the PR in this workflow.**
