import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const licenses = ['LICENSE-APACHE', 'LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt']
const packages = {
  '.': [
    'README.md',
    'dist/cli.mjs',
    'dist/index.cjs',
    'dist/index.d.cts',
    'dist/index.d.mts',
    'dist/index.mjs',
    ...licenses,
  ],
  './dist-wasm': ['README.md', 'layia.wasm', ...licenses],
}

for (const [folder, required] of Object.entries(packages)) {
  // npm returns a list or an object, depending on its version.
  const output = JSON.parse(
    execSync(`npm pack ${folder} --dry-run --json --ignore-scripts`, { encoding: 'utf8' }),
  )
  for (const { name, files } of Object.values(output)) {
    const paths = files.map(({ path }) => path)
    const missing = required.filter((path) => !paths.includes(path))
    if (missing.length > 0) throw new Error(`${name} does not contain ${missing.join(', ')}`)
  }
}

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const printed = execSync('node dist/cli.mjs --version', { encoding: 'utf8' }).trim()
if (printed !== version) throw new Error(`layia --version prints ${printed}, not ${version}`)
