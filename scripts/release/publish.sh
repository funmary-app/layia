#!/usr/bin/env bash
set -euo pipefail

# A retry publishes only the packages that an earlier run did not reach.
for folder in ./packages/layia ./packages/wasm; do
  path=$(FOLDER=$folder node -p 'const p = require(`${process.env.FOLDER}/package.json`); encodeURIComponent(p.name) + "/" + p.version')
  status=$(curl --silent --show-error --output /dev/null --write-out '%{http_code}' --max-time 30 "https://registry.npmjs.org/$path")
  case "$status" in
    200) echo "$path is already published." ;;
    404) npm publish "$folder" --access public --provenance --ignore-scripts --tag "$DIST_TAG" ;;
    *) printf 'npm registry lookup of %s failed (HTTP %s).\n' "$path" "$status" >&2; exit 1 ;;
  esac
done
