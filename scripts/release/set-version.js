import { writeFileSync } from 'node:fs'
import { npmPackages } from '../npm-packages.js'

const version = process.argv[2]
for (const { folder, manifest } of npmPackages()) {
  writeFileSync(`${folder}/package.json`, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`)
}
