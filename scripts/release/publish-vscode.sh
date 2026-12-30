#!/usr/bin/env bash
set -euo pipefail

# Neither registry takes a version such as 1.0.0-rc.0.
if [[ $PRERELEASE == true ]]; then
  echo 'The extension of a prerelease is only attached to the GitHub Release.'
  exit 0
fi

vsix=layia-${TAG#v}.vsix
# Without a token, both registries are asked to trust this workflow instead.
vsce=(npx --yes @vscode/vsce@4.1.1 publish --packagePath "$vsix" --skip-duplicate)
if [[ -z ${VSCE_PAT:-} ]]; then
  unset VSCE_PAT
  vsce+=(--oidc)
fi
ovsx=(npx --yes ovsx@1.5.0 publish "$vsix" --skip-duplicate)
if [[ -z ${OVSX_PAT:-} ]]; then
  unset OVSX_PAT
  ovsx+=(--trusted-publishing)
fi

# A problem with one registry must not keep the version from the other.
status=0
env -u OVSX_PAT "${vsce[@]}" || status=1
env -u VSCE_PAT "${ovsx[@]}" || status=1
exit "$status"
