import { LayiaError } from './error'
import { parse } from './parse'

/** The path of the floor file in the building from {@link wrapFloorFile}. Errors and warnings in it have this `file`. */
export const wrappedFloor = 'floor.layia'

type Sources = { source: string; files: Map<string, string> }

const lineOfMistake = ({ source, files }: Sources, isFloor: boolean) => {
  try {
    parse(source, files)
    return Number.POSITIVE_INFINITY
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    return isFloor && error.file === undefined ? 0 : error.line
  }
}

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
  const building = {
    // The floor needs a name, because the file can contain translations of it.
    source: `floor 1 [1] from "${wrappedFloor}"`,
    files: new Map([[wrappedFloor, source]]),
  }
  const asFloor = lineOfMistake(building, true)
  return asFloor > lineOfMistake({ source, files: new Map() }, false) ? building : undefined
}
