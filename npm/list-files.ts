import { listFiles as listFilesToOutcome } from '../_build/js/release/build/js/js.js'
import { LayiaError, type Mistake } from './error'

type Outcome = { files: string[] } | { error: Mistake }

/**
 * Lists the paths of the files that belong to the file of a building, each of them once. These are the files of floors, which `parse` and `check` need, and the CSS files.
 *
 * The paths are relative to the file of the building.
 *
 * Throws a {@link LayiaError} if it cannot read the statements of the file or a `floor` in it.
 *
 * @example
 * listFiles('format: 0\nfloor 1..2 from "{floor}.layia"') // ['1.layia', '2.layia']
 */
export const listFiles = (source: string) => {
  const outcome: Outcome = listFilesToOutcome(source)
  if ('error' in outcome) throw new LayiaError(outcome.error)
  return outcome.files
}
