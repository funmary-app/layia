/** X grows to the right and Y grows downward. */
export type Point = readonly [x: number, y: number]

/** A closed outline. The last side ends where the first one starts. */
export type Path = { start: Point; sides: Side[] }

export type Side = { to: Point }

export type Room = {
  /** `''` for a room without a name. */
  name: string
  id: string | undefined
  kinds: string[]
  alt: string | undefined
  alias: string[]
  /** The position, counted from the origin of the floor. */
  at: Point
  /** The area, counted from the origin of the floor. Empty for a point, such as an entrance. */
  parts: Path[]
  rooms: Room[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

export type Floor = {
  label: string
  name: string | undefined
  rooms: Room[]
  custom: Map<string, string | number>
  line: number
}

export type Building = {
  name: string | undefined
  floors: Floor[]
  custom: Map<string, string | number>
}
