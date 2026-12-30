import { describe, expect, it } from 'vitest'
import { readTest, tests } from './conformance-tests'
import { draw } from './draw'
import { LayiaError } from './error'
import { parse } from './parse'
import { toPathData } from './path-data'

const roomsOf = (contents: string) => parse(`floor 1 {\n${contents}\n}`).floors[0]?.rooms ?? []

describe('toPathData', () => {
  it.each([
    ['a rectangle', '[A] at 1,2 4x3', 'M1,2L5,2L5,5L1,5Z'],
    ['a circle, with its arcs', '[A] at 0,0 4x4 round', 'M2,0A2,2 0 0 1 2,4A2,2 0 0 1 2,0Z'],
    ['a room with a cut', '[A] at 0,0 8x4 { cut at 6,0 2x2 }', 'M0,0L6,0L6,2L8,2L8,4L0,4Z'],
    ['a room with an add', '[A] at 0,0 2x4 { add at 2,2 2x2 }', 'M0,0L2,0L2,2L4,2L4,4L0,4Z'],
    ['a point', '[A] at 1,1', ''],
  ])('returns the path around %s', (_, room, data) => {
    const [area] = roomsOf(room)
    expect(area && toPathData(area)).toBe(data)
  })

  it('joins areas that overlap', () => {
    const { floors } = parse('floor 1 { outline at 0,0 4x2; outline at 2,0 4x2 }')
    expect(toPathData(floors[0]?.outlines ?? [])).toBe('M0,0L6,0L6,2L0,2Z')
    expect(toPathData([])).toBe('')
  })

  it('returns what a drawing contains, up to the rounding', () => {
    const numbers = (data: string) => data.match(/-?[\d.]+/g)?.map(Number) ?? []
    let compared = 0
    for (const path of tests.filter((path) => path.startsWith('shapes/'))) {
      const source = readTest(path).toString()
      const read = () => {
        try {
          return { building: parse(source), drawings: draw(source) }
        } catch (error) {
          if (!(error instanceof LayiaError)) throw error
          return undefined
        }
      }
      const found = read()
      for (const [index, { outlines }] of found?.building.floors.entries() ?? []) {
        const drawn = /class="layia-outline"[^>]* d="([^"]*)"/.exec(
          found?.drawings[index]?.svg ?? '',
        )?.[1]
        if (drawn === undefined) continue
        const data = toPathData(outlines)
        expect(data.replace(/-?[\d.]+/g, '')).toBe(drawn.replace(/-?[\d.]+/g, ''))
        const expected = numbers(drawn)
        numbers(data).forEach((number, at) => {
          expect(number).toBeCloseTo(expected[at] ?? Number.NaN, 2)
        })
        compared += 1
      }
    }
    expect(compared).toBeGreaterThan(0)
  })
})
