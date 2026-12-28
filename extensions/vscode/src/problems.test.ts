import { describe, expect, it } from 'vitest'
import { findProblems } from './problems'

const reader = (files: Record<string, string>) => async (path: string) => files[path]
const overlap = '[A] at 0,0 4x4\n[B] at 3,0 4x4'

describe('findProblems', () => {
  it('returns errors without a code and warnings with one', async () => {
    expect(await findProblems('format: 0\nfloor', reader({}))).toEqual([
      { line: 2, message: expect.not.stringMatching(/^line/) },
    ])
    expect(await findProblems(`format: 0\nfloor 1 {\n${overlap}\n}`, reader({}))).toEqual([
      { line: 4, code: 'rooms-overlap', message: expect.any(String) },
    ])
  })

  it('names the file of a floor with a problem', async () => {
    const source = 'format: 0\nfloor 1 from "1.layia"'
    expect(await findProblems(source, reader({ '1.layia': `format: 0\n${overlap}` }))).toEqual([
      { file: '1.layia', line: 3, code: 'rooms-overlap', message: expect.any(String) },
    ])
    expect(await findProblems(source, reader({ '1.layia': 'format: 0\n[A] at 0' }))).toEqual([
      { file: '1.layia', line: 2, message: expect.any(String) },
    ])
  })

  it('reports the line that names a missing file', async () => {
    const source = 'format: 0\nstyle from "map.css"\nfloor 1'
    expect(await findProblems(source, reader({}))).toEqual([
      { line: 2, message: '"map.css" cannot be read' },
    ])
    expect(await findProblems(source, reader({ 'map.css': '' }))).toEqual([])
    expect(await findProblems('format: 0\nfloor 1 from "1.layia"', reader({}))).toEqual([
      { line: 2, message: expect.stringContaining('1.layia') },
    ])
  })

  it('checks the file of a floor on its own', async () => {
    expect(await findProblems(`format: 0\n${overlap}`, reader({}))).toEqual([
      { line: 3, code: 'rooms-overlap', message: expect.any(String) },
    ])
    expect(await findProblems('format: 0\n[A] at 0,0 4x4\n[B] at 0', reader({}))).toEqual([
      { line: 3, message: expect.any(String) },
    ])
  })
})
