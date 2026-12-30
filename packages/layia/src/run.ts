import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, sep } from 'node:path'
import { type ParseArgsOptionsConfig, parseArgs } from 'node:util'
import { version } from '../package.json'
import { check } from './check'
import { type Drawing, draw } from './draw'
import { LayiaError } from './error'
import { wrapFloorFile, wrappedFloor } from './floor-file'
import { format } from './format'
import { listFiles } from './list-files'
import { parse } from './parse'
import type { WarningCode } from './warning'

const help = `Usage: layia check [--deny-warnings] [--json] [--stdin-path PATH] FILE...
       layia format [--check] FILE...
       layia migrate FILE...
       layia draw [--output FOLDER | --json] [--stdin-path PATH] FILE...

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
  --json           Print the result as JSON for other programs: the errors and
                   warnings of check, or the drawings of draw, which then
                   writes no files
  --check          Only list the files that are not formatted, and exit with 1
                   if there are any
  --output FOLDER  Where to write the SVG files, instead of the current folder
  --stdin-path PATH
                   Where the text of the standard input belongs. It is read as
                   if it were in this file, which does not have to exist
  -h, --help       Show this text
  -v, --version    Show the version

FILE can be - for the standard input. format and migrate then write to the
standard output, and draw starts the names of its files with map if there is no
--stdin-path.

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

const toJson = (list: unknown[]) => `${JSON.stringify(list, null, 2)}\n`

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

const createCommands = (readStandardInput: () => Uint8Array, standardInputPath = '-') => {
  const pathOf = (argument: string) => (argument === '-' ? standardInputPath : argument)

  const read = (argument: string) => {
    const path = pathOf(argument)
    const access = () => (argument === '-' ? readStandardInput() : readFileSync(argument))
    return decode(path, attempt(path, access))
  }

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
  const readMap = (argument: string) => {
    const path = pathOf(argument)
    const text = read(argument)
    const floor = wrapFloorFile(text)
    if (floor) return { text, ...floor, isFloor: true }
    const files = new Map<string, string>()
    const failures = new Map<string, FileError>()
    for (const file of listFiles(text)) {
      try {
        files.set(file, readPart(path, file))
      } catch (error) {
        if (!(error instanceof FileError)) throw error
        failures.set(file, error)
      }
    }
    if (failures.size > 0) throw locateFailure(path, text, files, failures)
    return { text, source: text, files, isFloor: false }
  }

  /** Returns the failure at the statement that names its file, or else the first failure as it is. */
  const locateFailure = (
    path: string,
    text: string,
    files: Map<string, string>,
    failures: Map<string, FileError>,
  ) => {
    const [first] = failures.values()
    try {
      draw(text, files)
    } catch (error) {
      if (!(error instanceof LayiaError)) throw error
      const { file, line, message } = error
      const missing = [...failures].find(([name]) => message.includes(`"${name}" is missing`))
      // A failure with a line is a mistake inside of the other file.
      if (missing && file === undefined && missing[1].place.line === undefined) {
        return new FileError({ file: path, line }, missing[1].message, { cause: missing[1] })
      }
    }
    return first
  }

  const placeOf = (path: string, file: string | undefined) =>
    file === undefined || file === wrappedFloor ? path : join(dirname(path), file)

  const toProblem = (argument: string, error: unknown): Problem => {
    if (error instanceof FileError) {
      return { ...error.place, severity: 'error', message: error.message }
    }
    if (!(error instanceof LayiaError)) throw error
    const { file, line } = error
    // The line is already a value of its own.
    const message = error.message.replace(/^line .*?: /, '')
    return { file: placeOf(pathOf(argument), file), line, severity: 'error', message }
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
      { deniesWarnings, asJson }: { deniesWarnings: boolean; asJson: boolean },
    ): Outcome => {
      refuseWrongFiles(paths)
      const problems = paths.flatMap((path): Problem[] => {
        try {
          const { source, files } = readMap(path)
          return check(source, files).map(({ file, line, code, message }) => ({
            file: placeOf(pathOf(path), file),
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
        output: asJson ? toJson(problems) : problems.map(toText).join(''),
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

    draw: (paths: string[], { folder, asJson }: { folder: string; asJson: boolean }) => {
      if (asJson) {
        const drawn: ({ file: string } & Partial<Drawing>)[] = []
        const outcome = forEachFile(paths, (path) => {
          const { source, files, isFloor } = readMap(path)
          for (const drawing of draw(source, files)) {
            // Only the file of the building knows the label and the name of this floor.
            drawn.push({ file: pathOf(path), ...(isFloor ? { svg: drawing.svg } : drawing) })
          }
          return success
        })
        return { ...outcome, output: toJson(drawn) }
      }
      // Windows and macOS see names that only differ in their case as the same file.
      const written = new Set<string>()
      return forEachFile(paths, (path) => {
        const { source, files, isFloor } = readMap(path)
        const name = pathOf(path) === '-' ? 'map' : basename(pathOf(path), '.layia')
        const drawings = draw(source, files).map(({ label, svg }) => {
          const target = join(folder, isFloor ? `${name}.svg` : `${name}-${label}.svg`)
          if (written.has(target.toLowerCase())) {
            throw new FileError(
              { file: pathOf(path) },
              `two drawings would be written to ${target}`,
            )
          }
          written.add(target.toLowerCase())
          return { target, svg }
        })
        attempt(pathOf(path), () => {
          mkdirSync(folder, { recursive: true })
          for (const { target, svg } of drawings) writeFileSync(target, svg)
        })
        return { ...success, output: drawings.map(({ target }) => `${target}: drawn\n`).join('') }
      })
    },
  }
}

/** Returns the value of `--stdin-path`, or throws a {@link UsageError} if it cannot be used. */
const checkStandardInputPath = (path: string | undefined, paths: string[]) => {
  if (path === '') throw new UsageError('name a file after --stdin-path')
  if (path !== undefined && !paths.includes('-')) {
    throw new UsageError('--stdin-path needs the standard input, which is written as -')
  }
  return path
}

/**
 * Runs the command line with the arguments after `layia`.
 *
 * Throws a {@link UsageError} if they are wrong.
 */
export const run = ([command, ...args]: string[], readStandardInput: () => Uint8Array): Outcome => {
  const commandsWith = (standardInputPath?: string) =>
    createCommands(readStandardInput, standardInputPath)
  const showHelp = { ...success, output: help }
  switch (command) {
    case 'check': {
      const { values, positionals } = parseOptions(args, {
        'deny-warnings': { type: 'boolean' },
        json: { type: 'boolean' },
        'stdin-path': { type: 'string' },
      })
      if (values.help) return showHelp
      const standardInputPath = checkStandardInputPath(values['stdin-path'], positionals)
      return commandsWith(standardInputPath).check(positionals, {
        deniesWarnings: values['deny-warnings'] === true,
        asJson: values.json === true,
      })
    }
    case 'format': {
      const { values, positionals } = parseOptions(args, { check: { type: 'boolean' } })
      if (values.help) return showHelp
      return commandsWith().format(positionals, { onlyChecks: values.check === true })
    }
    case 'migrate': {
      const { values, positionals } = parseOptions(args, {})
      if (values.help) return showHelp
      return commandsWith().migrate(positionals)
    }
    case 'draw': {
      const { values, positionals } = parseOptions(args, {
        output: { type: 'string' },
        json: { type: 'boolean' },
        'stdin-path': { type: 'string' },
      })
      if (values.help) return showHelp
      if (values.output === '') throw new UsageError('name a folder after --output')
      if (values.json && values.output !== undefined) {
        throw new UsageError('--json writes no files, so it does not go with --output')
      }
      const standardInputPath = checkStandardInputPath(values['stdin-path'], positionals)
      return commandsWith(standardInputPath).draw(positionals, {
        folder: values.output ?? '.',
        asJson: values.json === true,
      })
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
