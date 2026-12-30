import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { draw, parse } from 'layia'
import { checkSources, type Problem, toProblem } from '../../language-server/src/problems'
import { decodeUtf8, readSourcesSync } from '../../language-server/src/sources'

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

const placeOf = ({ file, line, message }: Problem) =>
  file === undefined ? { line, message } : { line: 0, message: `${file}:${line}: ${message}` }

const readFrom = (folder: string) => (file: string) => {
  try {
    return decodeUtf8(readFileSync(resolve(folder, file)))
  } catch {
    throw new BlockError(0, `${file} cannot be read`)
  }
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
    const sources = readSourcesSync(code, readFrom(folder))
    const { source, files, isFloorFile } = sources
    const drawings = draw(source, files).filter(
      ({ label }) => floor === undefined || label === floor,
    )
    if (floor !== undefined && drawings.length === 0) {
      throw new BlockError(0, `there is no floor ${floor}`)
    }

    const building = parse(source, files)
    const roomNames = building.floors[0]?.rooms.flatMap(({ name }) => name || [])
    const describe = (nameOfFloor: string) =>
      isFloorFile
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
      warnings: checkSources(sources).map(placeOf),
    }
  } catch (error) {
    const { line, message } = placeOf(toProblem(error))
    throw new BlockError(line, message)
  }
}
