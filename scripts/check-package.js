import { execSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { npmPackages } from './npm-packages.js'
import { absoluteLinks, brokenLinks } from './readme-links.js'

const licenses = ['LICENSE-APACHE', 'LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt']

/** Returns every path in a value from `package.json`, such as `exports`. */
const pathsIn = (value) =>
  typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(pathsIn)

const read = (path) => {
  if (!existsSync(path)) return undefined
  return statSync(path).isDirectory() ? '' : readFileSync(path, 'utf8')
}

/** Checks a README with the links that it has on the website of a registry. */
const checkLinks = (path, folder) => {
  const text = absoluteLinks(readFileSync(path, 'utf8'), { folder, ref: 'main' })
  const broken = brokenLinks(text, { ref: 'main', read })
  if (broken.length > 0) throw new Error(`${path} has links to nowhere: ${broken.join(', ')}`)
}

const packages = npmPackages()
const { version } = packages.find(({ manifest }) => manifest.name === 'layia').manifest

for (const { folder, readmeFolder, manifest } of packages) {
  for (const file of ['README.md', 'README.ja.md']) checkLinks(`${folder}/${file}`, readmeFolder)

  // npm returns a list or an object, depending on its version.
  const output = JSON.parse(
    execSync(`npm pack ./${folder} --dry-run --json --ignore-scripts`, { encoding: 'utf8' }),
  )
  const [{ name, files }] = Object.values(output)
  const paths = files.map(({ path }) => path)
  const { exports, main, types, bin } = manifest
  const required = [
    'README.md',
    ...manifest.files.filter((file) => licenses.includes(file)),
    ...pathsIn([exports, main ?? [], types ?? [], bin]).map((path) => path.replace(/^\.\//, '')),
  ]
  const missing = required.filter((path) => !paths.includes(path))
  if (missing.length > 0) throw new Error(`${name} does not contain ${missing.join(', ')}`)
  if (manifest.version !== version) throw new Error(`${name} has another version`)
  // With a range, a tool could find other mistakes than the command line next to it.
  const parser = manifest.peerDependencies?.layia ?? manifest.dependencies?.layia
  if (parser !== undefined && parser !== 'workspace:*') {
    throw new Error(`${name} does not need exactly the same version of layia`)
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

checkLinks('packages/vscode/build/README.md', 'packages/vscode')

const printed = execSync('node packages/layia/dist/cli.mjs --version', { encoding: 'utf8' }).trim()
if (extension.version !== version) throw new Error('the extension has another version')
if (printed !== version) throw new Error(`layia --version prints ${printed}, not ${version}`)
