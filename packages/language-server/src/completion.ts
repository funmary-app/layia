import { type Scan, scan } from './scan'
import {
  drawingClasses,
  drawingVariables,
  findKindsAndIds,
  findVariables,
  warningCodes,
} from './words'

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

const suggest = (
  type: Suggestion['type'],
  word: string,
  names: Iterable<string>,
  details: Record<string, string> = {},
): Suggestions => ({
  length: word.length,
  items: [...new Set(names)].map((name) => ({
    name,
    type,
    ...(details[name] && { detail: details[name] }),
  })),
})

const nothing: Suggestions = { length: 0, items: [] }

export const isInCss = ({ styles }: Scan, offset: number) =>
  styles.some(({ start, end }) => start <= offset && offset <= end)

/** Suggests what can follow the text before the cursor in a map, outside of its CSS. */
export const completeMap = (found: Scan, before: string): Suggestions => {
  const code = /\ballow:[^{};]*["']([a-z-]*)$/.exec(before)?.[1]
  if (code !== undefined) {
    return suggest('warning', code, Object.keys(warningCodes), warningCodes)
  }
  const { kinds, ids } = findKindsAndIds(found)
  const kind = /\s\.([a-z0-9-]*)$/.exec(before)?.[1]
  if (kind !== undefined) return suggest('kind', kind, kinds)
  const id = /\s[A-Za-z0-9-]*#([a-z0-9-]*)$/.exec(before)?.[1]
  if (id !== undefined) return suggest('id', id, ids)
  return nothing
}

/** Suggests the kinds, IDs, and variables of maps in CSS for them. */
export const completeSelectors = (maps: string[], css: string, before: string): Suggestions => {
  const [, mark = '', word = ''] = before.match(/([.#]|(?<![\w-])(?=--))([\w-]*)$/) ?? []
  if (word.startsWith('--') || /var\(\s*[\w-]*$/.test(before)) {
    const start = before.match(/[\w-]*$/)?.[0] ?? ''
    const names = [...Object.keys(drawingVariables), ...findVariables(css)]
    return suggest('variable', start, names, drawingVariables)
  }
  // A value can contain a color or a decimal number, which start with # and . too.
  const isValue = /^\s*[\w-]+\s*:/.test(before.split(/[{};]/).at(-1) ?? '')
  if (isValue) return nothing
  const words = maps.map((text) => findKindsAndIds(scan(text)))
  if (mark === '.') {
    const names = [...words.flatMap(({ kinds }) => kinds), ...Object.keys(drawingClasses)]
    return suggest('kind', word, names, drawingClasses)
  }
  if (mark === '#') {
    return suggest(
      'id',
      word,
      words.flatMap(({ ids }) => ids),
    )
  }
  return nothing
}

/** Returns the CSS of a map at its original positions, with spaces for everything else. */
export const readCss = (text: string) => {
  let css = ''
  for (const { start, end } of scan(text).styles) {
    css += text.slice(css.length, start).replace(/[^\n]/g, ' ') + text.slice(start, end)
  }
  return css
}
