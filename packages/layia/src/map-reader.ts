import { readFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'
import { draw } from './draw'
import { LayiaError } from './error'
import { wrapFloorFile, wrappedFloor } from './floor-file'
import { listFiles } from './list-files'
import type { WarningCode } from './warning'

/** An error or a warning with its place. `line` is missing if the problem is the whole file. */
export type Problem = {
  file: string
  line?: number
  severity: 'error' | 'warning'
  code?: WarningCode
  message: string
}

/** A file cannot be read or written. */
export class FileError extends Error {
  readonly place: Pick<Problem, 'file' | 'line'>

  constructor(place: Pick<Problem, 'file' | 'line'>, message: string, options?: ErrorOptions) {
    super(message, options)
    this.place = place
  }
}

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

/** Turns a failure of `access` into a {@link FileError}. */
export const attempt = <T>(path: string, access: () => T) => {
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

/** Reads the files that the command line names. The argument `-` stands for the standard input, whose text belongs to `standardInputPath`. */
export const createMapReader = (readStandardInput: () => Uint8Array, standardInputPath = '-') => {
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

  return { pathOf, placeOf, read, readMap, toProblem }
}
