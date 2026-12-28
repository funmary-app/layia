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

/** Something in a valid file that is probably a mistake. */
export type Warning = { line: number; code: WarningCode; message: string }
