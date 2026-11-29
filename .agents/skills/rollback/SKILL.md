---
name: rollback
description: >-
  List recent Vercel production deployments, ask the user which deployment to
  restore, and run vercel rollback only after explicit confirmation. Use when
  rolling back production or invoking /rollback.
---

# Rollback

Restore a previous Vercel production deployment. **Never roll back without explicit user confirmation of the target deployment.**

## Steps

1. **Verify Vercel CLI is installed and linked**
   ```bash
   command -v vercel >/dev/null 2>&1 && vercel whoami && [ -f .vercel/project.json ]
   ```
   If `vercel` is not installed, logged out, or unlinked, skip the remaining steps and tell the user that the Vercel CLI must be installed, authenticated (`vercel whoami`), and linked (`vercel link`) to list and roll back production deployments.

2. **List recent production deployments**
   Run:
   ```bash
   vercel ls --prod
   ```
   Present the recent production deployments (URL, status, age) and ask the user **which exact deployment URL** they want to restore. Stop and wait for confirmation.

3. **Roll back only after confirmation**
   Once the user explicitly confirms the target deployment URL, run:
   ```bash
   vercel rollback <url>
   ```
   Report the result and explain that **the next merge to `main` will deploy again on top of this rollback**.
