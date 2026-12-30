import type { Building, Room, Style } from 'layia'

const stylesInRooms = (rooms: Room[]): Style[] =>
  rooms.flatMap((room) => [...room.styles, ...stylesInRooms(room.rooms)])

/** Returns the lines that name a CSS file that is missing, each of them once. */
export const findMissingStyles = (
  { styles, floors }: Building,
  files: ReadonlyMap<string, string>,
) => {
  const all = [
    ...styles,
    ...floors.flatMap((floor) => [...floor.styles, ...stylesInRooms(floor.rooms)]),
  ]
  // Floors with the same plan and rooms in a row share their styles.
  const problems = new Map<string, { line: number; message: string }>()
  for (const style of all) {
    if (!('file' in style) || files.has(style.file)) continue
    const { file, line } = style
    problems.set(`${line} ${file}`, { line, message: `"${file}" cannot be read` })
  }
  return [...problems.values()]
}
