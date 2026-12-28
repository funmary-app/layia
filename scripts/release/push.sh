#!/usr/bin/env bash
set -euo pipefail

# main is protected, and only this GitHub App can push to it without a pull request.
bot="$APP_SLUG[bot]"
git config user.name "$bot"
git config user.email "$(gh api "/users/$bot" --jq .id)+$bot@users.noreply.github.com"
gh auth setup-git
git add -- package.json
if git ls-files --error-unmatch package-lock.json >/dev/null 2>&1; then
  git add -- package-lock.json
fi
if ! git diff --cached --quiet; then
  git commit -m "release: $TAG"
fi
git tag "$TAG"
git push --atomic origin HEAD:refs/heads/main "refs/tags/$TAG"
