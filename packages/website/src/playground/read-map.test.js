import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { formatMap, readMap } from './read-map'

describe('readMap', () => {
  it('returns the drawings and the warnings', () => {
    const { floors, problems } = readMap('floor 1 {\n  [A] at 0,0 4x3\n  [B] at 1,0 4x3\n}')
    expect(floors).toMatchObject([{ label: '1', svg: expect.stringContaining('<svg') }])
    expect(problems).toEqual([
      { severity: 'warning', line: 3, message: expect.not.stringMatching(/^line/) },
    ])
  })

  it('returns an error with its line, and no drawings', () => {
    const { floors, problems } = readMap('floor 1 {\n  [A] at\n}')
    expect(floors).toBeUndefined()
    expect(problems).toEqual([
      { severity: 'error', line: 2, message: expect.not.stringMatching(/^line/) },
    ])
  })
})

describe('formatMap', () => {
  it('returns the text in the canonical style, or nothing if it cannot be read', () => {
    expect(formatMap('floor 1{}')).toBe('floor 1\n')
    expect(formatMap('floor 1 {')).toBeUndefined()
  })
})

describe('the examples', () => {
  const folder = new URL('../../../../examples/', import.meta.url)
  it.each(readdirSync(folder).filter((name) => name.endsWith('.layia')))(
    '%s has no problems and is formatted',
    (name) => {
      const text = readFileSync(new URL(name, folder), 'utf8')
      expect(readMap(text).problems).toEqual([])
      expect(formatMap(text)).toBe(text)
    },
  )
})
