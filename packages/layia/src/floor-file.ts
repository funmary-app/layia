import { LayiaError } from './error'
import { parse } from './parse'

/** The path that a floor file has in the building from {@link wrapFloorFile}. */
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
 * Nothing in a file names its kind, so it is the one that can be read further.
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
