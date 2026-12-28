/** X grows to the right and Y grows downward. */
export type Point = readonly [x: number, y: number]

/** A closed outline. A straight line closes it if the last side does not end at `start`. */
export type Path = { start: Point; sides: Side[]; line: number }

/** A straight line to `to`, or an arc if `arc` is present. */
export type Side = { to: Point; arc?: Arc }

/**
 * A part of an ellipse that covers at most half of it. This is the `A` command of an SVG path:
 * `A ${radii} ${turn} 0 ${clockwise ? 1 : 0} ${to}`.
 */
export type Arc = {
  radii: Point
  /** How far the ellipse is turned, in degrees clockwise. */
  turn: number
  clockwise: boolean
}

/** Everything inside at least one of `parts` and not inside any of `cuts`. */
export type Area = {
  /** Counted from the origin of the floor, like every position in a building. */
  parts: Path[]
  cuts: Path[]
}

export type Outline = Area & {
  /** The codes of the warnings that are intended. */
  allow: string[]
  line: number
}

/** A room without `parts` is a point, such as an entrance. */
export type Room = Area & {
  /** `''` for a room without a name. */
  name: string
  id?: string
  kinds: string[]
  alt?: string
  alias: string[]
  /** The codes of the warnings that are intended. They do not apply to `rooms`. */
  allow: string[]
  at: Point
  rooms: Room[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

export type Floor = {
  label: string
  /** Orders the floors. A higher floor has a larger number. */
  level: number
  name?: string
  /** The shape of the floor itself. Outlines that overlap form one shape. */
  outlines: Outline[]
  rooms: Room[]
  custom: Map<string, string | number>
  line: number
}

export type Building = {
  name?: string
  /** The length of 1 in meters. Without it, the file only gives proportions. */
  unit?: number
  floors: Floor[]
  custom: Map<string, string | number>
}
