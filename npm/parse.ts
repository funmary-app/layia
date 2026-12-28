import { parse as parseToOutcome } from '../_build/js/release/build/js/js.js'
import type { Building } from './building'
import { LayiaError } from './error'

type Outcome = { building: Building } | { error: { line: number; message: string } }

/**
 * Reads the text of a `.layia` file.
 *
 * Throws a {@link LayiaError} with the number of the line for the first mistake that it finds.
 *
 * @example
 * const building = parse('format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}')
 * building.floors[0].rooms[0].name // 'Lobby'
 */
export const parse = (source: string) => {
  const outcome: Outcome = parseToOutcome(source)
  if ('error' in outcome) throw new LayiaError(outcome.error.message, outcome.error.line)
  return outcome.building
}
