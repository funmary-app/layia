#!/usr/bin/env bash
set -euo pipefail

# The parser comes first, because the others depend on it.
folders=(packages/layia)
for folder in packages/*/; do
  folder=${folder%/}
  # The core is written in MoonBit and is part of the other packages.
  [[ -f $folder/package.json ]] || continue
  # The playground is a website.
  [[ $folder != packages/playground ]] || continue
  case "$folder" in packages/layia | packages/vscode) ;; *) folders+=("$folder") ;; esac
done

# npm shows a README without the files around it, so its links have to name the repository.
node scripts/release/absolute-links.js

# A retry publishes only the packages that an earlier run did not reach.
for folder in "${folders[@]}"; do
  path=$(FOLDER=$folder node -p 'const p = require(`./${process.env.FOLDER}/package.json`); encodeURIComponent(p.name) + "/" + p.version')
  status=$(curl --silent --show-error --output /dev/null --write-out '%{http_code}' --max-time 30 "https://registry.npmjs.org/$path")
  case "$status" in
    200) echo "$path is already published." ;;
    404)
      # pnpm replaces the workspace: versions, and only npm supports trusted publishing.
      tarball="$RUNNER_TEMP/${folder##*/}.tgz"
      pnpm --dir "$folder" pack --out "$tarball" --config.ignore-scripts=true
      npm publish "$tarball" --access public --provenance --ignore-scripts --tag "$DIST_TAG"
      ;;
    *) printf 'npm registry lookup of %s failed (HTTP %s).\n' "$path" "$status" >&2; exit 1 ;;
  esac
done
