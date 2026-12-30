import type { Building, Room } from 'layia'
import { scan } from './scan'

export type Place = { file?: string; line: number }

const allRooms = (rooms: Room[]): Room[] => rooms.flatMap((room) => [room, ...allRooms(room.rooms)])

/** Finds the rooms that the ID at a position stands for, such as `2#cafe` in a route. */
export const findDefinition = (text: string, offset: number, { floors }: Building): Place[] => {
  const { words } = scan(text)
  const start = words.slice(0, offset).search(/\S*$/)
  const before = words.slice(0, start)
  const word = /^\S*/.exec(words.slice(start))?.[0] ?? ''
  const [, ownLabel, id] = /^([A-Za-z0-9-]*)#([a-z][a-z0-9-]*)$/.exec(word) ?? []
  // The ID of a link belongs to another building.
  if (id === undefined || /\blink:[^{};\n]*$/.test(before)) return []
  // A stop without a floor is on the same one as the stop before it.
  const stops = /\broute\b([^{};\n]*)$/.exec(before)?.[1] ?? ''
  const label = ownLabel || [...stops.matchAll(/([A-Za-z0-9-]+)#/g)].at(-1)?.[1]
  return floors
    .filter((floor) => !label || floor.label === label)
    .flatMap(({ file, rooms }) =>
      allRooms(rooms)
        .filter((room) => room.id === id)
        .map(({ line }) => ({ ...(file !== undefined && { file }), line })),
    )
}
