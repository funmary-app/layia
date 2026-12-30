import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

// Every npm package has the version of the main one. The build gives it to the extension.
const version = process.argv[2]
for (const folder of readdirSync('packages')) {
  if (folder === 'vscode') continue
  const path = `packages/${folder}/package.json`
  const manifest = JSON.parse(readFileSync(path, 'utf8'))
  writeFileSync(path, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`)
}
