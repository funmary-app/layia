import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { draw } from '../../../npm'
import { scan } from './scan'
import { drawingClasses, drawingVariables, findKindsAndIds, findVariables } from './words'

it('finds the kinds and IDs in a file with mistakes', () => {
  const text =
    'floor 1 {\n[A.x] #a at 1.5,0 4x4 .hall .quiet { [B] #b at 0 .hall }\nroute [R] 1#a #b'
  expect(findKindsAndIds(scan(text))).toEqual({ kinds: ['hall', 'quiet'], ids: ['a', 'b'] })
})

it('finds the variables that CSS gives a value to', () => {
  const css = '.layia { --layia-room: red; --accent : blue }\n.a--b:hover { fill: var(--other) }'
  expect(findVariables(css)).toEqual(['--layia-room', '--accent'])
})

it('knows the classes and variables of a drawing, as the specification lists them', () => {
  const specification = readFileSync('spec/en/layia.md', 'utf8')
  const listed = specification.match(/`(?:\.layia[a-z-]*|--layia-[a-z]+)`/g) ?? []
  expect(new Set(listed)).toEqual(
    new Set([
      ...Object.keys(drawingClasses).map((name) => `\`.${name}\``),
      ...Object.keys(drawingVariables).map((name) => `\`${name}\``),
    ]),
  )
  const svg = draw('format: 0\nfloor 1')[0]?.svg ?? ''
  expect(findVariables(svg)).toEqual(Object.keys(drawingVariables))
})
