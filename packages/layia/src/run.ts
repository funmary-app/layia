import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, sep } from 'node:path'
import { type ParseArgsOptionsConfig, parseArgs } from 'node:util'
import { version } from '../package.json'
import { check } from './check'
import { draw } from './draw'
import { LayiaError } from './error'
import { wrapFloorFile, wrappedFloor } from './floor-file'
import { format } from './format'
import { listFiles } from './list-files'
import { parse } from './parse'
import type { WarningCode } from './warning'

const help = `Usage: layia check [--deny-warnings] [--reporter NAME] FILE...
       layia format [--check] FILE...
       layia migrate FILE...
       layia draw [--output FOLDER] FILE...

Commands:
  check    Report errors and warnings in the files of buildings. The files of
           their floors are read too, and CSS files have to exist.
  format   Write files again in the canonical style. This works for the files of
           buildings and of floors.
  migrate  Replace deprecated syntax in the files of buildings and of floors.
           Nothing is deprecated yet, so no file changes.
  draw     Draw each floor of buildings as an SVG file. Floor 1 of museum.layia
           becomes museum-1.svg.

A command also takes the file of a single floor. It then only looks at this floor.

Options:
  --deny-warnings  Exit with 1 if there is a warning, not only for errors
  --reporter NAME  How to print errors and warnings: text for people, json for
                   programs, or github for annotations in GitHub Actions
  --check          Only list the files that are not formatted, and exit with 1
                   if there are any
  --output FOLDER  Where to write the SVG files, instead of the current folder
  -h, --help       Show this text
  -v, --version    Show the version

FILE can be - for the standard input. format and migrate then write to the
standard output, and draw starts the names of its files with map.

Exit status: 0 without problems, 1 with problems in a file, 2 if the command is
written wrong.
`

/** The command itself is written wrong. */
export class UsageError extends Error {}

/** An error or a warning with its place. `line` is missing if the problem is the whole file. */
type Problem = {
  file: string
  line?: number
  severity: 'error' | 'warning'
  code?: WarningCode
  message: string
}

/** A file cannot be read or written. */
class FileError extends Error {
  readonly place: Pick<Problem, 'file' | 'line'>

  constructor(place: Pick<Problem, 'file' | 'line'>, message: string, options?: ErrorOptions) {
    super(message, options)
    this.place = place
  }
}

const toText = ({ file, line, severity, code, message }: Problem) =>
  `${file}:${line === undefined ? '' : `${line}:`} ${severity}: ${message}${code ? ` (${code})` : ''}\n`

const escapeData = (text: string) =>
  text.replace(/[%\r\n]/g, (character) => encodeURIComponent(character))

/** A value ends at a comma, and the values end at a colon. */
const escapeValue = (text: string) =>
  text.replace(/[%\r\n:,]/g, (character) => encodeURIComponent(character))

const toAnnotation = ({ file, line, severity, code, message }: Problem) => {
  const values = Object.entries({ file, line, title: code }).flatMap(([name, value]) =>
    value === undefined ? [] : [`${name}=${escapeValue(`${value}`)}`],
  )
  return `::${severity} ${values.join(',')}::${escapeData(message)}\n`
}

const reporters = {
  text: (problems: Problem[]) => problems.map(toText).join(''),
  json: (problems: Problem[]) => `${JSON.stringify(problems, null, 2)}\n`,
  github: (problems: Problem[]) => problems.map(toAnnotation).join(''),
}

type Reporter = keyof typeof reporters

const isReporter = (name: string): name is Reporter => Object.hasOwn(reporters, name)

type Outcome = { output: string; errors: string; hasProblem: boolean }

const success = { output: '', errors: '', hasProblem: false }

/** Keeps a byte order mark, because `format` removes it. A replaced character would be lost when the file is written. */
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })

