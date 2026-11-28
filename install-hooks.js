// install-hooks.js
//
// Points git at the repo's hooks/ folder so hooks/pre-commit (runs `npm test`) is active.
// Runs automatically on `npm install` via the "prepare" script in package.json.
//
// Safe everywhere: if this isn't a git checkout or git isn't installed (e.g. some CI or
// deploy environments), it prints a note and exits 0, so installs and deploys never fail.

const { execSync } = require('child_process');

try {
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });
    execSync('git config core.hooksPath hooks', { stdio: 'ignore' });
    console.log('✓ Git hooks enabled (core.hooksPath = hooks)');
} catch {
    console.log('ℹ️  Skipping git hook setup (not a git checkout, or git not available)');
}
