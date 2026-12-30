import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  check,
  draw,
  LayiaError,
  listFiles,
  parse,
  type Warning,
  wrapFloorFile,
  wrappedFloor,
} from 'layia'

/** An element of HTML, in the form that both plugins can use. */
export type Element = {
  type: 'element'
  tagName: 'div' | 'figure' | 'img' | 'figcaption'
  properties: Record<string, string>
  children: (Element | { type: 'text'; value: string })[]
}

/** A mistake in a block. Line 1 is the first one of the map, and line 0 is the fence above it. */
export class BlockError extends Error {
  override name = 'BlockError'
  readonly line: number

  constructor(line: number, message: string) {
    super(message)
    this.line = line
  }
}

const quotedText = /"[^"]*"/g

/** Returns whether a code block becomes a drawing. With `code` after the language, it stays as it is. */
export const isDrawn = (language: string, meta: string) =>
  language === 'layia' && !/(?:^|\s)code(?:\s|$)/.test(meta.replace(quotedText, ''))

const readOptions = (meta: string) => ({
  floor: /(?:^|\s)floor=(\S+)/.exec(meta.replace(quotedText, ''))?.[1],
  alt: /(?:^|\s)alt="([^"]*)"/.exec(meta)?.[1],
})

const withoutLine = (message: string) => message.replace(/^line .*?: /, '')

const placeOf = ({
  file,
  line,
  message,
}: Pick<Warning, 'line' | 'message'> & {
  file?: string | undefined
}) =>
  file === undefined || file === wrappedFloor
    ? { line, message: withoutLine(message) }
    : { line: 0, message: `${file}:${line}: ${withoutLine(message)}` }

// The specification makes other encodings an error.
const decoder = new TextDecoder('utf-8', { fatal: true })

const readSources = (code: string, folder: string) => {
  const wrapped = wrapFloorFile(code)
  if (wrapped) return { ...wrapped, isFloor: true }
  const files = new Map(
    listFiles(code).map((file) => {
      try {
        return [file, decoder.decode(readFileSync(resolve(folder, file)))] as const
      } catch {
        throw new BlockError(0, `${file} cannot be read`)
      }
    }),
  )
  return { source: code, files, isFloor: false }
}

const element = (
  tagName: Element['tagName'],
  properties: Element['properties'],
  children: Element['children'] = [],
): Element => ({ type: 'element', tagName, properties, children })

/**
 * Draws the map in a code block as one image for each floor.
 *
 * The images are not part of the page, so the CSS of a map cannot change the page or load anything from the network.
 */
export const drawBlock = (code: string, meta: string, folder: string) => {
  const { floor, alt } = readOptions(meta)
  try {
    const { source, files, isFloor } = readSources(code, folder)
    const drawings = draw(source, files).filter(
      ({ label }) => floor === undefined || label === floor,
    )
    if (floor !== undefined && drawings.length === 0) {
      throw new BlockError(0, `there is no floor ${floor}`)
    }

    const building = parse(source, files)
    const roomNames = building.floors[0]?.rooms.flatMap(({ name }) => name || [])
    const describe = (nameOfFloor: string) =>
      isFloor
        ? (roomNames?.join(', ') ?? '')
        : [building.name, nameOfFloor].filter(Boolean).join(', ')

    const figures = drawings.map(({ label, name = label, svg }) => {
      const src = `data:image/svg+xml,${encodeURIComponent(svg)}`
      const image = element('img', { src, alt: alt ?? describe(name) })
      const caption = element('figcaption', {}, [{ type: 'text', value: name }])
      return element('figure', {}, drawings.length > 1 ? [image, caption] : [image])
    })
    return {
      element: element('div', { class: 'layia' }, figures),
      warnings: check(source, files).map(placeOf),
    }
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    const { line, message } = placeOf(error)
    throw new BlockError(line, message)
  }
}
