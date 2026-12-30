import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import {
  type Building,
  check,
  LayiaError,
  listFiles,
  parse,
  type Room,
  type Style,
  type Warning,
  type WarningCode,
  wrapFloorFile,
  wrappedFloor,
} from 'layia'

export type Problem = {
  /** The absolute path of another file. Missing for the checked one. */
  file?: string
  line: number
  /** An error has none. */
  code?: WarningCode
  message: string
}

// The specification makes other encodings an error.
const decoder = new TextDecoder('utf-8', { fatal: true })

/** Returns nothing for a file that is missing or not UTF-8. */
export const tryToRead = (path: string) => {
  try {
    return decoder.decode(readFileSync(path))
  } catch {
    return undefined
  }
}

const withoutLine = (message: string) => message.replace(/^line .*?: /, '')

const stylesInRooms = (rooms: Room[]): Style[] =>
  rooms.flatMap((room) => [...room.styles, ...stylesInRooms(room.rooms)])

/** Returns the lines that name a CSS file that is missing, each of them once. */
const findMissingStyles = ({ styles, floors }: Building, files: Map<string, string>) => {
  const all = [
    ...styles,
    ...floors.flatMap((floor) => [...floor.styles, ...stylesInRooms(floor.rooms)]),
  ]
  // Floors with the same plan and rooms in a row share their styles.
  const problems = new Map<string, Problem>()
  for (const style of all) {
    if (!('file' in style) || files.has(style.file)) continue
    const { file, line } = style
    problems.set(`${line} ${file}`, { line, message: `"${file}" cannot be read` })
  }
  return [...problems.values()]
}

/** Finds the errors and warnings of a building or of a single floor, and of the files that belong to it. */
export const findProblems = (path: string, text: string): Problem[] => {
  const pathOf = (file: string) => resolve(dirname(path), file)
  const toProblem = ({
    file,
    line,
    code,
    message,
  }: Omit<Warning, 'code' | 'file'> & {
    file?: string | undefined
    code?: WarningCode
  }): Problem => ({
    ...(file !== undefined && file !== wrappedFloor && { file: pathOf(file) }),
    line,
    ...(code && { code }),
    message: withoutLine(message),
  })

  const readBuilding = () => {
    const contents = listFiles(text).map((file) => [file, tryToRead(pathOf(file))] as const)
    const files = new Map(
      contents.flatMap(([file, content]) => (content === undefined ? [] : [[file, content]])),
    )
    return { source: text, files }
  }

  try {
    const { source, files } = wrapFloorFile(text) ?? readBuilding()
    // The parser reports the file of a floor that is missing, but it never needs the CSS.
    const missing = findMissingStyles(parse(source, files), files)
    return [...missing, ...check(source, files).map(toProblem)]
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    return [toProblem(error)]
  }
}

// The message can differ: a floor file with an error can look like the file of a building.
const isSame = (one: Problem) => (other: Problem) =>
  one.line === other.line && one.code === other.code

/**
 * Finds the problems to show in one file while a linter looks at every file.
 *
 * A problem in the file of a floor appears in the building only if the floor alone does not show it, at the statement that names the file.
 */
export const findProblemsToShow = (path: string, text: string): Problem[] => {
  const lines = text.split('\n')
  const lineThatNames = (file: string) => {
    const ends = (line: string, name: string) =>
      line.includes(`${name}"`) || line.includes(`${name}'`)
    const name = relative(dirname(path), file).replaceAll('\\', '/')
    const exact = lines.findIndex((line) => ends(line, name))
    const pattern = lines.findIndex((line) => /\bfrom\s.*\{floor\}/.test(line))
    return Math.max(exact, exact < 0 ? pattern : 0, 0) + 1
  }
  return findProblems(path, text).flatMap((problem) => {
    const { file } = problem
    if (file === undefined) return [problem]
    if (findProblems(file, tryToRead(file) ?? '').some(isSame(problem))) return []
    const name = relative(dirname(path), file).replaceAll('\\', '/')
    return [
      {
        ...problem,
        line: lineThatNames(file),
        message: `${name}:${problem.line}: ${problem.message}`,
      },
    ]
  })
}
