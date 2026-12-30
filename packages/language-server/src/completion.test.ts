import { readFileSync } from 'node:fs'
import { draw } from 'layia'
import { describe, expect, it } from 'vitest'
import { completeMap, completeSelectors } from './completion'

const namesOf = ({ items }: ReturnType<typeof completeMap>) => items.map(({ name }) => name)

describe('completeMap', () => {
  const text =
    'floor 1 {\n[A.x] #a at 1.5,0 4x4 .hall .quiet { [B] #b at 0 .hall }\nroute [R] 1#a #b'

  it('suggests the kinds and IDs in a file with mistakes', () => {
    expect(namesOf(completeMap(text, '[C] .'))).toEqual(['hall', 'quiet'])
    expect(namesOf(completeMap(text, 'route [R] 1#'))).toEqual(['a', 'b'])
  })

  it('replaces the part of the name before the cursor', () => {
    expect(completeMap(text, '[C] .ha').length).toBe(2)
    expect(completeMap(text, '[C] { allow: "cut-').length).toBe(4)
  })

  it('suggests nothing in a position or after the end of allow', () => {
    expect(namesOf(completeMap(text, '[C] at 1.'))).toEqual([])
    expect(namesOf(completeMap(text, '[C] { allow: "cut-misses"; alt: "'))).toEqual([])
  })
})

describe('completeSelectors', () => {
  it('suggests the variables that CSS gives a value to', () => {
    const css = '.layia { --layia-room: red; --accent : blue }\n.a--b:hover { fill: var(--other) }'
    const names = namesOf(completeSelectors([], css, 'fill: var('))
    expect(names).toContain('--accent')
    expect(names).not.toContain('--other')
    expect(names).not.toContain('--b')
    expect(new Set(names).size).toBe(names.length)
  })

  it('does not take a color or a number for a selector', () => {
    const map = '[A] #abc .hall'
    expect(namesOf(completeSelectors([map], '', '.hall, #'))).toEqual(['abc'])
    expect(namesOf(completeSelectors([map], '', '.hall { fill: #'))).toEqual([])
    expect(namesOf(completeSelectors([map], '', '  opacity: .'))).toEqual([])
  })

  it('knows the classes and variables of a drawing, as the specification lists them', () => {
    const specification = readFileSync('docs/spec/en/layia.md', 'utf8')
    const listed = specification.match(/`(?:\.layia[a-z-]*|--layia-[a-z]+)`/g) ?? []
    const variables = namesOf(completeSelectors([], '', '--'))
    expect(new Set(listed)).toEqual(
      new Set([
        ...namesOf(completeSelectors([], '', '.')).map((name) => `\`.${name}\``),
        ...variables.map((name) => `\`${name}\``),
      ]),
    )
    const svg = draw('floor 1')[0]?.svg ?? ''
    expect(namesOf(completeSelectors([], svg, '--'))).toEqual(variables)
    for (const name of variables) expect(svg).toContain(`${name}:`)
  })
})
