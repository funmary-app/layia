import { check, draw, format, LayiaError } from 'layia'

export type Problem = { severity: 'error' | 'warning'; line: number; message: string }

export type Floor = { label: string; name?: string; svg: string }

/** Without `floors`, the map has an error and cannot be drawn. */
export type Reading = { problems: Problem[]; floors?: Floor[] }

const withoutLine = (message: string) => message.replace(/^line .*?: /, '')

const orProblem = <Result>(read: () => Result): Result | { problems: Problem[] } => {
  try {
    return read()
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    const { line, message } = error
    return { problems: [{ severity: 'error', line, message: withoutLine(message) }] }
  }
}

export const readMap = (source: string): Reading =>
  orProblem(() => ({
    floors: draw(source),
    problems: check(source).map(({ line, message }) => ({
      severity: 'warning',
      line,
      message: withoutLine(message),
    })),
  }))

/** Returns the text in the canonical style, or `undefined` if a mistake prevents it. */
export const formatMap = (source: string) => {
  const formatted = orProblem(() => ({ text: format(source) }))
  return 'text' in formatted ? formatted.text : undefined
}
