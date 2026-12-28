import { expect, it } from 'vitest'
import { listFiles } from './list-files'

it('lists a file once if several floors share it', () => {
  const source = 'format: 0\nfloor 1 from "a.layia"\nfloor 2,3 from "a.layia"'
  expect(listFiles(source)).toEqual(['a.layia'])
})

it('lists CSS files too, in the order of the file', () => {
  const source =
    'format: 0\nstyle from "a.css"\nfloor 1 from "1.layia"\nstyle from "b.css"\nstyle from "a.css"'
  expect(listFiles(source)).toEqual(['a.css', '1.layia', 'b.css'])
})
