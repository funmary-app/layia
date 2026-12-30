import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { draw } from './draw'
import { LayiaError } from './error'

const drawFloor = (statements: string, before = '') => {
  const [drawing] = draw(`${before}\nfloor 1 {\n${statements}\n}`)
  if (!drawing) throw new Error('there is no drawing')
  return drawing.svg
}

/** The `d` of every path, in the order of the drawing. */
const pathsOf = (svg: string) => [...svg.matchAll(/ d="([^"]*)"/g)].map(([, data]) => data)

/** Every line of a name, with its font size. */
const namesOf = (svg: string) =>
  [...svg.matchAll(/<text [^>]*font-size="([^"]*)"[^>]*>(.*?)<\/text>/g)].map(([, size, text]) => ({
    size: Number(size),
    lines: [...(text ?? '').matchAll(/<tspan[^>]*>([^<]*)/g)].map(([, line]) => line),
  }))

const placeOf = (svg: string, name: string) => {
  const [, x, y] = svg.match(new RegExp(` x="([^"]*)" y="([^"]*)"[^>]*><tspan[^>]*>${name}`)) ?? []
  return [Number(x), Number(y)]
}

describe('draw', () => {
  it('returns a drawing for each floor, in the order of the file', () => {
    const drawings = draw('floor 2 [Upstairs]\nfloor 1')
    expect(drawings.map(({ label, name }) => ({ label, name }))).toEqual([
      { label: '2', name: 'Upstairs' },
      { label: '1', name: undefined },
    ])
    expect(drawings.map(({ svg }) => svg.match(/<title>(.*?)<\/title>/)?.[1])).toEqual([
      'Upstairs',
      '1',
    ])
  })

  it('gives the elements the classes and IDs from the specification', () => {
    const svg = drawFloor(
      `outline at 0,0 10x8
      [Hall] #hall at 0,0 6x4 .hall .quiet {
        door at 6,2 .sliding
        window at 1,0 to 3,0 .tinted
      }
      [Entrance] #entrance at 0,8 .entrance`,
    )
    expect(svg).toMatch(/^<svg [^>]*class="layia"/)
    expect(svg).toContain('<path class="layia-outline"')
    expect(svg).toContain('<g class="layia-room hall quiet" id="hall"')
    expect(svg).toContain('<line class="layia-door sliding"')
    expect(svg).toContain('<line class="layia-window tinted"')
    expect(svg).toContain('<g class="layia-point entrance" id="entrance"')
    expect(svg.match(/<text class="layia-name"/g)).toHaveLength(2)
  })

  it('names the line of each element, and the file of a floor', () => {
    const floor = '[Hall] at 0,0 6x4 {\n  door at 6,2\n}'
    const files = new Map([['1.layia', floor]])
    const svg = draw('floor 1 from "1.layia"', files)[0]?.svg
    expect(svg).toMatch(/<svg [^>]*data-file="1\.layia"/)
    expect(svg).toMatch(/<g class="layia-room"[^>]*data-line="1"/)
    expect(svg).toMatch(/<line class="layia-door"[^>]*data-line="2"/)
  })

  it('leaves a margin around the floor', () => {
    expect(drawFloor('[] at 10,20 100x50')).toContain('viewBox="8 18 104 54"')
  })

  it('draws a floor without anything on it', () => {
    expect(drawFloor('')).toMatch(/viewBox="-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+"/)
  })

  it('uses the language of the building', () => {
    expect(drawFloor('', 'language: "ja"')).toContain('lang="ja"')
  })

  it('escapes text, so that it cannot add elements', () => {
    const svg = drawFloor(
      '[</text><script>"&] at 0,0 100x100 { alt: "<b>" }',
      'style { /* </style><script> */ }',
    )
    expect(svg).not.toContain('<script>')
    expect(svg).toContain('&lt;/text&gt;&lt;script&gt;&quot;&amp;')
    expect(svg).toContain('<title>&lt;b&gt;</title>')
    expect(svg).toContain('/* &lt;/style&gt;&lt;script&gt; */')
  })

  it('replaces characters in CSS files that XML does not allow', () => {
    const source = 'style from "map.css"\nfloor 1'
    const [drawing] = draw(source, new Map([['map.css', '.a\f.b\u{1}{}']]))
    expect(drawing?.svg).toContain('.a .b {}')
  })
})

