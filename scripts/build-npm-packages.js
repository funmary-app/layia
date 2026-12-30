import { copyFileSync, existsSync } from 'node:fs'
import { npmPackages } from './npm-packages.js'

copyFileSync('_build/wasm/release/build/wasm/wasm.wasm', 'packages/wasm/layia.wasm')
// The README of the repository is also the one of the main package.
for (const file of ['README.md', 'README.ja.md']) copyFileSync(file, `packages/layia/${file}`)
// The licenses are at the root, and each package names those that it needs.
for (const { folder, manifest } of npmPackages()) {
  for (const file of manifest.files.filter((file) => existsSync(file))) {
    copyFileSync(file, `${folder}/${file}`)
  }
}
