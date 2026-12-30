import { expect, it } from 'vitest'
import { toCode } from './to-code'

const evaluate = (code: string): unknown => new Function(`return ${code}`)()

it('keeps every kind of value in a building', () => {
  const value = {
    names: new Map([['ja', '図書館 "本館"\n\u2028']]),
    nested: new Map([['a', new Map([['b', [1, -0, 1.5, 1e21]]])]]),
    missing: undefined,
    flags: [true, false, null],
  }
  expect(evaluate(toCode(value))).toStrictEqual(value)
})

it('writes a key named __proto__ as an ordinary key', () => {
  const value = JSON.parse('{"__proto__":{"a":1}}')
  expect(Object.keys(evaluate(toCode(value)) as object)).toEqual(['__proto__'])
})

it.each([
  ['a function', () => 1],
  ['a Date', new Date(0)],
  ['a Set', new Set()],
])('refuses %s instead of losing it', (_, value) => {
  expect(() => toCode({ value })).toThrow(TypeError)
})
