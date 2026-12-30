#!/usr/bin/env bash
set -euo pipefail

if [[ $RETRY == true ]]; then
  expected=${TAG#v}
  tagged=$(git rev-parse --verify "refs/tags/$TAG^{commit}")
  if [[ $tagged != "$(git rev-parse HEAD)" ]]; then
    git switch --detach "$tagged"
    echo 'changed_ref=true' >> "$GITHUB_OUTPUT"
  fi
  if [[ $(node -p 'require("./packages/layia/package.json").version') != "$expected" ]]; then
    echo "packages/layia/package.json at $TAG does not match the tag." >&2
    exit 1
  fi
else
  node scripts/release/set-version.js "${TAG#v}"
fi
