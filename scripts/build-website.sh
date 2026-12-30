#!/usr/bin/env bash
# Builds the website on Workers Builds, which has Node.js and pnpm but not MoonBit.
set -euo pipefail

RUNNER_TEMP=$(mktemp -d)
GITHUB_PATH=$RUNNER_TEMP/path
export RUNNER_TEMP GITHUB_PATH
bash scripts/install-moonbit.sh
PATH=$(cat "$GITHUB_PATH"):$PATH

npm run build:moonbit
pnpm --filter '@layia/website...' run build
