import { listFiles, wrapFloorFile } from 'layia'

/** Returns the text of a file from its path, or nothing if it cannot be read. */
export type ReadFile = (path: string) => Promise<string | undefined>

export type Sources = { source: string; files: Map<string, string>; isFloorFile: boolean }

// The specification makes other encodings an error.
const decoder = new TextDecoder('utf-8', { fatal: true })

/** Throws an error if the bytes are not UTF-8. */
export const decodeUtf8 = (bytes: Uint8Array) => decoder.decode(bytes)

/** Returns the sources without the files that belong to them, and the paths of these files. */
const findFiles = (text: string): { sources: Sources; paths: string[] } => {
  const wrapped = wrapFloorFile(text)
  if (wrapped) return { sources: { ...wrapped, isFloorFile: true }, paths: [] }
  return { sources: { source: text, files: new Map(), isFloorFile: false }, paths: listFiles(text) }
}

/** Reads all files that belong to a file. The file of a floor becomes a building with this floor only. */
export const readSources = async (text: string, readFile: ReadFile) => {
  const { sources, paths } = findFiles(text)
  for (const path of paths) {
    const content = await readFile(path)
    if (content !== undefined) sources.files.set(path, content)
  }
  return sources
}

/** Like {@link readSources}, for programs that cannot wait, such as linters. */
export const readSourcesSync = (text: string, readFile: (path: string) => string | undefined) => {
  const { sources, paths } = findFiles(text)
  for (const path of paths) {
    const content = readFile(path)
    if (content !== undefined) sources.files.set(path, content)
  }
  return sources
}
