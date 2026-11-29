---
name: deploy-status
description: >-
  Show the last 5 Vercel production deployments and their status, and inspect
  build logs if the newest deployment failed. Use when checking production
  deploy status or invoking /deploy-status.
---

# Deploy Status

Check recent Vercel production deployments and diagnose a failed latest build.

## Steps

1. **Verify Vercel CLI is installed and linked**
   ```bash
   command -v vercel >/dev/null 2>&1 && vercel whoami && [ -f .vercel/project.json ]
   ```
   If `vercel` is not installed, logged out, or unlinked, skip the remaining steps and tell the user that the Vercel CLI must be installed, authenticated (`vercel whoami`), and linked (`vercel link`) to inspect deployments.

2. **List the last 5 production deployments**
   Run:
   ```bash
   vercel ls --prod
   ```
   Show the user the **last 5 production deployments** with their status, URL, and age.

3. **Inspect build logs if the newest deployment failed**
   If the newest production deployment is in an error/failed state, run:
   ```bash
   vercel inspect --logs <newest-deployment-url>
   ```
   Show the relevant build log output and explain the error.
