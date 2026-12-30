export type WarningCode =
  /** Two rooms in the same block share a place. */
  | 'rooms-overlap'
  /** A room is not completely inside the room that contains it. */
  | 'room-outside'
  /** A `cut` removes nothing. */
  | 'cut-misses'
  /** An `add` does not touch the rest of its room or outline. */
  | 'add-apart'
  /** The sides of a polygon cross each other. */
  | 'sides-cross'
  /** The sides of a polygon surround nothing, or `cut` statements remove a whole room or outline. */
  | 'shape-empty'
  /** A door or a window is not on a wall. */
  | 'wall-missing'
  /** It is unclear what a door connects, or in which direction. */
  | 'door-unclear'
  /** There is no way from one stop of a route to the next. */
  | 'route-broken'

/** Something in a valid file that is probably a mistake. */
export type Warning = {
  /** The path of the file of a floor. Missing for the file of the building. */
  file?: string
  line: number
  code: WarningCode
  message: string
}
