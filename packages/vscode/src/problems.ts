import { check, LayiaError, listFiles, parse } from '../../layia/src'
import { wrapFloorFile, wrappedFloor } from '../../layia/src/floor-file'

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

/** Finds the errors and warnings of a file and of the files that belong to it. */
export const findProblems = async (text: string, readFile: ReadFile): Promise<Problem[]> => {
  try {
    const { source, files, isFloorFile } = await readSources(text, readFile)
    const warnings = check(source, files)
    const missing = parse(source, files).styles.flatMap((style): Problem[] =>
      'file' in style && !files.has(style.file)
        ? [{ line: style.line, message: `"${style.file}" cannot be read` }]
        : [],
    )
    const problems = [...missing, ...warnings]
    if (!isFloorFile) return problems
    return problems.map(({ file, ...problem }) => problem)
  } catch (error) {
    const { file, ...problem } = toProblem(error)
    return [file === undefined || file === wrappedFloor ? problem : { file, ...problem }]
  }
}
