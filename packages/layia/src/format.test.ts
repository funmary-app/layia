import { describe, expect, it } from 'vitest'
import { floorFiles, readFilesOf, readTest, tests } from './conformance-tests'
import { LayiaError } from './error'
import { format } from './format'
import { parse } from './parse'

const floor = (...lines: string[]) => ['floor 1 {', ...lines, '}', ''].join('\n')

describe('format', () => {
  it.each([
    [
      'puts each statement on its own line',
      'floor 1{[A] at 0,0;[B] at 1,0;}',
      floor('  [A] at 0,0', '  [B] at 1,0'),
    ],
    [
      'puts one space between the parts of a statement',
      'floor\t1   {  [A]   at 0,0\t.hall  }',
      'floor 1 { [A] at 0,0 .hall }\n',
    ],
    [
      'puts a block with one statement on one line',
      floor('[A] at 0,0 {', 'alt: "x"', '', '}', '[B] at 1,0'),
      floor('  [A] at 0,0 { alt: "x" }', '  [B] at 1,0'),
    ],
    [
      'puts a block on several lines if its only statement has a block',
      'floor 1 { [A] at 0,0 { alt: "x" } }',
      floor('  [A] at 0,0 { alt: "x" }'),
    ],
    [
      'puts a block with a comment on several lines',
      floor('[A] at 0,0 { alt: "x" // why', '}'),
      floor('  [A] at 0,0 {', '    alt: "x"  // why', '  }'),
    ],
    [
      'removes empty blocks',
      'floor 1 { [A] at 0,0 {} }\nfloor 2 {\n\n}',
      'floor 1 { [A] at 0,0 }\nfloor 2\n',
    ],
    [
      'keeps a block that only has a comment',
      'floor 1 { // later\n}\nfloor 2 {\n// later\n}',
      'floor 1 {  // later\n}\nfloor 2 {\n  // later\n}\n',
    ],
    [
      'keeps each comment beside what it was beside',
      [
        '// first',
        'floor 1 {//floor  ',
        '//own line',
        '[A] at 0,0; [B] at 1,0 // B',
        '[C] at 2,0 { alt: "x"; [D] at 3,0 // D',
        '} // C',
        '// last in the floor',
        '} // floor',
        '// last',
      ].join('\r\n'),
      [
        '// first',
        'floor 1 {  //floor',
        '  //own line',
        '  [A] at 0,0',
        '  [B] at 1,0  // B',
        '  [C] at 2,0 {',
        '    alt: "x"',
        '    [D] at 3,0  // D',
        '  }  // C',
        '  // last in the floor',
        '}  // floor',
        '// last',
        '',
      ].join('\n'),
    ],
    [
      'keeps one blank line, but none at the start or the end of a block',
      '\n// a\n\n\n \t\n\nfloor 1 {\n\n// a\n\n[A] at 0,0\n[B] at 1,0\n\n}\n\n\n',
      '// a\n\nfloor 1 {\n  // a\n\n  [A] at 0,0\n  [B] at 1,0\n}\n',
    ],
    [
      'chooses the quotation marks that need no \\',
      floor(
        `[A] at 0,0 { alt: 'a'; x-1: "say \\"hi\\""; x-2: 'say "hi"'; x-3: 'it\\'s'; x-4: '"it\\'s"' }`,
      ),
      floor(
        '  [A] at 0,0 {',
        '    alt: "a"',
        `    x-1: 'say "hi"'`,
        `    x-2: 'say "hi"'`,
        `    x-3: "it's"`,
        `    x-4: "\\"it's\\""`,
        '  }',
      ),
    ],
    [
      'removes each \\ that is not needed',
      String.raw`floor 1 { [A\-\.b \] \\ \{floor\} {floor} \{wrap\}{wrap}] at 0,0 { alt: "\[\]\.\. \\ \{" } }`,
      String.raw`floor 1 {
  [A-.b \] \\ \{floor} {floor} \{wrap}{wrap}] at 0,0 { alt: "[].. \\ \{" }
}
`,
    ],
    [
      'keeps names with two dots apart from ranges',
      String.raw`floor 1 { row at 0,0 each 1x1 { [1\.\.3]; [ 1..3 ]; [1\..3] } }`,
      String.raw`floor 1 {
  row at 0,0 each 1x1 {
    [1\.\.3]
    [1..3]
    [1\..3]
  }
}
`,
    ],
    [
      'writes both ends of a range in the same way',
      String.raw`floor 1 { row at 0,0 each 1x1 { [\.1..\.3]; [A\-1..A\-3]; [.4...6] } }`,
      String.raw`floor 1 {
  row at 0,0 each 1x1 {
    [\.1..\.3]
    [A-1..A-3]
    [.4...6]
  }
}
`,
    ],
    [
      'puts a space after the comma between strings',
      floor('[A] at 0,0 { allow:"add-apart","cut-misses" ,  "x-a" }'),
      'floor 1 {\n  [A] at 0,0 { allow: "add-apart", "cut-misses", "x-a" }\n}\n',
    ],
    [
      'puts "up" before "down"',
      floor(`[A] #a at 0,0 { pass: 'down','up' }`),
      floor('  [A] #a at 0,0 { pass: "up", "down" }'),
    ],
    [
      'leaves CSS as it is',
      "style   {\r\n.a{ fill:red }  \r\n\r\n\r\n  /* } */}  //c\r\nstyle  from  'a.css'; style{}\r\nfloor 1",
      'style {\n.a{ fill:red }  \n\n\n  /* } */}  //c\nstyle from "a.css"\nstyle {}\nfloor 1\n',
    ],
    ['removes a byte order mark', '\u{FEFF}floor 1\n', 'floor 1\n'],
  ])('%s', (_, source, expected) => {
    expect(format(source)).toBe(expected)
  })

  it.each([
    ['a missing space', 'floor 1 {\n  [A]at 0,0\n}', 2],
    ['a block that is never closed', 'floor 1 {', 1],
    ['a block after skip', 'floor 1 {\n  row at 0,0 {\n    skip to 1 {}\n  }\n}', 3],
    ['a block after add', 'floor 1 {\n  [A] at 0,0 2x2 {\n    add at 1,1 2x2 {}\n  }\n}', 3],
    ['a block after elevation', 'floor 1 {\n  [A] at 0,0 2x2 {\n    elevation 1 {}\n  }\n}', 3],
    ['a block after the path of a floor', 'floor 1 from "1.layia" {}', 1],
    [
      'a { without \\',
      String.raw`floor 1 {
  [{floor\}] at 0,0
}`,
      2,
    ],
    [
      'a range with ends that only differ in a \\',
      String.raw`floor 1 {
  row at 0,0 { [A\-1..A-3] 1x1 }
}`,
      2,
    ],
  ])('rejects %s', (_, source, line) => {
    expect(() => format(source)).toThrow(expect.objectContaining({ line }))
  })
})

