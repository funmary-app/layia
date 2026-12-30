import { copyFileSync, cpSync, readFileSync, writeFileSync } from 'node:fs'

// tsdown has already written the code of the extension to this folder.
const source = 'packages/vscode'
const folder = `${source}/build`
const repositoryUrl = 'https://github.com/funmary-app/layia'

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

// The version and the links come from the main package, so that they are the same as those of the npm packages.
const { version, bugs, repository, license, author } = readJson('packages/layia/package.json')
const manifest = {
  ...readJson(`${source}/package.json`),
  version,
  homepage: `${repositoryUrl}/tree/main/${source}#readme`,
  bugs,
  repository: { ...repository, directory: source },
  license,
  author,
}
writeFileSync(`${folder}/package.json`, `${JSON.stringify(manifest, null, 2)}\n`)

for (const path of ['syntaxes', 'snippets', 'language-configuration.json']) {
  cpSync(`${source}/${path}`, `${folder}/${path}`, { recursive: true })
}
// vsce would look for the other README at the root of the repository.
const readme = readFileSync(`${source}/README.md`, 'utf8')
const translation = `${repositoryUrl}/blob/main/${source}/README.ja.md`
writeFileSync(`${folder}/README.md`, readme.replace('(README.ja.md)', `(${translation})`))
copyFileSync(`${source}/webview/preview.css`, `${folder}/dist/preview.css`)
copyFileSync('docs/assets/icon/png/icon-rounded.png', `${folder}/icon.png`)
copyFileSync('docs/assets/icon/svg/icon-transparent.svg', `${folder}/file-icon.svg`)
// The registries show a file with this name as the license of the extension.
writeFileSync(
  `${folder}/LICENSE.md`,
  'The extension is under the BSD 3-Clause License (LICENSE-BSD-3-CLAUSE) or the Apache License, Version 2.0 (LICENSE-APACHE), at your option. The icons are under the terms of LICENSE-ASSETS. THIRD-PARTY-LICENSES.txt has the license of the MoonBit standard library, which the code contains.\n',
)
for (const file of [
  'LICENSE-APACHE',
  'LICENSE-ASSETS',
  'LICENSE-BSD-3-CLAUSE',
  'THIRD-PARTY-LICENSES.txt',
]) {
  copyFileSync(file, `${folder}/${file}`)
}
