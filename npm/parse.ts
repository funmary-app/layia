import { parse as parseToOutcome } from '../_build/js/release/build/js/js.js'
import type { Building } from './building'
import { callParser } from './call-parser'

/**
 * Reads the text of a `.layia` file that describes a building.
 *
 * If floors have files of their own, `files` has the texts of these files. {@link listFiles} returns their paths, which are the keys.
 *
 * Throws a {@link LayiaError} with the number of the line for the first mistake that it finds.
 *
 * @example
 * const building = parse('format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}')
 * building.floors[0].rooms[0].name // 'Lobby'
 */
export const parse = (source: string, files?: ReadonlyMap<string, string>) =>
  callParser<{ building: Building }>(parseToOutcome, source, files).building
