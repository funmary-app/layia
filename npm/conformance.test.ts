import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Area, Building, Floor, Opening, Path, Room, Route } from './building'
import { check } from './check'
import { LayiaError } from './error'
import { parse } from './parse'

const tests = new URL('../tests/', import.meta.url)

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

const showRoom = (room: Room): unknown => ({
  name: room.name,
  at: room.at,
  ...compact({
    names: entriesOf(room.names),
    id: room.id,
    kinds: room.kinds,
    alt: room.alt,
    alts: entriesOf(room.alts),
    alias: room.alias,
    allow: room.allow,
    pass: room.pass,
    link: room.link,
    elevations: room.elevations,
    between: room.between,
    ...showArea(room),
    rooms: room.rooms.map(showRoom),
    doors: room.doors.map(showOpening),
    windows: room.windows.map(showOpening),
    custom: entriesOf(room.custom),
  }),
})

const showFloor = (floor: Floor) => ({
  label: floor.label,
  level: floor.level,
  ...compact({
    name: floor.name,
    names: entriesOf(floor.names),
    outlines: floor.outlines.map((outline) =>
      compact({ allow: outline.allow, ...showArea(outline) }),
    ),
    rooms: floor.rooms.map(showRoom),
    doors: floor.doors.map(showOpening),
    windows: floor.windows.map(showOpening),
    custom: entriesOf(floor.custom),
  }),
})

const showRoute = (route: Route) => ({
  name: route.name,
  stops: route.stops,
  ...compact({
    names: entriesOf(route.names),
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
    floors: building.floors.map(showFloor),
    routes: building.routes.map(showRoute),
    custom: entriesOf(building.custom),
  })

const byLineAndCode = (a: { line: number; code: string }, b: { line: number; code: string }) =>
  a.line - b.line || a.code.localeCompare(b.code)

const outcomeOf = (source: string, expectsWarnings: boolean) => {
  try {
    return expectsWarnings
      ? {
          warnings: check(source)
            .map(({ line, code }) => ({ line, code }))
            .sort(byLineAndCode),
        }
      : { result: showBuilding(parse(source)) }
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    return { error: { line: error.line } }
  }
}

const withTolerance = (_: string, value: unknown) =>
  typeof value === 'number' ? expect.closeTo(value, 6) : value

describe('conformance tests', () => {
  const inputs = readdirSync(tests, { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.layia'))
    .map((path) => path.replaceAll('\\', '/'))

  it.each(inputs)('%s', (path) => {
    const source = readFileSync(new URL(path, tests), 'utf8')
    const json = readFileSync(new URL(path.replace(/layia$/, 'json'), tests), 'utf8')
    const expected = JSON.parse(json, withTolerance)
    expect(outcomeOf(source, 'warnings' in expected)).toEqual(expected)
  })
})
