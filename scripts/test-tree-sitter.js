import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const cli = resolve('node_modules/tree-sitter-cli/cli.js')
const folder = 'packages/tree-sitter'
const generated = ['src/grammar.json', 'src/node-types.json', 'src/parser.c']

const run = (...parameters) => {
  const { status, error } = spawnSync(process.execPath, [cli, ...parameters], {
    cwd: folder,
    stdio: 'inherit',
  })
  if (error) throw error
  if (status !== 0) throw new Error(`tree-sitter ${parameters[0]} failed`)
}

const readGenerated = () => generated.map((path) => readFileSync(`${folder}/${path}`, 'utf8'))

const before = readGenerated()
run('generate')
if (readGenerated().some((text, index) => text !== before[index])) {
  throw new Error('the parser was not up to date with grammar.js; commit the new files')
}
run('test')

// Every file that the other parser accepts has to be free of errors here too.
const valid = ['tests', 'docs/examples'].flatMap((root) =>
  readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.layia') && !/(?:^|\/)error-/.test(path))
    .map((path) => resolve(root, path)),
)
const temporary = mkdtempSync(join(tmpdir(), 'layia-'))
try {
  const list = join(temporary, 'files.txt')
  writeFileSync(list, `${valid.join('\n')}\n`)
  run('parse', '--quiet', '--paths', list)
} finally {
  rmSync(temporary, { recursive: true })
}
console.log(`The grammar reads all ${valid.length} files.`)
