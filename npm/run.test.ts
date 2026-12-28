import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { version } from '../package.json'
import { run, UsageError } from './run'

const start = process.cwd()
const folder = mkdtempSync(join(tmpdir(), 'layia-'))

beforeEach(() => {
  mkdirSync(join(folder, 'maps', 'floors'), { recursive: true })
  process.chdir(join(folder, 'maps'))
})

afterEach(() => {
  process.chdir(start)
  rmSync(folder, { recursive: true })
})

const runWith = (args: string[], input = '') => run(args, () => Buffer.from(input))

const overlap = 'format: 0\nfloor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}\n'
const overlapInFloor = 'format: 0\n[A] at 0,0 4x4\n[B] at 3,0 4x4\n'
const broken = 'format: 0\nfloor 1 {\n  [A] at 0\n}\n'
const untidy = 'format:0'
const tidy = 'format: 0\n'

describe('layia check', () => {
  it('prints nothing for a file without problems', () => {
    writeFileSync('main.layia', tidy)
    expect(runWith(['check', 'main.layia'])).toEqual({ output: '', errors: '', hasProblem: false })
  })

  it('prints warnings, which are only a problem with --deny-warnings', () => {
    writeFileSync('main.layia', overlap)
    const { output, hasProblem } = runWith(['check', 'main.layia'])
    expect(output).toMatch(/^main\.layia:4: warning: .+ \(rooms-overlap\)\n$/)
    expect(hasProblem).toBe(false)
    expect(runWith(['check', '--deny-warnings', 'main.layia'])).toEqual({
      output,
      errors: '',
      hasProblem: true,
    })
  })

  it('goes on with the next file after an error', () => {
    writeFileSync('a.layia', broken)
    writeFileSync('b.layia', overlap)
    const { output, hasProblem } = runWith(['check', 'a.layia', 'b.layia'])
    expect(output).toMatch(/^a\.layia:3: error: (?!line).+\nb\.layia:4: warning: .+\n$/)
    expect(hasProblem).toBe(true)
  })

  it('reads the files of floors from the folder of the building', () => {
    process.chdir(folder)
    writeFileSync('maps/main.layia', 'format: 0\nfloor 1..2 from "floors/{floor}.layia"\n')
    writeFileSync('maps/floors/1.layia', overlapInFloor)
    writeFileSync('maps/floors/2.layia', 'format: 0\n[A] at 0\n')
    const path = join('maps', 'floors', '2.layia')
    expect(runWith(['check', 'maps/main.layia']).output).toContain(`${path}:2: error: `)
    writeFileSync('maps/floors/2.layia', tidy)
    const floor = join('maps', 'floors', '1.layia')
    expect(runWith(['check', 'maps/main.layia']).output).toContain(`${floor}:3: warning: `)
  })

  it('names the file of a floor that is missing', () => {
    writeFileSync('main.layia', 'format: 0\nfloor 1 from "floors/1.layia"\n')
    const { output, hasProblem } = runWith(['check', 'main.layia'])
    expect(output).toContain(`${join('floors', '1.layia')}: error: ENOENT`)
    expect(hasProblem).toBe(true)
  })

  it('names a CSS file that is missing', () => {
    writeFileSync('main.layia', 'format: 0\nstyle from "map.css"\n')
    expect(runWith(['check', 'main.layia'])).toMatchObject({
      output: expect.stringContaining('map.css: error: ENOENT'),
      hasProblem: true,
    })
    writeFileSync('map.css', '')
    expect(runWith(['check', 'main.layia']).output).toBe('')
  })

  it('reads no floor outside of the current folder', () => {
    writeFileSync('main.layia', 'format: 0\nfloor 1 from "../1.layia"\n')
    writeFileSync('../1.layia', tidy)
    expect(runWith(['check', 'main.layia'])).toMatchObject({
      output: expect.stringContaining('main.layia: error: ../1.layia is outside'),
      hasProblem: true,
    })
    process.chdir(folder)
    expect(runWith(['check', 'maps/main.layia'])).toEqual({
      output: '',
      errors: '',
      hasProblem: false,
    })
  })

  it('takes the file of a floor on its own', () => {
    writeFileSync('1.layia', overlapInFloor)
    writeFileSync('2.layia', 'format: 0\n[A] at 0,0 4x4\n[B] at 0\n')
    const { output } = runWith(['check', '1.layia', '2.layia'])
    expect(output).toMatch(/^1\.layia:3: warning: .+\n2\.layia:3: error: .+\n$/)
  })

  it('reads the standard input', () => {
    expect(runWith(['check', '-'], broken).output).toMatch(/^-:3: error: /)
  })
})

