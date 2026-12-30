import type { Building, Room } from 'layia'
import { type Range, type Scan, scan } from './scan'

export type Entry = Range & {
  type: 'floor' | 'room'
  name: string
  detail: string
  /** The line that starts the entry, without its indentation. */
  selection: Range
  children: Entry[]
}

const intersect = (range: Range, outer: Range | undefined): Range => {
  if (!outer) return range
  const start = Math.max(range.start, outer.start)
  const end = Math.min(range.end, outer.end)
  return start <= end ? { start, end } : range
}

const lineStarts = (text: string) => [
  0,
  ...Array.from(text.matchAll(/\n/g), ({ index }) => index + 1),
]

/** Returns the range from the start of a line to the end of the block that starts on it. */
const blockRange = (own: Range, blocks: Scan['blocks']): Range => {
  const block = blocks.findLast(({ start }) => own.start <= start && start <= own.end)
  return block ? { start: own.start, end: block.end } : own
}

const nameOf = ({ name, id, kinds }: Room) =>
  name || (id ? `#${id}` : kinds.map((kind) => `.${kind}`).join(' ')) || '[]'

/** Lists the floors and rooms of a building, or the rooms in the file of a floor. */
export const findOutline = (text: string, { floors }: Building, isFloorFile: boolean) => {
  const { blocks } = scan(text)
  const starts = lineStarts(text)
  const lineRange = (line: number): Range => {
    const start = starts[line - 1] ?? text.length
    const content = text.slice(start, starts[line]).trimEnd()
    return { start: start + content.search(/\S|$/), end: start + content.length }
  }
  const place = (line: number, outer?: Range) => {
    const own = lineRange(line)
    const range = intersect(blockRange(own, blocks), outer)
    return { ...range, selection: intersect(own, range) }
  }
  const rooms = (all: Room[], outer?: Range): Entry[] =>
    all.map((room) => {
      const range = place(room.line, outer)
      const detail = room.name && room.id ? `#${room.id}` : ''
      const children = rooms(room.rooms, range)
      return { type: 'room', name: nameOf(room), detail, ...range, children }
    })
  if (isFloorFile) return rooms(floors[0]?.rooms ?? [])
  return floors.map(({ label, name = '', line, file, rooms: inner }): Entry => {
    const range = place(line)
    // The rooms in the file of a floor have no place in this one.
    const children = file === undefined ? rooms(inner, range) : []
    return { type: 'floor', name: label, detail: name, ...range, children }
  })
}
