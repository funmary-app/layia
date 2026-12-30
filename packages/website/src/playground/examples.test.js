import { check } from 'layia'
import { describe, expect, it } from 'vitest'
import library from '../../../../examples/library.layia?raw'
import { examples } from './examples'

describe('the maps that visitors see first', () => {
  it.each([...examples, { id: 'library', text: library }])('$id has no warnings', ({ text }) => {
    expect(check(text)).toEqual([])
  })
})
