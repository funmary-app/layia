#!/usr/bin/env bash
set -euo pipefail

# The official installer is not used, because it does not verify what it downloads.
version='1.0.0-rc3+59b6157b9'
toolchain_sha256='578dae6dfa7abb5d2a3e7c5072457daeacfeb0ae025623a987a576d43cc10e74'
core_sha256='29b5deb23d0deee17dfac59f71a68e74df41d5c6fc3a94a8029a50404c88c5e8'

base="https://cli.moonbitlang.com"
path=${version/+/%2B}
root="$RUNNER_TEMP/moonbit"
mkdir -p "$root/lib"

download() {
  curl --fail --location --silent --show-error --retry 3 --output "$RUNNER_TEMP/$2" "$base/$1"
  echo "$3  $RUNNER_TEMP/$2" | sha256sum --check
}

download "binaries/$path/moonbit-linux-x86_64.tar.gz" moonbit.tar.gz "$toolchain_sha256"
download "cores/core-$path.tar.gz" core.tar.gz "$core_sha256"
tar xf "$RUNNER_TEMP/moonbit.tar.gz" --directory "$root"
rm -rf "$root/lib/core"
tar xf "$RUNNER_TEMP/core.tar.gz" --directory "$root/lib"
rm "$RUNNER_TEMP/moonbit.tar.gz" "$RUNNER_TEMP/core.tar.gz"
chmod +x "$root"/bin/*

for target in js wasm; do
  "$root/bin/moon" -C "$root/lib/core" bundle --target "$target" --quiet
done
echo "$root/bin" >> "$GITHUB_PATH"