describe('the shapes in a drawing', () => {
  it('keep their arcs', () => {
    expect(pathsOf(drawFloor('[] at 0,0 4x2 round'))).toEqual(['M2,0A2,1 0 0 1 2,2A2,1 0 0 1 2,0Z'])
  })

  it('are one shape if parts of a room overlap', () => {
    const [data] = pathsOf(drawFloor('[] at 0,0 4x4 { add at 2,2 4x4 }'))
    expect(data?.match(/M/g)).toHaveLength(1)
    expect(new Set(data?.split(/[MLZ]/).filter(Boolean))).toEqual(
      new Set(['0,0', '4,0', '4,2', '6,2', '6,6', '2,6', '2,4', '0,4']),
    )
  })

  it('have no line between parts that touch', () => {
    const [data] = pathsOf(drawFloor('outline at 0,0 4x4\noutline at 4,0 3x4'))
    expect(new Set(data?.split(/[MLZ]/).filter(Boolean))).toEqual(
      new Set(['0,0', '7,0', '7,4', '0,4']),
    )
  })

  it('have no line where the sides of a shape lie on each other', () => {
    const svg = drawFloor('[] at 0,0 4x4 {\nadd at 0,0 shape 4,4 9,9 4,4 4,0\n}')
    expect(new Set(pathsOf(svg)[0]?.split(/[MLZ]/).filter(Boolean))).toEqual(
      new Set(['0,0', '4,0', '4,4', '0,4']),
    )
  })

  it('leave a hole open', () => {
    const [data] = pathsOf(drawFloor('[] at 0,0 6x6 { cut at 2,2 2x2 }'))
    expect(data?.match(/M/g)).toHaveLength(2)
  })
})

describe('the names in a drawing', () => {
  it('are in the middle of an empty room', () => {
    expect(placeOf(drawFloor('[Hall] at 10,20 100x50'), 'Hall')).toEqual([60, 45])
  })

  it('are outside of the rooms inside', () => {
    const svg = drawFloor('[Hall] at 0,0 100x60 {\n[] at 0,0 100x40\n}')
    expect(placeOf(svg, 'Hall')).toEqual([50, 50])
  })

  it('are inside a room whose middle is cut out', () => {
    const svg = drawFloor('[Hall] at 0,0 100x100 { cut at 20,0 80x80 }')
    const [x = 0, y = 0] = placeOf(svg, 'Hall')
    expect(x < 20 || y > 80).toBe(true)
  })

  it('get smaller in a small room, and have more than one line if that helps', () => {
    const svg = drawFloor('[A] at 0,0 100x100\n[Information desk] at 0,100 4x4')
    const [large, small] = namesOf(svg)
    expect(small?.lines).toEqual(['Information', 'desk'])
    expect(small?.size).toBeLessThan((large?.size ?? 0) / 2)
  })

  it('keep words together that are written in one script', () => {
    const svg = drawFloor('[] at 0,0 200x9\n[社会連携センター] at 0,9 20x20')
    expect(namesOf(svg)[0]?.lines).toEqual(['社会連携', 'センター'])
  })

  it('run upward in a high and narrow room', () => {
    expect(drawFloor('[Corridor] at 0,0 2x40')).toMatch(/transform="rotate\(-90 1 20\)"/)
  })

  it.each([
    ['[心理学{wrap}実験室] at 0,0 3x5', ['心理学', '実験室']],
    ['[サーバー{wrap}コンピュータ室] at 0,0 5x4', ['サーバー', 'コンピュータ室']],
    ['[Read{wrap}ing room] at 0,0 4x4', ['Read', 'ing room']],
    ['[Reading{wrap} room] at 0,0 3x4', ['Reading', 'room']],
  ])('only end a line where %s says', (room, lines) => {
    expect(namesOf(drawFloor(`outline at 0,0 48x61\n${room}`))[0]?.lines).toEqual(lines)
  })

  it('stay on one line if there is enough room for it', () => {
    expect(namesOf(drawFloor('[Great{wrap}hall] at 0,0 40x4'))[0]?.lines).toEqual(['Greathall'])
  })

  it('are in the middle of the place that the file names', () => {
    const svg = drawFloor('[Hall] at 0,0 100x60 { name at 60,40 30x10 }')
    expect(placeOf(svg, 'Hall')).toEqual([75, 45])
  })

  it('fit in a small place', () => {
    const [text] = namesOf(drawFloor('[Hall] at 0,0 100x60 { name at 0,0 2x1 }'))
    expect(text?.size).toBeLessThan(1)
  })

  it('stay inside a place that is turned with its room', () => {
    const svg = drawFloor('[Hall] at 0,0 turn 45deg 20x20 { name at 0,0 20x20 }')
    const [x = Number.NaN, y = Number.NaN] = placeOf(svg, 'Hall')
    expect(x).toBeCloseTo(0, 1)
    expect(y).toBeCloseTo(14.14, 0)
  })

  it('are inside the drawing if their place is outside of the room', () => {
    const svg = drawFloor('[Lift] at 100,0 10x10 { name at -100,0 50x10 }')
    const [left = Number.NaN] = /viewBox="([^"]*)"/.exec(svg)?.[1]?.split(' ').map(Number) ?? []
    expect(left).toBeLessThanOrEqual(0)
  })

  it('are not drawn for rooms without a name', () => {
    expect(namesOf(drawFloor('[] at 0,0 4x4\n[] at 9,9'))).toEqual([])
  })
})

