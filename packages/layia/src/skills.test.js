import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { check } from './check'
import { wrapFloorFile } from './floor-file'
import { format } from './format'

const folder = new URL('../../skills/', import.meta.url)

const blocks = readdirSync(folder, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.md'))
  .flatMap((path) => {
    const text = readFileSync(new URL(path.replaceAll('\\', '/'), folder), 'utf8')
    return [...text.matchAll(/^```layia\n(.*?)^```$/gms)].map(({ 1: map = '', index }) => ({
      place: `${path}:${text.slice(0, index).split('\n').length}`,
      map,
    }))
  })

describe('the maps in the skills', () => {
  it.each(blocks)('$place has no problems and is formatted', ({ map }) => {
    const { source, files } = wrapFloorFile(map) ?? { source: map, files: new Map() }
    expect(check(source, files)).toEqual([])
    expect(format(map)).toBe(map)
  })
})
