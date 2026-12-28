/** X grows to the right and Y grows downward. */
export type Point = readonly [x: number, y: number]

/** A closed outline. A straight line closes it if the last side does not end at `start`. */
export type Path = { start: Point; sides: Side[] }

export type Side = { to: Point }

export type Room = {
  /** `''` for a room without a name. */
  name: string
  id?: string
  kinds: string[]
  alt?: string
  alias: string[]
  /** Counted from the origin of the floor, like every position in a building. */
  at: Point
  /** Empty for a point, such as an entrance. */
  parts: Path[]
  rooms: Room[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

export type Floor = {
  label: string
  name?: string
  rooms: Room[]
  custom: Map<string, string | number>
  line: number
}

export type Building = {
  name?: string
  floors: Floor[]
  custom: Map<string, string | number>
}
