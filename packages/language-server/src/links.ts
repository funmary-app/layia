import type { Range } from './scan'

/** Finds the paths of other files, without their quotation marks. */
export const findLinks = (text: string): (Range & { path: string })[] =>
  [...text.matchAll(/\b(?:from\s+|link:\s*)(["'])([^"'{}\\\n]+)\1/g)].map((match) => {
    const [whole, , path = ''] = match
    const end = match.index + whole.length - 1
    return { path, start: end - path.length, end }
  })

/** Returns the line of the first floor with a file, or the first line. A problem in another file is shown there. */
export const lineOfFiles = (text: string) => {
  const start = Math.max(text.search(/^[ \t]*floor\b.*\bfrom\b/m), 0)
  return text.slice(0, start).split('\n').length
}
