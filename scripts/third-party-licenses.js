import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'

// Reading the copy that the compiler uses keeps the texts and the version in step with the build.
const findStandardLibrary = () => {
  const bin = process.env.PATH.split(delimiter).find(
    (folder) => existsSync(join(folder, 'moon')) || existsSync(join(folder, 'moon.exe')),
  )
  if (!bin) throw new Error('moon is not in the PATH')
  return join(dirname(bin), 'lib', 'core')
}

const core = findStandardLibrary()
const read = (file) => readFileSync(join(core, file), 'utf8').replaceAll('\r\n', '\n').trim()
const version = read('moon.mod').match(/^version = "(.+)"$/m)?.[1]
if (!version) throw new Error(`${core} does not state its version`)

const line = '='.repeat(80)
const text = `The JavaScript and WebAssembly files of Layia contain compiled code of the MoonBit standard library, which has its own license:

moonbitlang/core ${version}
https://github.com/moonbitlang/core
Apache License, Version 2.0

${line}
LICENSE of moonbitlang/core
${line}

${read('LICENSE')}

${line}
NOTICE of moonbitlang/core
${line}

${read('NOTICE')}
`

const file = new URL('../THIRD-PARTY-LICENSES.txt', import.meta.url)
if (!process.argv.includes('--check')) {
  writeFileSync(file, text)
} else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) {
  throw new Error('THIRD-PARTY-LICENSES.txt is out of date. Run `pnpm run licenses:build`.')
}
