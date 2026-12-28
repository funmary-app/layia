#!/usr/bin/env bash
set -euo pipefail

# Neither registry takes a version such as 1.0.0-rc.0.
if [[ $PRERELEASE == true ]]; then
  echo 'The extension has no prereleases.'
  exit 0
fi

# vsce depends on hundreds of packages, so it is not part of the development dependencies.
cd dist-vscode
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --out ../layia.vsix
