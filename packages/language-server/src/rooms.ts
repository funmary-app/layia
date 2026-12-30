import type { Room } from 'layia'

/** Lists rooms with the rooms inside of them, in the order of the file. */
export const allRooms = (rooms: Room[]): Room[] =>
  rooms.flatMap((room) => [room, ...allRooms(room.rooms)])
