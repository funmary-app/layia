import { scan as scanText } from '../../../_build/js/release/build/editor/js/js.js'

/** A part of the text, from `start` to before `end`. */
export type Range = { start: number; end: number }

export type Scan = {
  /** The CSS between the braces of each `style`. */
  styles: Range[]
  /** Every other block, with its braces. */
  blocks: Range[]
  /** The text with everything but words replaced by spaces: names, strings, comments, and CSS. */
  words: string
}

/** Finds the parts of a file without reading its statements, so that it also works while someone is typing. */
export const scan: (text: string) => Scan = scanText
