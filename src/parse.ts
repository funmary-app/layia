import type { Building, Floor, Path, Point, Room } from './building'
import { createElements } from './elements'
import { fail } from './error'
import { NUMBER, readNumber, readString, readStrings, takeProperties, toNumber } from './property'
import { lineAt, readStatements, type Statement } from './statement'
import { resolveName } from './text'

const FORMAT = 0
const LEADING_FORMAT = /^\uFEFF?(?:[ \t\r\n]|\/\/[^\n]*\n)*format:[ \t]*([0-9]+)/
const LABEL = /^[A-Za-z0-9-]+$/
const PAIR = new RegExp(`^(${NUMBER}),(${NUMBER})$`)
const SIZE = new RegExp(`^(${NUMBER})x(${NUMBER})$`)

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
  return { name: known.building, floors, custom }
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
  const ids = new Set<string>()
  return { label, name, rooms: others.map((room) => readRoom(room, [0, 0], ids)), custom, line }
}

const readRoom = (statement: Statement, [originX, originY]: Point, ids: Set<string>): Room => {
  const { line, block = [] } = statement
  const elements = createElements(statement, '[NAME] #ID at X,Y WIDTHxHEIGHT .KIND')
  const written = elements.takeName() ?? fail(line, 'a room starts with its name, such as [Lobby]')
  const id = elements.takeWord(/^#([a-z][a-z0-9-]*)$/)?.[1]
  elements.requireWord(/^at$/, 'the position of the room, such as at 0,0')
  const [, x, y] = elements.requireWord(PAIR, 'a position without spaces after at, such as at 0,0')
  const at: Point = [originX + toNumber(x), originY + toNumber(y)]
  const size = elements.takeWord(SIZE)
  const kinds = [...takeKinds(elements, line)]
  elements.finish()

  if (id !== undefined) {
    if (ids.has(id)) fail(line, `#${id} is already used on this floor`)
    ids.add(id)
  }
  const { known, custom, others } = takeProperties(block, 'room', {
    alt: readString,
    alias: readStrings,
  })
  if (!size && others[0]) fail(others[0].line, 'a point cannot contain rooms; give it a size')
  return {
    name: resolveName(written, line),
    id,
    kinds,
    alt: known.alt,
    alias: known.alias ?? [],
    at,
    parts: size ? [rectangle(at, toNumber(size[1]), toNumber(size[2]), line)] : [],
    rooms: others.map((room) => readRoom(room, at, ids)),
    custom,
    line,
  }
}

function* takeKinds({ takeWord }: ReturnType<typeof createElements>, line: number) {
  const seen = new Set<string>()
  for (;;) {
    const kind = takeWord(/^\.([a-z][a-z0-9-]*)$/)?.[1]
    if (kind === undefined) return
    if (seen.has(kind)) fail(line, `.${kind} appears twice`)
    seen.add(kind)
    yield kind
  }
}

const rectangle = ([x, y]: Point, width: number, height: number, line: number): Path => {
  if (width <= 0 || height <= 0) fail(line, 'the width and the height must be greater than 0')
  return {
    start: [x, y],
    sides: [{ to: [x + width, y] }, { to: [x + width, y + height] }, { to: [x, y + height] }],
  }
}
