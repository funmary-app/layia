import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const licenses = ['LICENSE-APACHE', 'LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt']
const packages = {
  'packages/layia': [
    'README.md',
    'dist/cli.mjs',
    'dist/index.cjs',
    'dist/index.d.cts',
    'dist/index.d.mts',
    'dist/index.mjs',
    ...licenses,
  ],
  'packages/wasm': ['README.md', 'layia.wasm', ...licenses],
}

for (const [folder, required] of Object.entries(packages)) {
  // npm returns a list or an object, depending on its version.
  const output = JSON.parse(
    execSync(`npm pack ./${folder} --dry-run --json --ignore-scripts`, { encoding: 'utf8' }),
  )
  for (const { name, files } of Object.values(output)) {
    const paths = files.map(({ path }) => path)
    const missing = required.filter((path) => !paths.includes(path))
    if (missing.length > 0) throw new Error(`${name} does not contain ${missing.join(', ')}`)
  }
}

const extension = JSON.parse(readFileSync('packages/vscode/build/package.json', 'utf8'))
const { icon, main, contributes } = extension
const extensionFiles = [
  ...licenses,
  'LICENSE.md',
  'README.md',
  'dist/preview.css',
  'dist/preview.iife.js',
  icon,
  main,
  ...contributes.languages.flatMap(({ configuration, icon }) => [
    configuration,
    ...Object.values(icon),
  ]),
  ...contributes.grammars.map(({ path }) => path),
  ...contributes.snippets.map(({ path }) => path),
]
for (const path of extensionFiles) {
  if (!existsSync(`packages/vscode/build/${path}`))
    throw new Error(`the extension does not contain ${path}`)
}

const { version } = JSON.parse(readFileSync('packages/layia/package.json', 'utf8'))
const printed = execSync('node packages/layia/dist/cli.mjs --version', { encoding: 'utf8' }).trim()
if (extension.version !== version) throw new Error('the extension has another version')
if (printed !== version) throw new Error(`layia --version prints ${printed}, not ${version}`)
