import * as editor from '../../../_build/js/release/build/editor/js/js.js'

export type Suggestion = {
  name: string
  type: 'kind' | 'id' | 'variable' | 'warning'
  detail?: string
}

export type Suggestions = {
  /** How many characters before the cursor the names replace. */
  length: number
  items: Suggestion[]
}

export const isInCss: (text: string, offset: number) => boolean = editor.isInCss

/** Suggests what can follow `before`, the text of a line up to the cursor in a map, outside of its CSS. */
export const completeMap: (text: string, before: string) => Suggestions = editor.completeMap

/** Suggests the kinds, IDs, and variables of maps in CSS for them. */
export const completeSelectors: (maps: string[], css: string, before: string) => Suggestions =
  editor.completeSelectors

/** Returns the CSS of a map at its original positions, with spaces for everything else. */
export const readCss: (text: string) => string = editor.readCss