/** Lines can change, so they are left out. */
const withoutLines = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, (key, member) =>
      key === 'line' ? undefined : member instanceof Map ? [...member] : member,
    ),
  )

const unlessMistake = <T>(read: () => T) => {
  try {
    return read()
  } catch (error) {
    if (error instanceof LayiaError) return undefined
    throw error
  }
}

const formatIfPossible = (text: Buffer) => unlessMistake(() => format(text.toString('utf8')))

// The largest file has 100,000 statements.
const timeout = 30_000

describe('the file of a conformance test', () => {
  it.each([...tests, ...floorFiles])(
    'stays the same when it is formatted twice: %s',
    (path) => {
      const once = formatIfPossible(readTest(path))
      if (once !== undefined) expect(format(once)).toBe(once)
    },
    timeout,
  )

  it.each(tests)(
    'keeps its contents: %s',
    (path) => {
      const source = readTest(path)
      const files = readFilesOf(path)
      const before = unlessMistake(() =>
        parse(source.toString('utf8'), new Map(files.map(({ file, text }) => [file, `${text}`]))),
      )
      const formatted = formatIfPossible(source)
      const formattedFiles = files.map(
        ({ file, text }) => [file, formatIfPossible(text) ?? `${text}`] as const,
      )
      const after =
        formatted !== undefined && unlessMistake(() => parse(formatted, new Map(formattedFiles)))
      expect(withoutLines({ building: after || undefined })).toEqual(
        withoutLines({ building: before }),
      )
    },
    timeout,
  )
})

it.each(['', '\n', ' \n\n'])('leaves nothing of a file that only has blank lines: %j', (source) => {
  expect(format(source)).toBe('')
})
