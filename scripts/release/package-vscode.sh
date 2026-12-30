#!/usr/bin/env bash
set -euo pipefail

# vsce depends on hundreds of packages, so it is not part of the development dependencies.
cd packages/vscode/build
version=$(node -p 'require("./package.json").version')
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --out "../../../layia-$version.vsix"
