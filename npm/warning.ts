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
  /** A door or a window is not on a wall. */
  | 'wall-missing'
  /** A door is where more than two places meet. */
  | 'door-unclear'

/** Something in a valid file that is probably a mistake. */
export type Warning = { line: number; code: WarningCode; message: string }
