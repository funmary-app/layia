import { execSync } from 'node:child_process'

const required = [
  'LICENSE-APACHE',
  'LICENSE-BSD-3-CLAUSE',
  'README.md',
  'dist/THIRD-PARTY-LICENSES.txt',
  'dist/index.cjs',
  'dist/index.d.cts',
  'dist/index.d.mts',
  'dist/index.mjs',
  'dist/layia.wasm',
]

// npm returns a list or an object, depending on its version.
const output = JSON.parse(
  execSync('npm pack --dry-run --json --ignore-scripts', { encoding: 'utf8' }),
)
const files = Object.values(output).flatMap((entry) => entry.files.map(({ path }) => path))
const missing = required.filter((path) => !files.includes(path))
if (missing.length > 0) throw new Error(`The package does not contain ${missing.join(', ')}`)
