import { describe, expect, it } from 'vitest'
import type { Area, Building, Floor, Opening, Path, Room, Route, Style } from './building'
import { check } from './check'
import { floorFiles, readFilesOf, readResult, readTest, tests } from './conformance-tests'
import { LayiaError } from './error'
import { parse } from './parse'

/** Leaves out what a file does not say, as the expected results do. */
const compact = (entries: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(entries).filter(
      ([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0),
    ),
  )

const entriesOf = (map: Map<string, string | number>) =>
  map.size > 0 ? Object.fromEntries(map) : undefined

const showPath = ({ start, sides }: Path) => [
  start,
  ...sides.map(({ to, arc }) =>
    arc ? { arc: arc.radii, turn: arc.turn, clockwise: arc.clockwise, to } : to,
  ),
]

const showArea = ({ parts, cuts }: Area) => ({
  parts: parts.map(showPath),
  cuts: cuts.map(showPath),
})

const showOpening = (opening: Opening) => ({
  at: opening.at,
  ...compact({
    to: opening.to,
    kinds: opening.kinds,
    alt: opening.alt,
    alts: entriesOf(opening.alts),
    allow: opening.allow,
    pass: opening.pass,
    between: opening.between,
    custom: entriesOf(opening.custom),
  }),
})

const showStyle = ({ line: _, ...source }: Style) => source

const showRoom = (room: Room): unknown => ({
  name: room.name,
  at: room.at,
  ...compact({
    names: entriesOf(room.names),
    wrap: room.wrap,
    wraps: room.wraps && Object.fromEntries(room.wraps),
    id: room.id,
    kinds: room.kinds,
    alt: room.alt,
    alts: entriesOf(room.alts),
    alias: room.alias,
    allow: room.allow,
    pass: room.pass,
    link: room.link,
    elevations: room.elevations,
    namePlace: room.namePlace && showPath(room.namePlace),
    between: room.between,
    ...showArea(room),
    rooms: room.rooms.map(showRoom),
    doors: room.doors.map(showOpening),
    windows: room.windows.map(showOpening),
    styles: room.styles.map(showStyle),
    custom: entriesOf(room.custom),
  }),
})

const showFloor = (floor: Floor) => ({
  label: floor.label,
  level: floor.level,
  ...compact({
    name: floor.name,
    names: entriesOf(floor.names),
    wrap: floor.wrap,
    wraps: floor.wraps && Object.fromEntries(floor.wraps),
    outlines: floor.outlines.map((outline) =>
      compact({ allow: outline.allow, ...showArea(outline) }),
    ),
    rooms: floor.rooms.map(showRoom),
    doors: floor.doors.map(showOpening),
    windows: floor.windows.map(showOpening),
    styles: floor.styles.map(showStyle),
    custom: entriesOf(floor.custom),
    file: floor.file,
  }),
})

const showRoute = (route: Route) => ({
  name: route.name,
  stops: route.stops,
  ...compact({
    names: entriesOf(route.names),
    wrap: route.wrap,
    wraps: route.wraps && Object.fromEntries(route.wraps),
    kinds: route.kinds,
    alt: route.alt,
    alts: entriesOf(route.alts),
    allow: route.allow,
    custom: entriesOf(route.custom),
  }),
})

const showBuilding = (building: Building) =>
  compact({
    language: building.language,
    building: building.name,
    names: entriesOf(building.names),
    unit: building.unit,
    styles: building.styles.map(showStyle),
    floors: building.floors.map(showFloor),
    routes: building.routes.map(showRoute),
    custom: entriesOf(building.custom),
  })

type Position = { file?: string; line: number; code: string }

const byPosition = (a: Position, b: Position) =>
  (a.file ?? '').localeCompare(b.file ?? '') || a.line - b.line || a.code.localeCompare(b.code)

const outcomeOf = (path: string, expectsWarnings: boolean) => {
  const source = readTest(path).toString('utf8')
  const files = new Map(readFilesOf(path).map(({ file, text }) => [file, text.toString('utf8')]))
  try {
    return expectsWarnings
      ? {
          warnings: check(source, files)
            .map(({ file, line, code }) => ({ ...compact({ file }), line, code }))
            .sort(byPosition),
        }
      : { result: showBuilding(parse(source, files)) }
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    return { error: { ...compact({ file: error.file }), line: error.line } }
  }
}

const withTolerance = (_: string, value: unknown) =>
  typeof value === 'number' ? expect.closeTo(value, 6) : value

describe('conformance tests', () => {
  it.each(tests)('%s', (path) => {
    const expected = JSON.parse(readResult(path), withTolerance)
    expect(outcomeOf(path, 'warnings' in expected)).toEqual(expected)
  })

  it('use every file without a result', () => {
    const used = new Set(tests.flatMap(readFilesOf).map(({ path }) => path))
    expect(floorFiles.filter((path) => !used.has(path))).toEqual([])
  })
})
