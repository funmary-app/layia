import { draw as drawToOutcome } from '../_build/js/release/build/js/js.js'
import { LayiaError, type Mistake } from './error'

/** The map of one floor. */
export type Drawing = {
  /** The label of the floor. */
  label: string
  name?: string
  /** An SVG document with the CSS of the file in it. */
  svg: string
}

type Outcome = { drawings: Drawing[] } | { error: Mistake }

/**
 * Draws a map of each floor, in the order of the file.
 *
 * `files` has the texts of the files of floors and of the CSS files. {@link listFiles} returns their paths, which are the keys.
 *
 * The SVG contains the CSS of the file as it is, and CSS can load images from the network. Show maps from people you do not trust in an `<img>` element, where a browser loads nothing else.
 *
 * Throws a {@link LayiaError} if a file has a mistake or a CSS file is missing.
 *
 * @example
 * const [ground] = draw('format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}')
 * writeFileSync('ground.svg', ground.svg)
 */
export const draw = (source: string, files: ReadonlyMap<string, string> = new Map()) => {
  const outcome: Outcome = drawToOutcome(source, [...files.keys()], [...files.values()])
  if ('error' in outcome) throw new LayiaError(outcome.error)
  return outcome.drawings
}
