import { readdirSync, readFileSync } from 'node:fs'

/** Returns every package in this repository that is published to npm. */
export const npmPackages = () =>
  readdirSync('packages')
    // The extension is published elsewhere, and gets its version in the build.
    .filter((name) => name !== 'vscode')
    .map((name) => {
      const folder = `packages/${name}`
      return { folder, manifest: JSON.parse(readFileSync(`${folder}/package.json`, 'utf8')) }
    })
