import { describe, expect, it } from 'vitest'
import { check } from './check'
import { draw } from './draw'
import { parse } from './parse'

const tooLong = 'the shapes in this file take too long to check'
const inFloor = (labels: string, statements: string[]) =>
  `format: 0\nfloor ${labels} {\n${statements.join('\n')}\n}`
const times = (count: number, statement: string) => Array.from({ length: count }, () => statement)
const door = 'door at 4,2'

// CI is several times slower than a desktop computer.
const timeout = 30_000

describe('files that would keep a program busy', () => {
  it.each([
    ['circles', [...times(40_000, '[] at 0,0 4x4 round'), door]],
    ['doors', [...times(5_000, '[] at 0,0 4x4'), ...times(5_000, door)]],
  ])(
    'are errors in parse if they have too many %s in one place',
    (_, statements) => {
      expect(() => parse(inFloor('1', statements))).toThrow(tooLong)
    },
    timeout,
  )

  it(
    'are errors in check if they have too many rooms in one place',
    () => {
      expect(() => check(inFloor('1', times(40_000, '[] at 0,0 4x4')))).toThrow(tooLong)
    },
    timeout,
  )

  it(
    'are errors in draw if they have too many shapes in one place',
    () => {
      const shapes = times(20_000, 'add at 0,0 4x4 round').join('\n')
      expect(() => draw(inFloor('1', [`[] at 0,0 4x4 {\n${shapes}\n}`]))).toThrow(tooLong)
    },
    timeout,
  )

  it.each([
    ['floors', 'format: 0\nfloor 1..99999'],
    [
      'copies of the CSS',
      `format: 0\nstyle {\n${times(20_000, '.hall { fill: gold }').join('\n')}\n}\nfloor 1..500`,
    ],
  ])(
    'are errors in draw if they have too many %s',
    (_, source) => {
      expect(check(source)).toEqual([])
      expect(() => draw(source)).toThrow('the drawings of this file are too large')
    },
    timeout,
  )

  it('do not include a route with many stops in a tall building', () => {
    const stops = Array.from({ length: 40_000 }, (_, index) => `${45_000 - (index % 2)}#a`)
    const source = `${inFloor('1..45000', ['[A] #a at 0,0 1x1'])}\nroute [Tour] ${stops.join(' ')}`
    expect(parse(source).routes[0]?.stops).toHaveLength(40_000)
  }, 5_000)

  it(
    'do not include a tower with many columns',
    () => {
      const columns = Array.from({ length: 110 }, (_, index) => `[] at ${index * 2},0 1x1 round`)
      const room = '[Lobby] at 0,9 4x4 { door at 4,2 }'
      const source = inFloor('1..100', [...columns, room])
      expect(check(source)).toEqual([])
      expect(draw(source)).toHaveLength(100)
    },
    timeout,
  )
})
