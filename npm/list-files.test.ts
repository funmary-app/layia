import { expect, it } from 'vitest'
import { listFiles } from './list-files'

it('lists a file once if several floors share it', () => {
  const source = 'format: 0\nfloor 1 from "a.layia"\nfloor 2,3 from "a.layia"'
  expect(listFiles(source)).toEqual(['a.layia'])
})
