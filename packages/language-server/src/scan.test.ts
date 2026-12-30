import { type Building, LayiaError, parse, type Room, type Style } from 'layia'
import { describe, expect, it } from 'vitest'
import { readTest, tests } from '../../layia/src/conformance-tests'
import { findLinks, lineOfFiles } from './links'
import { scan } from './scan'

const cssOf = (text: string) =>
  scan(text).styles.map(({ start, end }) => text.slice(start, end).replaceAll('\r\n', '\n'))

const stylesIn = (rooms: Room[]): Style[] =>
  rooms.flatMap((room) => [...room.styles, ...stylesIn(room.rooms)])

/** Returns the CSS in the braces of a file in its order. Rooms in a row and floors with the same plan share it. */
const parsedCssOf = ({ styles, floors }: Building) => {
  const all = [...styles, ...floors.flatMap((floor) => [...floor.styles, ...stylesIn(floor.rooms)])]
  const found = all.flatMap((style) => ('css' in style ? [style] : []))
  const unique = new Map(found.map((style) => [`${style.line} ${style.css}`, style]))
  return [...unique.values()].sort((a, b) => a.line - b.line).map(({ css }) => css)
}

describe('scan', () => {
  it('finds the same CSS as the parser', () => {
    const texts = tests
      .map((path) => readTest(path).toString())
      .filter((text) => /style/.test(text))
    const compared = texts.filter((text) => {
      try {
        const css = parsedCssOf(parse(text))
        expect(cssOf(text)).toEqual(css)
        return css.length > 0
      } catch (error) {
        if (!(error instanceof LayiaError)) throw error
        return false
      }
    })
    expect(compared.length).toBeGreaterThan(5)
    // Windows can take several seconds to read all tests for the first time after a clone.
  }, 30_000)

  it('reads CSS that is not closed yet up to the end', () => {
    expect(cssOf('style {\n  .hall { fill:')).toEqual(['\n  .hall { fill:'])
  })

  it('does not take the word style for a statement in other places', () => {
    expect(cssOf('[style {] at 0,0 { alt: "style {" } // style {')).toEqual([])
  })

  it('finds blocks and ignores braces in names, strings, and comments', () => {
    const text = 'floor 1 {\n[}] at 0,0 4x4 { alt: "}" } // }\n}'
    expect(scan(text).blocks.map(({ start, end }) => text.slice(start, end))).toEqual([
      '{ alt: "}" }',
      '{\n[}] at 0,0 4x4 { alt: "}" } // }\n}',
    ])
  })

  it('keeps the position of every word', () => {
    const text = '[A .b] #id at 0,0 .hall // .no\nstyle { .css {} }\nx-a: "#s"'
    const { words } = scan(text)
    expect(words).toHaveLength(text.length)
    for (const word of ['#id', '.hall', 'x-a:'])
      expect(words.indexOf(word)).toBe(text.indexOf(word))
    expect(words).not.toMatch(/\.b|\.no|\.css|#s/)
  })
})

it('can read text with an emoji at any place', () => {
  const text =
    'floor 1😀 from😀 {\n[😀] #a .b😀 { alt: "\\😀" } // 😀\nstyle { a😀 { b: "\\😀" } }\n}'
  expect(scan(text).words).toHaveLength(text.length)
  expect(lineOfFiles(text)).toBe(1)
  expect(findLinks(`link:😀"a" 😀from "😀.layia"`).map(({ path }) => path)).toEqual(['😀.layia'])
})

it('can read text with half of a character', () => {
  const text = 'floor\ude00 from\ude00 "a"\n.hall\ude00 #a\ude00 { style\ude00 { \\\ud83d'
  expect(scan(text).words).toHaveLength(text.length)
  expect(lineOfFiles(text)).toBe(1)
  expect(findLinks(text)).toEqual([])
})
