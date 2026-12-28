import type { Area, Building, Floor, Outline, Room } from './building'
import { createElements, type Elements } from './elements'
import { fail } from './error'
import type { Frame } from './geometry'
import { readLength, readNumber, readString, readStrings, takeProperties } from './property'
import { takePlace, takeShape } from './shape'
import { lineAt, readStatements, type Statement } from './statement'
import { resolveName } from './text'

const FORMAT = 0
const LEADING_FORMAT = /^\uFEFF?(?:[ \t\r\n]|\/\/[^\n]*\n)*format:[ \t]*([0-9]+)/
const LABEL = /^[A-Za-z0-9-]+$/
const FLOOR_FRAME: Frame = { origin: [0, 0], turn: 0 }

const isWord = (statement: Statement | undefined, pattern: RegExp) =>
  statement?.tokens[0].type === 'word' && pattern.test(statement.tokens[0].text)

const checkFormat = (source: string) => {
  // The rest of a file in another version may not even be readable, so this comes first.
  const written = LEADING_FORMAT.exec(source)
  if (written && Number(written[1]) !== FORMAT) {
    fail(
      lineAt(source, written[0].length),
      `format ${written[1]} is not supported; this parser reads format ${FORMAT}`,
    )
  }
}

/**
 * Reads the text of a `.layia` file.
 *
 * Throws a {@link LayiaError} with the number of the line for the first mistake that it finds.
 *
 * @example
 * const building = parse('format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}')
 * building.floors[0].rooms[0].name // 'Lobby'
 */
export const parse = (source: string): Building => {
  checkFormat(source)
  const statements = readStatements(source)
  if (!isWord(statements[0], /^format:/)) {
    fail(statements[0]?.line ?? 1, `start the file with format: ${FORMAT}`)
  }
  const { known, custom, others } = takeProperties(statements, 'file', {
    format: readNumber,
    building: readString,
    unit: readLength,
  })
  if (known.format !== FORMAT) fail(statements[0].line, `write format: ${FORMAT}`)

  const floors: Floor[] = []
  for (const statement of others) {
    const floor = readFloor(statement)
    if (floors.some(({ label }) => label === floor.label)) {
      fail(floor.line, `floor ${floor.label} appears twice`)
    }
    floors.push(floor)
  }
  return { name: known.building, unit: known.unit, floors, custom }
}

const readFloor = (statement: Statement): Floor => {
  const { line, block = [] } = statement
  const elements = createElements(statement, 'floor LABEL [NAME]')
  if (!elements.takeWord(/^floor$/)) fail(line, 'only properties and floors can be written here')
  const [label] = elements.requireWord(LABEL, 'a label after floor, such as floor 1 or floor B1')
  const written = elements.takeName()
  elements.finish()
  const name = written === undefined ? undefined : resolveName(written, line)
  if (name === '') fail(line, 'the name of a floor cannot be empty')

  const { custom, others } = takeProperties(block, 'floor', {})
  const outlines: Outline[] = []
  const rooms: Room[] = []
  const ids = new Set<string>()
  for (const inner of others) {
    if (isWord(inner, /^outline$/)) outlines.push(readOutline(inner))
    else rooms.push(readRoom(inner, FLOOR_FRAME, ids))
  }
  return { label, name, outlines, rooms, custom, line }
}

const readOutline = (statement: Statement): Outline => {
  const { line, block = [] } = statement
  const { frame, path } = readPiece(statement)
  const area: Area = { parts: [path], cuts: [] }
  for (const inner of block) {
    if (!isWord(inner, /^(add|cut)$/)) fail(inner.line, 'an outline can only contain add and cut')
    addPiece(area, inner, frame)
  }
  return { ...area, line }
}

/** Reads the position and the shape of an `outline`, an `add`, or a `cut`. */
const readPiece = (statement: Statement, outer = FLOOR_FRAME) => {
  const { line, tokens } = statement
  const elements = createElements(statement, `${tokens[0].text} at X,Y turn ANGLE SHAPE`)
  elements.takeWord(/./)
  const { frame } = takePlace(elements, outer)
  const path = takeShape(elements, frame, line)
  elements.finish()
  return { frame, path: path ?? fail(line, `${tokens[0].text} needs a shape, such as 4x3`) }
}

const addPiece = ({ parts, cuts }: Area, statement: Statement, outer: Frame) => {
  const [{ text }] = statement.tokens
  if (statement.block) fail(statement.line, `${text} cannot have a block`)
  const { path } = readPiece(statement, outer)
  if (text === 'add') parts.push(path)
  else cuts.push(path)
}

const readRoom = (statement: Statement, outer: Frame, ids: Set<string>): Room => {
  const { line, block = [] } = statement
  const elements = createElements(statement, '[NAME] #ID at X,Y turn ANGLE SHAPE .KIND')
  const written = elements.takeName() ?? fail(line, 'a room starts with its name, such as [Lobby]')
  const id = elements.takeWord(/^#([a-z][a-z0-9-]*)$/)?.[1]
  const { frame, turned } = takePlace(elements, outer)
  const path = takeShape(elements, frame, line)
  const kinds = [...takeKinds(elements, line)]
  elements.finish()
  if (turned && !path) fail(line, 'a point cannot be turned; give it a shape')

  if (id !== undefined) {
    if (ids.has(id)) fail(line, `#${id} is already used on this floor`)
    ids.add(id)
  }
  const { known, custom, others } = takeProperties(block, 'room', {
    alt: readString,
    alias: readStrings,
  })
  if (!path && others[0]) fail(others[0].line, 'a point cannot contain anything; give it a shape')
  const area: Area = { parts: path ? [path] : [], cuts: [] }
  const rooms: Room[] = []
  for (const inner of others) {
    if (isWord(inner, /^(add|cut)$/)) addPiece(area, inner, frame)
    else rooms.push(readRoom(inner, frame, ids))
  }
  return {
    name: resolveName(written, line),
    id,
    kinds,
    alt: known.alt,
    alias: known.alias ?? [],
    at: frame.origin,
    ...area,
    rooms,
    custom,
    line,
  }
}

function* takeKinds({ takeWord }: Elements, line: number) {
  const seen = new Set<string>()
  for (;;) {
    const kind = takeWord(/^\.([a-z][a-z0-9-]*)$/)?.[1]
    if (kind === undefined) return
    if (seen.has(kind)) fail(line, `.${kind} appears twice`)
    seen.add(kind)
    yield kind
  }
}
