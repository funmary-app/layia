import { describe, expect, it } from 'vitest'
import { floorFiles, readTest, tests } from './conformance-tests'
import { wrapFloorFile, wrappedFloor } from './floor-file'

describe('wrapFloorFile', () => {
  it.each([
    ['a room', '[A] at 0,0 4x4'],
    ['a room and a mistake after it', '[A] at 0,0 4x4\n[B] at 0'],
    ['only an outline', 'outline at 0,0 4x4'],
    ['a translation of its name', 'name-ja: "入口"\n[A] at 0,0 4x4'],
  ])('recognizes the file of a floor with %s', (_, contents) => {
    const source = `format: 0\n${contents}`
    expect(wrapFloorFile(source)?.files.get(wrappedFloor)).toBe(source)
  })

  it.each([
    ['nothing', ''],
    ['a floor', 'floor 1 { [A] at 0,0 4x4 }'],
    ['a floor and a mistake in it', 'floor 1 {\n[A] at 0\n}'],
    ['a mistake in both kinds of files', '\n]'],
  ])('leaves a file alone that has %s', (_, contents) => {
    expect(wrapFloorFile(`format: 0\n${contents}`)).toBeUndefined()
  })

  it('leaves the files of buildings alone, and recognizes the files of floors', () => {
    const isFloorFile = (path: string) => wrapFloorFile(readTest(path).toString()) !== undefined
    const buildings = tests.filter((path) => !/\/(?:error-|as-many)/.test(path))
    expect(buildings.filter(isFloorFile)).toEqual([])
    const floors = floorFiles.filter(
      (path) =>
        path.endsWith('.layia') &&
        !path.includes('/error-') &&
        /\[/.test(readTest(path).toString()),
    )
    expect(floors.length).toBeGreaterThan(5)
    expect(floors.filter((path) => !isFloorFile(path))).toEqual([])
  }, 30_000)
})
