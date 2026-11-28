#!/bin/bash
# Enables the repo's git hooks (hooks/pre-commit runs `npm test` before each commit).
# This already happens automatically on `npm install`; run this only if you skipped that.
node "$(dirname "$0")/install-hooks.js"
