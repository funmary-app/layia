#!/usr/bin/env bash
set -euo pipefail

if gh release view "$TAG" >/dev/null 2>&1; then
  exit 0
fi

files=(dist-wasm/layia.wasm THIRD-PARTY-LICENSES.txt)
flags=(--verify-tag --generate-notes)
if [[ $PRERELEASE == true ]]; then
  flags+=(--prerelease)
else
  files+=(layia.vsix)
fi
# The module contains code of others, so their licenses have to come with it.
gh release create "$TAG" "${files[@]}" "${flags[@]}"
