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

/**
 * One side of a door or a window.
 *
 * - `room` is the way to a room: an index into the `rooms` of the floor, then one into the `rooms` of that room, and so on.
 * - `'floor'` is the part of the floor that is in no room.
 * - `'outside'` is outside all outlines of the floor.
 */
export type Place = { room: number[] } | 'floor' | 'outside'

/** A door or a window. */
export type Opening = {
  /** Counted from the origin of the floor. One end, if there is a `to`. */
  at: Point
  to?: Point
  kinds: string[]
  alt?: string
  /** `alt` in other languages, by language tag. */
  alts: Map<string, string>
  /** The codes of the warnings that are intended. */
  allow: string[]
  /**
   * - `'none'`: nobody goes through this door.
   * - `'in'`: it only leads into the room or the floor whose `doors` it is in.
   * - `'out'`: it only leads out of it.
   *
   * A window never has it.
   */
  pass?: 'none' | 'in' | 'out'
  /** What is on its sides. A door connects these places. Empty if it is not on a wall. */
  between: Place[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

/** Where a room continues in another building. The parser does not open the other file, so the target may not exist. */
export type Link = {
  /** Relative to the file that contains the link. */
  file: string
  /** The label of a floor. Present if there is an `id`. */
  floor?: string
  /** The ID of a room on that floor. */
  id?: string
}

/** How high the floor of a room is at one place, compared with the floor of the building that it is on. */
export type Elevation = { at: Point; elevation: number }

/** A room without `parts` is a point, such as an entrance. */
export type Room = Area & {
  /** `''` for a room without a name. */
  name: string
  /** The name in other languages, by language tag. */
  names: Map<string, string>
  /**
   * The pieces of the name, if the file says with `{wrap}` where a line of it can end. Together, they are the name.
   */
  wrap?: string[]
  /** The same for `names`, by language tag, only with the names that have such places. */
  wraps?: Map<string, string[]>
  id?: string
  kinds: string[]
  alt?: string
  /** `alt` in other languages, by language tag. */
  alts: Map<string, string>
  alias: string[]
  /** The codes of the warnings that are intended. They do not apply to `rooms`. */
  allow: string[]
  /**
   * - `['none']`: a way can start or end in this room, but not go through it.
   * - `['up']` or `['down']`: it leads to the same room on a higher or a lower floor, such as an escalator.
   * - `['up', 'down']`: it leads to both, such as stairs. The order is always this one.
   */
  pass: ('none' | 'up' | 'down')[]
  link?: Link
  /** Empty if the file does not say it. If there are several, the elevation changes evenly from each place to the next. */
  elevations: Elevation[]
  /** A rectangle for the name, if the file says where it goes. */
  namePlace?: Path
  at: Point
  /** For a point, the places that it is in or next to. Empty for other rooms. */
  between: Place[]
  rooms: Room[]
  doors: Opening[]
  windows: Opening[]
  /** CSS for this room and everything in it. */
  styles: Style[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

export type Floor = {
  label: string
  /** Orders the floors. A higher floor has a larger number. */
  level: number
  name?: string
  /** The name in other languages, by language tag. */
  names: Map<string, string>
  /**
   * The pieces of the name, if the file says with `{wrap}` where a line of it can end. Together, they are the name.
   */
  wrap?: string[]
  /** The same for `names`, by language tag, only with the names that have such places. */
  wraps?: Map<string, string[]>
  /** The shape of the floor itself. Outlines that overlap form one shape. */
  outlines: Outline[]
  rooms: Room[]
  doors: Opening[]
  windows: Opening[]
  /** CSS for this floor only. */
  styles: Style[]
  custom: Map<string, string | number>
  /** The path of the file with the contents of the floor, if it has one of its own. The lines of the rooms, doors, and shapes on the floor are lines of this file. */
  file?: string
  /** The line of the `floor` statement. */
  line: number
}

/** A room on a route: the index of its floor, and the way to it as in {@link Place}. */
export type Stop = { floor: number; room: number[] }

/** A route that the author recommends, such as a tour. The way between two stops is not part of it. */
export type Route = {
  name: string
  /** The name in other languages, by language tag. */
  names: Map<string, string>
  /**
   * The pieces of the name, if the file says with `{wrap}` where a line of it can end. Together, they are the name.
   */
  wrap?: string[]
  /** The same for `names`, by language tag, only with the names that have such places. */
  wraps?: Map<string, string[]>
  /** At least two. */
  stops: Stop[]
  kinds: string[]
  alt?: string
  /** `alt` in other languages, by language tag. */
  alts: Map<string, string>
  /** The codes of the warnings that are intended. */
  allow: string[]
  /** The keys that start with `x-`. */
  custom: Map<string, string | number>
  line: number
}

/** CSS for programs that draw the building, either as text or as the path of a file. The parser does not check it. */
export type Style = {
  /** The line of the `style` statement. */
  line: number
} & (
  | { css: string }
  | {
      /** Relative to the file of the building. The parser does not open it, so it may not exist. */
      file: string
    }
)

export type Building = {
  /** The language tag of all names and texts without one of their own. */
  language?: string
  name?: string
  /** The name in other languages, by language tag. */
  names: Map<string, string>
  /** The length of 1 in meters. Without it, the file only gives proportions. */
  unit?: number
  /** CSS for all floors. Where two of them disagree, the later one counts, as in CSS. */
  styles: Style[]
  floors: Floor[]
  routes: Route[]
  custom: Map<string, string | number>
}