describe('layia format', () => {
  it('writes only the files that change', () => {
    writeFileSync('a.layia', untidy)
    writeFileSync('b.layia', tidy)
    expect(runWith(['format', 'a.layia', 'b.layia'])).toEqual({
      output: 'a.layia: formatted\n',
      errors: '',
      hasProblem: false,
    })
    expect(readFileSync('a.layia', 'utf8')).toBe(tidy)
  })

  it('writes nothing with --check', () => {
    writeFileSync('a.layia', untidy)
    writeFileSync('b.layia', tidy)
    expect(runWith(['format', '--check', 'a.layia', 'b.layia'])).toEqual({
      output: 'a.layia: not formatted\n',
      errors: '',
      hasProblem: true,
    })
    expect(readFileSync('a.layia', 'utf8')).toBe(untidy)
  })

  it.each([
    ['is broken', Buffer.from('format: 0\nfloor 1 {'), 'a.layia:2: error: '],
    ['is not UTF-8', Buffer.from([0x66, 0x0a, 0xe3, 0x81, 0x0a, 0x90]), 'a.layia:2: error: '],
  ])('leaves a file alone if it %s', (_, content, message) => {
    writeFileSync('a.layia', content)
    const { output, errors, hasProblem } = runWith(['format', 'a.layia'])
    expect(output).toBe('')
    expect(errors).toContain(message)
    expect(hasProblem).toBe(true)
    expect(readFileSync('a.layia')).toEqual(content)
  })

  it('removes a byte order mark', () => {
    writeFileSync('a.layia', `\u{FEFF}${tidy}`)
    runWith(['format', 'a.layia'])
    expect(readFileSync('a.layia', 'utf8')).toBe(tidy)
  })

  it('formats the standard input to the standard output', () => {
    expect(runWith(['format', '-'], untidy)).toEqual({
      output: tidy,
      errors: '',
      hasProblem: false,
    })
    expect(runWith(['format', '-'], tidy)).toEqual({ output: tidy, errors: '', hasProblem: false })
  })
})

describe('layia draw', () => {
  it('writes a file for each floor, with the floors and the CSS from other files', () => {
    writeFileSync(
      'main.layia',
      'format: 0\nstyle from "map.css"\nfloor B1\nfloor 1 from "1.layia"\n',
    )
    writeFileSync('map.css', '.hall { fill: red }')
    writeFileSync('1.layia', 'format: 0\n[Lobby] at 0,0 9x9\n')
    expect(runWith(['draw', 'main.layia'])).toEqual({
      output: 'main-B1.svg: drawn\nmain-1.svg: drawn\n',
      errors: '',
      hasProblem: false,
    })
    const svg = readFileSync('main-1.svg', 'utf8')
    expect(svg).toContain('.hall { fill: red }')
    expect(svg).toContain('Lobby')
  })

  it('writes to the folder after --output, also if it does not exist', () => {
    writeFileSync('floors/main.layia', 'format: 0\nfloor 1\n')
    const { output } = runWith(['draw', '--output', 'out/svg', 'floors/main.layia'])
    expect(output).toBe(`${join('out', 'svg', 'main-1.svg')}: drawn\n`)
    expect(readdirSync('out/svg')).toEqual(['main-1.svg'])
  })

  it('writes nothing for a building with a mistake', () => {
    writeFileSync('main.layia', 'format: 0\nfloor 1\nfloor 2 from "2.layia"\n')
    writeFileSync('2.layia', 'format: 0\n[A] at 0\n')
    const { output, errors, hasProblem } = runWith(['draw', '--output', 'out', 'main.layia'])
    expect(output).toBe('')
    expect(errors).toMatch(/^2\.layia:2: error: /)
    expect(hasProblem).toBe(true)
    expect(existsSync('out')).toBe(false)
  })

  it.each([
    ['floors', ['main.layia']],
    ['buildings', ['main.layia', 'floors/MAIN.layia']],
  ])('does not write two %s to the same file', (_, files) => {
    writeFileSync('main.layia', 'format: 0\nfloor A { level: 1 }\n')
    if (files.length === 1) {
      writeFileSync('main.layia', 'format: 0\nfloor A { level: 1 }\nfloor a { level: 2 }\n')
    }
    writeFileSync('floors/MAIN.layia', 'format: 0\nfloor a { level: 2 }\n')
    const { errors, hasProblem } = runWith(['draw', '--output', 'out', ...files])
    expect(errors).toMatch(/: error: two drawings would be written to /)
    expect(hasProblem).toBe(true)
  })

  it.each([
    ['the folder is a file', ['--output', 'main.layia']],
    ['the name of a drawing is taken by a folder', []],
  ])('reports that it cannot write if %s', (_, options) => {
    writeFileSync('main.layia', 'format: 0\nfloor 1\n')
    mkdirSync('main-1.svg')
    const { output, errors, hasProblem } = runWith(['draw', ...options, 'main.layia'])
    expect(output).toBe('')
    expect(errors).toMatch(/^main\.layia: error: .+\n$/)
    expect(hasProblem).toBe(true)
  })

  it('draws the file of a floor on its own', () => {
    writeFileSync('ground.layia', 'format: 0\n[Lobby] at 0,0 9x9\n')
    expect(runWith(['draw', 'ground.layia']).output).toBe('ground.svg: drawn\n')
    expect(readFileSync('ground.svg', 'utf8')).toContain('Lobby')
  })

  it('reads the standard input', () => {
    expect(runWith(['draw', '-'], 'format: 0\nfloor 1').output).toBe('map-1.svg: drawn\n')
    expect(existsSync('map-1.svg')).toBe(true)
  })
})

describe('layia', () => {
  it('shows its version and its help', () => {
    expect(runWith(['--version']).output).toBe(`${version}\n`)
    const { output } = runWith(['--help'])
    expect(output).toContain('layia format [--check] FILE...')
    expect(runWith(['check', '--help']).output).toBe(output)
  })

  it.each([
    ['no command', []],
    ['an unknown command', ['lint', 'main.layia']],
    ['no file', ['check']],
    ['an option of another command', ['check', '--check', 'main.layia']],
    ['the standard input twice', ['check', '-', '-']],
    ['an empty folder', ['draw', '--output=', 'main.layia']],
  ])('rejects %s', (_, args) => {
    expect(() => runWith(args)).toThrow(UsageError)
  })
})
