import { check as checkToOutcome } from '../_build/js/release/build/js/js.js'
import { LayiaError } from './error'
import type { Warning } from './warning'

type Outcome = { warnings: Warning[] } | { error: { line: number; message: string } }

/**
 * Finds what is probably a mistake in the text of a valid `.layia` file, such as rooms that overlap.
 *
 * The warnings are in the order of their lines, with at most one for each line and code.
 *
 * Throws a {@link LayiaError} if {@link parse} would, or if the file has so many shapes in one place that the check would take too long.
 *
 * @example
 * const [warning] = check('format: 0\nfloor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}')
 * warning.line // 4
 * warning.code // 'rooms-overlap'
 */
export const check = (source: string) => {
  const outcome: Outcome = checkToOutcome(source)
  if ('error' in outcome) throw new LayiaError(outcome.error.message, outcome.error.line)
  return outcome.warnings
}
