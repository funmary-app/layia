import { check, LayiaError, parse, type WarningCode, wrappedFloor } from 'layia'
import { findMissingStyles } from './missing-styles'
import { type ReadFile, readSources, type Sources } from './sources'

export type Problem = {
  /** The path of another file, relative to the checked one. */
  file?: string
  line: number
  message: string
  /** An error has none. */
  code?: WarningCode
}

/** A floor on its own is the checked file itself, not another one. */
const withoutWrapper = ({
  file,
  ...problem
}: Omit<Problem, 'file'> & { file?: string | undefined }): Problem => ({
  ...problem,
  ...(file !== undefined && file !== wrappedFloor && { file }),
})

/** The parser asks the program for the text of a file, but the program has already tried to read it. */
const explain = (reason: string) =>
  reason.replace(/^the text of (".*") is missing;.*$/, '$1 cannot be read')

/** Throws the error again if it is not a mistake in a map. */
export const toProblem = (error: unknown) => {
  if (!(error instanceof LayiaError)) throw error
  const { file, line, reason } = error
  return withoutWrapper({ file, line, message: explain(reason) })
}

/** Finds the missing CSS files and the warnings. Throws a `LayiaError` for a mistake. */
export const checkSources = ({ source, files }: Sources) =>
  [...findMissingStyles(parse(source, files), files), ...check(source, files)].map(withoutWrapper)

/** Finds the errors and warnings of a file and of the files that belong to it. */
export const findProblems = async (text: string, readFile: ReadFile) => {
  try {
    return checkSources(await readSources(text, readFile))
  } catch (error) {
    return [toProblem(error)]
  }
}
