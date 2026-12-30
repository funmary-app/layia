import { type Building, format, LayiaError, listFiles, parse } from 'layia'
import { type ReadFile, readSources } from './problems'

/** Returns nothing for a mistake. A file often has one while someone is typing, and the diagnostics already show it. */
const ignoreMistake = (error: unknown) => {
  if (!(error instanceof LayiaError)) throw error
  return undefined
}

/** Returns the text in the canonical style, or nothing if a mistake prevents it. */
export const tryToFormat = (text: string) => {
  try {
    return format(text)
  } catch (error) {
    return ignoreMistake(error)
  }
}

/** Lists the files that belong to a building, or none if a mistake prevents it. */
export const tryToListFiles = (text: string) => {
  try {
    return listFiles(text)
  } catch (error) {
    return ignoreMistake(error) ?? []
  }
}

/** Reads a file with all files that belong to it, or returns nothing if one of them has a mistake. */
export const tryToRead = async (
  text: string,
  readFile: ReadFile,
): Promise<{ building: Building; isFloorFile: boolean } | undefined> => {
  try {
    const { source, files, isFloorFile } = await readSources(text, readFile)
    return { building: parse(source, files), isFloorFile }
  } catch (error) {
    return ignoreMistake(error)
  }
}
