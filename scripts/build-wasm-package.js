import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

// The package is made from the root package.json, so both packages always have the same version.
const { version, private: isPrivate, ...root } = JSON.parse(readFileSync('package.json', 'utf8'))
const manifest = {
  name: '@layia/wasm',
  version,
  private: isPrivate,
  description: `${root.description} (parser as a WebAssembly module)`,
  keywords: [...root.keywords, 'wasm', 'webassembly'],
  homepage: 'https://github.com/funmary-app/layia/tree/main/wasm#readme',
  bugs: root.bugs,
  repository: { ...root.repository, directory: 'wasm' },
  license: root.license,
  author: root.author,
  exports: { './layia.wasm': './layia.wasm' },
}

const folder = 'dist-wasm'
rmSync(folder, { recursive: true, force: true })
mkdirSync(folder)
writeFileSync(`${folder}/package.json`, `${JSON.stringify(manifest, null, 2)}\n`)
copyFileSync('_build/wasm/release/build/wasm/wasm.wasm', `${folder}/layia.wasm`)
copyFileSync('wasm/README.md', `${folder}/README.md`)
for (const file of ['LICENSE-APACHE', 'LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt']) {
  copyFileSync(file, `${folder}/${file}`)
}
