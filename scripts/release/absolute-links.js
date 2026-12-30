import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { npmPackages } from '../npm-packages.js'
import { absoluteLinks } from '../readme-links.js'

// The README files are only changed for the packages, after the tag has the original ones.
for (const { folder, readmeFolder, manifest } of npmPackages()) {
  for (const file of ['README.md', 'README.ja.md']) {
    const path = `${folder}/${file}`
    if (!existsSync(path)) continue
    const options = { folder: readmeFolder, ref: `v${manifest.version}` }
    writeFileSync(path, absoluteLinks(readFileSync(path, 'utf8'), options))
  }
}
