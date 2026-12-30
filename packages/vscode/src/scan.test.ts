import { describe, expect, it } from 'vitest'
import { LayiaError, parse } from '../../layia/src'
import { readTest, tests } from '../../layia/src/conformance-tests'
import { scan } from './scan'

const cssOf = (text: string) =>
  scan(text).styles.map(({ start, end }) => text.slice(start, end).replaceAll('\r\n', '\n'))

describe('scan', () => {
  it('finds the same CSS as the parser', () => {
    const texts = tests
      .map((path) => readTest(path).toString())
      .filter((text) => /style/.test(text))
    const compared = texts.filter((text) => {
      try {
        const css = parse(text).styles.flatMap((style) => ('css' in style ? [style.css] : []))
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
