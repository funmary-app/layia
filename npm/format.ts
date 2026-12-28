import { format as formatToOutcome } from '../_build/js/release/build/js/js.js'
import { LayiaError, type Mistake } from './error'

type Outcome = { formatted: string } | { error: Mistake }

/**
 * Writes the text of a `.layia` file again in the canonical style of the specification. The contents and the comments stay the same.
 *
 * The text can be the file of a building or the file of a floor.
 *
 * Throws a {@link LayiaError} if it cannot read the statements of the file, for example because a `{` is never closed. It does not find every mistake that `parse` finds.
 *
 * @example
 * format("format:0\nfloor 1{ [Lobby]  at 0,0 8x4 {alt:'Entrance'} }")
 * // format: 0
 * // floor 1 {
 * //   [Lobby] at 0,0 8x4 { alt: "Entrance" }
 * // }
 */
export const format = (source: string) => {
  const outcome: Outcome = formatToOutcome(source)
  if ('error' in outcome) throw new LayiaError(outcome.error)
  return outcome.formatted
}