describe('the doors in a drawing', () => {
  const endsOf = (svg: string) =>
    ['x1', 'y1', 'x2', 'y2'].map((name) => Number(svg.match(new RegExp(` ${name}="([^"]*)"`))?.[1]))

  it('go from one end to the other', () => {
    expect(endsOf(drawFloor('[] at 0,0 9x9 { door at 9,2 to 9,4 }'))).toEqual([9, 2, 9, 4])
  })

  it.each([
    ['an upright', 'door at 10,5', ([x1, , x2]: number[]) => x1 === 10 && x2 === 10],
    ['a level', 'door at 5,10', ([, y1, , y2]: number[]) => y1 === 10 && y2 === 10],
  ])('lie along %s wall if they have only one position', (_, door, isAlong) => {
    const ends = endsOf(drawFloor(`[] at 0,0 10x10 { ${door} }`))
    expect(isAlong(ends)).toBe(true)
    expect(ends.slice(0, 2)).not.toEqual(ends.slice(2))
  })
})

describe('the styles of a drawing', () => {
  const source = 'style from "map.css"\nstyle { .hall { fill: red } }\nfloor 1'

  it('come after the default style sheet, in the order of the file', () => {
    const [drawing] = draw(source, new Map([['map.css', '.hall { fill: blue }']]))
    const sheets = [...(drawing?.svg ?? '').matchAll(/<style>(.*?)<\/style>/gs)]
    expect(sheets.map(([, css]) => css?.trim())).toEqual([
      expect.stringContaining('.layia-room {'),
      '.hall { fill: blue }',
      '.hall { fill: red }',
    ])
  })

  it('are only in the drawing of their floor if they are in its block', () => {
    const svgs = draw(
      'floor 1 { style { .a { } } }\nfloor 2\nfloor 3..4 { style from "{floor}.css" }',
      new Map([
        ['3.css', '.third { }'],
        ['4.css', '.fourth { }'],
      ]),
    ).map(({ svg }) => svg)
    expect(svgs.map((svg) => /<style>\s*(\.\S+) \{ \}\s*<\/style>\n/.exec(svg)?.[1])).toEqual([
      '.a',
      undefined,
      '.third',
      '.fourth',
    ])
  })

  it('are around everything in a room if they are in its block', () => {
    const svg = drawFloor(`
      [Hall] #hall at 0,0 9x9 {
        style { .a { } }
        [Desk] #desk at 1,1 2x2 { style { .b { } } }
        [Exit] #exit at 9,5
        door at 9,2 .wide
      }
      [Yard] #yard at 0,9 9x9 { window at 1,9 to 2,9 .high }
    `)
    const scopesOf = (mark: string) => {
      const open: string[] = []
      const before = svg.slice(0, svg.indexOf(mark))
      for (const [tag, css] of before.matchAll(
        /<g>\s*<style>@scope \{\s*(\.\w)[^<]*<\/style>|<g|<\/g>/g,
      )) {
        if (tag === '</g>') open.pop()
        else open.push(css ?? '')
      }
      return open.filter(Boolean)
    }
    expect(['hall', 'desk', 'exit', 'yard'].map((id) => scopesOf(`id="${id}"`))).toEqual([
      ['.a'],
      ['.a', '.b'],
      ['.a'],
      [],
    ])
    expect(['wide', 'high'].map((kind) => scopesOf(`${kind}"`))).toEqual([['.a'], []])
  })

  it('leave no empty group behind if a room with a style has no doors and points', () => {
    const svg = drawFloor('[A] at 0,0 2x2 { style { .a { } } }')
    expect(svg.match(/<g>/g)).toHaveLength(1)
  })

  it('need the texts of the CSS files in blocks too', () => {
    const inRoom = 'floor 1 {\n  [A] at 0,0 2x2 { style from "a.css" }\n}'
    expect(() => draw(inRoom)).toThrow(/^line 2: the text of "a\.css" is missing/)
    expect(() => draw('floor 1 {\n  style from "a.css"\n}')).toThrow(/^line 2: /)
  })

  it('cannot make a drawing too large by being in many rooms', () => {
    const source = 'floor 1 {\n  row at 0,0 each 1x1 { [1..1000] { style from "a.css" } }\n}'
    const files = new Map([['a.css', ' '.repeat(1_000_000)]])
    expect(() => draw(source, files)).toThrow(/^line 2: .*too large/)
  })

  it('need the texts of the CSS files', () => {
    expect(() => draw(source)).toThrow(LayiaError)
    expect(() => draw(source)).toThrow(/^line 1: the text of "map\.css" is missing/)
  })

  it('cannot contain half of a character', () => {
    expect(() => draw(source, new Map([['map.css', '.a {}\n/* \u{D800} */']]))).toThrow(
      expect.objectContaining({ file: 'map.css', line: 2 }),
    )
  })
})

it('matches the example in the README', () => {
  const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')
  const source = read('docs/examples/aquarium.layia')
  expect(read('README.md')).toContain(source)
  expect(draw(source).map(({ svg }) => svg)).toEqual(
    ['1', '2'].map((label) => read(`docs/examples/aquarium-${label}.svg`)),
  )
})
