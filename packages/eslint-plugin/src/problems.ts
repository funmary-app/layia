import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { checkSources, type Problem, toProblem } from '../../language-server/src/problems'
import { decodeUtf8, readSourcesSync } from '../../language-server/src/sources'

/** Returns nothing for a file that is missing or not UTF-8. */
export const tryToRead = (path: string) => {
  try {
    return decodeUtf8(readFileSync(path))
  } catch {
    return undefined
  }
}

/** Returns the path of a file from a folder, with `/` on every platform. */
export const nameFrom = (folder: string, file: string) =>
  relative(folder, file).replaceAll('\\', '/')

/** Finds the errors and warnings of a building or of a single floor, and of the files that belong to it. The paths of other files are absolute. */
export const findProblems = (path: string, text: string): Problem[] => {
  const pathOf = (file: string) => resolve(dirname(path), file)
  const find = () => {
    try {
      return checkSources(readSourcesSync(text, (file) => tryToRead(pathOf(file))))
    } catch (error) {
      return [toProblem(error)]
    }
  }
  return find().map(({ file, ...problem }) => ({
    ...problem,
    ...(file !== undefined && { file: pathOf(file) }),
  }))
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
    const name = nameFrom(dirname(path), file)
    const exact = lines.findIndex((line) => ends(line, name))
    const pattern = lines.findIndex((line) => /\bfrom\s.*\{floor\}/.test(line))
    return Math.max(exact, exact < 0 ? pattern : 0, 0) + 1
  }
  return findProblems(path, text).flatMap((problem) => {
    const { file } = problem
    if (file === undefined) return [problem]
    if (findProblems(file, tryToRead(file) ?? '').some(isSame(problem))) return []
    const name = nameFrom(dirname(path), file)
    return [
      {
        ...problem,
        line: lineThatNames(file),
        message: `${name}:${problem.line}: ${problem.message}`,
      },
    ]
  })
}
