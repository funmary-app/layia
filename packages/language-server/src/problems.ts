import {
  type Building,
  check,
  LayiaError,
  listFiles,
  parse,
  type Room,
  type Style,
  wrapFloorFile,
  wrappedFloor,
} from 'layia'

export type Problem = {
  /** The path of another file, relative to the checked one. */
  file?: string
  line: number
  message: string
  /** The code of a warning. An error has none. */
  code?: string
}

/** Returns the text of a file from its path, or nothing if it cannot be read. */
export type ReadFile = (path: string) => Promise<string | undefined>

export const toProblem = (error: unknown): Problem => {
  if (!(error instanceof LayiaError)) throw error
  const { file, line, message } = error
  return { ...(file && { file }), line, message: message.replace(/^line .*?: /, '') }
}

export type Sources = { source: string; files: Map<string, string>; isFloorFile: boolean }

/** Reads all files that belong to a file. The file of a floor becomes a building with this floor only. */
export const readSources = async (text: string, readFile: ReadFile): Promise<Sources> => {
  const wrapped = wrapFloorFile(text)
  if (wrapped) return { ...wrapped, isFloorFile: true }
  const files = new Map<string, string>()
  for (const path of listFiles(text)) {
    const content = await readFile(path)
    if (content !== undefined) files.set(path, content)
  }
  return { source: text, files, isFloorFile: false }
}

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

/** Finds the errors and warnings of a file and of the files that belong to it. */
export const findProblems = async (text: string, readFile: ReadFile): Promise<Problem[]> => {
  try {
    const { source, files, isFloorFile } = await readSources(text, readFile)
    const warnings = check(source, files)
    const missing = findMissingStyles(parse(source, files), files)
    const problems = [...missing, ...warnings]
    if (!isFloorFile) return problems
    return problems.map(({ file, ...problem }) => problem)
  } catch (error) {
    const { file, ...problem } = toProblem(error)
    return [file === undefined || file === wrappedFloor ? problem : { file, ...problem }]
  }
}
