#!/usr/bin/env bash
set -euo pipefail

if [[ $PRERELEASE == true ]]; then
  echo 'The extension has no prereleases.'
  exit 0
fi

# Without a token, both registries are asked to trust this workflow instead.
vsce=(npx --yes @vscode/vsce@4.1.1 publish --packagePath layia.vsix --skip-duplicate)
if [[ -z ${VSCE_PAT:-} ]]; then
  unset VSCE_PAT
  vsce+=(--oidc)
fi
ovsx=(npx --yes ovsx@1.5.0 publish layia.vsix --skip-duplicate)
if [[ -z ${OVSX_PAT:-} ]]; then
  unset OVSX_PAT
  ovsx+=(--trusted-publishing)
fi

# A problem with one registry must not keep the version from the other.
status=0
env -u OVSX_PAT "${vsce[@]}" || status=1
env -u VSCE_PAT "${ovsx[@]}" || status=1
exit "$status"