/** Raises an error with the number of the first line that is not valid UTF-8. */
const decode = (path: string, bytes: Uint8Array) => {
  try {
    return decoder.decode(bytes)
  } catch (cause) {
    let line = 1
    let start = 0
    for (;;) {
      const end = bytes.indexOf(0x0a, start)
      try {
        decoder.decode(bytes.subarray(start, end < 0 ? bytes.length : end))
      } catch {
        throw new FileError({ file: path, line }, 'this line is not valid UTF-8', { cause })
      }
      if (end < 0) throw cause
      start = end + 1
      line += 1
    }
  }
}

const attempt = <T>(path: string, access: () => T) => {
  try {
    return access()
  } catch (cause) {
    const { message } = cause as Error
    throw new FileError({ file: path }, message, { cause })
  }
}

const isInside = (folder: string, path: string) => {
  const way = relative(folder, path)
  return way !== '..' && !way.startsWith(`..${sep}`) && !isAbsolute(way)
}

const parseOptions = <T extends ParseArgsOptionsConfig>(args: string[], options: T) => {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: { ...options, help: { type: 'boolean', short: 'h' } },
    })
  } catch (cause) {
    if (!(cause instanceof TypeError)) throw cause
    throw new UsageError(cause.message, { cause })
  }
}

const createCommands = (readStandardInput: () => Uint8Array) => {
  const read = (path: string) =>
    decode(
      path,
      attempt(path, () => (path === '-' ? readStandardInput() : readFileSync(path))),
    )

  const readPart = (path: string, file: string) => {
    const part = join(dirname(path), file)
    if (![dirname(path), '.'].some((folder) => isInside(folder, part))) {
      throw new FileError(
        { file: path },
        `${file} is outside of the current folder; run layia in a folder that contains both files`,
      )
    }
    return read(part)
  }

  /** Reads a building with all files that belong to it, or the file of a single floor. */
  const readMap = (path: string) => {
    const text = read(path)
    const floor = wrapFloorFile(text)
    if (floor) return { text, ...floor, isFloor: true }
    const files = new Map(listFiles(text).map((file) => [file, readPart(path, file)]))
    return { text, source: text, files, isFloor: false }
  }

  const placeOf = (path: string, file: string | undefined) =>
    file === undefined || file === wrappedFloor ? path : join(dirname(path), file)

  const toProblem = (path: string, error: unknown): Problem => {
    if (error instanceof FileError) {
      return { ...error.place, severity: 'error', message: error.message }
    }
    if (!(error instanceof LayiaError)) throw error
    const { file, line } = error
    // The line is already a value of its own.
    const message = error.message.replace(/^line .*?: /, '')
    return { file: placeOf(path, file), line, severity: 'error', message }
  }

  const refuseWrongFiles = (files: string[]) => {
    if (files.length === 0) throw new UsageError('name at least one file')
    if (files.indexOf('-') !== files.lastIndexOf('-')) {
      throw new UsageError('the standard input can only be read once')
    }
  }

  /** Runs `work` for each file. A mistake in one of them does not keep it from the others. */
  const forEachFile = (files: string[], work: (path: string) => Outcome) => {
    refuseWrongFiles(files)
    const outcomes = files.map((path): Outcome => {
      try {
        return work(path)
      } catch (error) {
        return { ...success, errors: toText(toProblem(path, error)), hasProblem: true }
      }
    })
    return {
      output: outcomes.map(({ output }) => output).join(''),
      errors: outcomes.map(({ errors }) => errors).join(''),
      hasProblem: outcomes.some(({ hasProblem }) => hasProblem),
    }
  }

  return {
    check: (
      paths: string[],
      { deniesWarnings, reporter }: { deniesWarnings: boolean; reporter: Reporter },
    ): Outcome => {
      refuseWrongFiles(paths)
      const problems = paths.flatMap((path): Problem[] => {
        try {
          const { source, files } = readMap(path)
          return check(source, files).map(({ file, line, code, message }) => ({
            file: placeOf(path, file),
            line,
            severity: 'warning',
            code,
            message,
          }))
        } catch (error) {
          return [toProblem(path, error)]
        }
      })
      return {
        ...success,
        output: reporters[reporter](problems),
        hasProblem: problems.some(({ severity }) => deniesWarnings || severity === 'error'),
      }
    },

    format: (paths: string[], { onlyChecks }: { onlyChecks: boolean }) =>
      // An editor can replace its text with the output, so errors must not be part of it.
      forEachFile(paths, (path) => {
        const source = read(path)
        const formatted = format(source)
        if (path === '-' && !onlyChecks) return { ...success, output: formatted }
        if (formatted === source) return success
        if (onlyChecks) return { ...success, output: `${path}: not formatted\n`, hasProblem: true }
        attempt(path, () => writeFileSync(path, formatted))
        return { ...success, output: `${path}: formatted\n` }
      }),

    /** Nothing is deprecated yet. The first deprecation adds how to replace it here. */
    migrate: (paths: string[]) =>
      forEachFile(paths, (path) => {
        // The standard input can only be read once, so its text has to come from here.
        const { text, source, files } = readMap(path)
        parse(source, files)
        return { ...success, output: path === '-' ? text : `${path}: nothing to migrate\n` }
      }),

    draw: (paths: string[], { folder }: { folder: string }) => {
      // Windows and macOS see names that only differ in their case as the same file.
      const written = new Set<string>()
      return forEachFile(paths, (path) => {
        const { source, files, isFloor } = readMap(path)
        const name = path === '-' ? 'map' : basename(path, '.layia')
        const drawings = draw(source, files).map(({ label, svg }) => {
          const target = join(folder, isFloor ? `${name}.svg` : `${name}-${label}.svg`)
          if (written.has(target.toLowerCase())) {
            throw new FileError({ file: path }, `two drawings would be written to ${target}`)
          }
          written.add(target.toLowerCase())
          return { target, svg }
        })
        attempt(path, () => {
          mkdirSync(folder, { recursive: true })
          for (const { target, svg } of drawings) writeFileSync(target, svg)
        })
        return { ...success, output: drawings.map(({ target }) => `${target}: drawn\n`).join('') }
      })
    },
  }
}

