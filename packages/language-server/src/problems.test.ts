import { describe, expect, it } from 'vitest'
import { findProblems } from './problems'

const reader = (files: Record<string, string>) => async (path: string) => files[path]
const overlap = '[A] at 0,0 4x4\n[B] at 3,0 4x4'

describe('findProblems', () => {
  it('returns errors without a code and warnings with one', async () => {
    expect(await findProblems('floor', reader({}))).toEqual([
      { line: 1, message: expect.not.stringMatching(/^line/) },
    ])
    expect(await findProblems(`floor 1 {\n${overlap}\n}`, reader({}))).toEqual([
      { line: 3, code: 'rooms-overlap', message: expect.any(String) },
    ])
  })

  it('names the file of a floor with a problem', async () => {
    const source = 'floor 1 from "1.layia"'
    expect(await findProblems(source, reader({ '1.layia': overlap }))).toEqual([
      { file: '1.layia', line: 2, code: 'rooms-overlap', message: expect.any(String) },
    ])
    expect(await findProblems(source, reader({ '1.layia': '[A] at 0' }))).toEqual([
      { file: '1.layia', line: 1, message: expect.any(String) },
    ])
  })

  it('reports the line that names a missing file', async () => {
    const source = 'style from "map.css"\nfloor 1'
    expect(await findProblems(source, reader({}))).toEqual([
      { line: 1, message: '"map.css" cannot be read' },
    ])
    expect(await findProblems(source, reader({ 'map.css': '' }))).toEqual([])
    expect(await findProblems('floor 1 from "1.layia"', reader({}))).toEqual([
      { line: 1, message: expect.stringContaining('1.layia') },
    ])
  })

  it('reports a missing CSS file in the block of a floor or a room once', async () => {
    const source =
      'floor 1..2 {\n  style from "a.css"\n  row at 0,0 each 2x2 { [A] [B] { style from "b.css" } }\n}'
    expect(await findProblems(source, reader({}))).toEqual([
      { line: 2, message: '"a.css" cannot be read' },
      { line: 3, message: '"b.css" cannot be read' },
    ])
  })

  it('checks the file of a floor on its own', async () => {
    expect(await findProblems(overlap, reader({}))).toEqual([
      { line: 2, code: 'rooms-overlap', message: expect.any(String) },
    ])
    expect(await findProblems('[A] at 0,0 4x4\n[B] at 0', reader({}))).toEqual([
      { line: 2, message: expect.any(String) },
    ])
  })
})
