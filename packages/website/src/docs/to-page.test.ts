import { describe, expect, it } from 'vitest'
import { splitSections, toPage } from './to-page'

const links = {
  resolve: (target: string) =>
    ({ '../spec/layia.md': '/ja/specification/', '#gone': '/ja/tools/#gone' })[target],
}

describe('toPage', () => {
  it('turns the first heading into the title and leaves out the links to other languages', () => {
    const text = '# The format\n\n**English** | [日本語](ja.md)\n\nText.\n'
    expect(toPage(text, links)).toEqual({ title: 'The format', body: 'Text.\n' })
  })

  it('leaves out the links to other languages when the current one comes second', () => {
    const text = '# 形式\n\n[English](en.md) | **日本語**\n\n本文\n'
    expect(toPage(text, links).body).toBe('本文\n')
  })

  it('leaves out the logo and the badges, but keeps other images', () => {
    const badge = '[![npm](https://img.shields.io/npm/v/a)](https://www.npmjs.com/package/a)\n'
    const text = `<div>\n  <img src="logo.svg" />\n</div>\n\n# A\n\n${badge}${badge}\nText.\n\n![Map](https://example.com/map.svg)\n`
    expect(toPage(text, links).body).toBe('Text.\n\n![Map](https://example.com/map.svg)\n')
  })

  it('replaces the links that lead somewhere else on the website, but not in code', () => {
    const text =
      '# A\n\n[a](../spec/layia.md) [b](#gone) [c](#here)\n\n```sh\n[a](../spec/layia.md)\n```\n'
    expect(toPage(text, links).body).toBe(
      '[a](/ja/specification/) [b](/ja/tools/#gone) [c](#here)\n\n```sh\n[a](../spec/layia.md)\n```\n',
    )
  })

  it('writes alerts in the way of the website', () => {
    const text = '# A\n\n> [!WARNING]\n> First.\n>   \n> Second.\n\nAfter.\n'
    expect(toPage(text, links).body).toBe(':::caution\nFirst.\n\nSecond.\n:::\n\nAfter.\n')
  })

  it('names the language of code blocks with maps, and of no others', () => {
    const map = '```text\nrow at 0,0 each 3x5 { [A] }\n```\n'
    const other = '```text\nmuseum.layia:2: error: cannot read this\n```\n'
    const { body } = toPage(`# A\n\n${map}\n${other}`, links)
    expect(body).toBe(`${map.replace('text', 'layia')}\n${other}`)
  })
})

describe('splitSections', () => {
  it('splits a text at its headings, without looking into code', () => {
    const text = '# A\n\nIntro\n\n## B\n\n```sh\n# comment\n```\n\n### C\n\nEnd\n'
    expect(splitSections(text)).toEqual([
      { heading: 'A', text: '# A\n\nIntro\n\n' },
      { heading: 'B', text: '## B\n\n```sh\n# comment\n```\n\n' },
      { heading: 'C', text: '### C\n\nEnd\n' },
    ])
  })
})