/**
 * Runs the command line with the arguments after `layia`.
 *
 * Throws a {@link UsageError} if they are wrong.
 */
export const run = ([command, ...args]: string[], readStandardInput: () => Uint8Array): Outcome => {
  const commands = createCommands(readStandardInput)
  const showHelp = { ...success, output: help }
  switch (command) {
    case 'check': {
      const { values, positionals } = parseOptions(args, {
        'deny-warnings': { type: 'boolean' },
        reporter: { type: 'string' },
      })
      if (values.help) return showHelp
      const { reporter = 'text' } = values
      if (!isReporter(reporter)) {
        throw new UsageError(`there is no reporter ${reporter}: use text, json, or github`)
      }
      return commands.check(positionals, {
        deniesWarnings: values['deny-warnings'] === true,
        reporter,
      })
    }
    case 'format': {
      const { values, positionals } = parseOptions(args, { check: { type: 'boolean' } })
      if (values.help) return showHelp
      return commands.format(positionals, { onlyChecks: values.check === true })
    }
    case 'migrate': {
      const { values, positionals } = parseOptions(args, {})
      if (values.help) return showHelp
      return commands.migrate(positionals)
    }
    case 'draw': {
      const { values, positionals } = parseOptions(args, { output: { type: 'string' } })
      if (values.help) return showHelp
      if (values.output === '') throw new UsageError('name a folder after --output')
      return commands.draw(positionals, { folder: values.output ?? '.' })
    }
    case '-h':
    case '--help':
      return showHelp
    case '-v':
    case '--version':
      return { ...success, output: `${version}\n` }
    case undefined:
      throw new UsageError('name a command: check, format, migrate, or draw')
    default:
      throw new UsageError(`there is no command ${command}`)
  }
}
