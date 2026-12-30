import { copyFileSync } from 'node:fs'

copyFileSync('_build/wasm/release/build/wasm/wasm.wasm', 'packages/wasm/layia.wasm')
// The README of the repository is also the one of the main package.
for (const file of ['README.md', 'README.ja.md']) copyFileSync(file, `packages/layia/${file}`)
for (const folder of ['packages/layia', 'packages/wasm']) {
  for (const file of ['LICENSE-APACHE', 'LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt']) {
    copyFileSync(file, `${folder}/${file}`)
  }
}
