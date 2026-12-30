import { wrapFloorFile as wrapToOutcome } from '../../../_build/js/release/build/js/js.js'
import { callParser } from './call-parser'

/** The path of the floor file in the building from {@link wrapFloorFile}. Errors and warnings in it have this `file`. */
export const wrappedFloor = 'floor.layia'

type Sources = { source: string; files: Map<string, string> }

/**
 * Returns a building with one floor that takes its contents from `source`, or nothing if `source` is the file of a building itself.
 *
 * This is for tools that get any `.layia` file, such as editors and linters. Nothing in a file names its kind, so it is the one that can be read further.
 *
 * @example
 * const { source, files } = wrapFloorFile('[Lobby] at 0,0 8x4')
 * parse(source, files).floors[0].rooms[0].name // 'Lobby'
 */
export const wrapFloorFile = (source: string): Sources | undefined => {
  const { building } = callParser<{ building?: string }>(wrapToOutcome, source)
  if (building === undefined) return undefined
  return { source: building, files: new Map([[wrappedFloor, source]]) }
}
