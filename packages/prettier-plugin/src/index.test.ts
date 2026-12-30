import { format as formatWithLayia } from 'layia'
import { format } from 'prettier'
import { expect, it } from 'vitest'
import * as plugin from './index'

const formatFile = (source: string, filepath = 'museum.layia', options = {}) =>
  format(source, { filepath, plugins: [plugin], ...options })

const untidy = [
  '// A map',
  'style {',
  '    .hall  { fill: red }   ',
  '',
  '',
  '  }',
  "floor  1{ [Hall]  at 0,0 8x4 {alt:'Entrance'} }",
  '',
].join('\n')

it('gives the same result as layia format, also with other options', async () => {
  const expected = formatWithLayia(untidy)
  expect(await formatFile(untidy)).toBe(expected)
  expect(await formatFile(untidy, 'museum.layia', { useTabs: true, tabWidth: 8 })).toBe(expected)
})

it('keeps the line breaks that endOfLine asks for', async () => {
  const windows = await formatFile(untidy, 'museum.layia', { endOfLine: 'crlf' })
  expect(windows).toBe(formatWithLayia(untidy).replaceAll('\n', '\r\n'))
})

it('leaves an empty file empty', async () => {
  expect(await formatFile('')).toBe(formatWithLayia(''))
})

it('formats code blocks in Markdown, also inside a list', async () => {
  const markdown =
    '# Map\n\n- One:\n\n  ```layia\n  floor  1{ [Hall]  at 0,0 8x4; [A] at 9,0 4x4 }\n  ```\n'
  expect(await formatFile(markdown, 'README.md')).toBe(
    '# Map\n\n- One:\n\n  ```layia\n  floor 1 {\n    [Hall] at 0,0 8x4\n    [A] at 9,0 4x4\n  }\n  ```\n',
  )
})

it('reports a mistake with its line and the code around it', async () => {
  await expect(formatFile('floor 1\nfloor 2 {')).rejects.toMatchObject({
    name: 'SyntaxError',
    loc: { start: { line: 2 } },
    codeFrame: expect.stringContaining('> 2 | floor 2 {'),
  })
})
