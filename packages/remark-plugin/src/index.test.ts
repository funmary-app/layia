import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import MarkdownIt from 'markdown-it'
import rehypeStringify from 'rehype-stringify'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { VFile } from 'vfile'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import markdownItLayia from '../../markdown-it-plugin/src'
import remarkLayia from '.'

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'layia-markdown-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true })
  vi.restoreAllMocks()
})

const block = (map: string, meta = '') => `Text\n\n\`\`\`layia ${meta}\n${map}\n\`\`\`\n`

const remark = (text: string) => {
  const file = new VFile({ path: join(folder, 'page.md'), value: text })
  const processor = unified()
    .use(remarkParse)
    .use(remarkLayia)
    .use(remarkRehype)
    .use(rehypeStringify)
  try {
    processor.processSync(file)
  } catch (error) {
    // Tools print the text of a message, which contains its place, and not only what is wrong.
    throw new Error(String(error))
  }
  return { html: String(file), warnings: file.messages.map(String) }
}

const markdownIt = (text: string) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const html = new MarkdownIt().use(markdownItLayia).render(text, { path: join(folder, 'page.md') })
  return { html, warnings: warn.mock.calls.map(String) }
}

/** Returns what a reader sees or hears: the text of each image and each caption, in their order. */
const describeHtml = (html: string) =>
  [...html.matchAll(/alt="([^"]*)"|<figcaption>(.*?)<\/figcaption>/g)].map(([, alt, caption]) =>
    alt === undefined ? `caption ${caption}` : `image ${alt}`,
  )

const drawingsIn = (html: string) =>
  [...html.matchAll(/src="data:image\/svg\+xml,([^"]*)"/g)].map(([, svg = '']) =>
    decodeURIComponent(svg),
  )

const oneFloor = 'building: "Museum"\nfloor 1 [Entrance] {\n  [Lobby] at 0,0 8x4\n}'
const twoFloors = `${oneFloor}\nfloor 2 { [Office] at 0,0 4x4 }`

describe.each([
  ['remark', remark],
  ['markdown-it', markdownIt],
])('%s', (_, render) => {
  it('draws the map of a floor', () => {
    const { html, warnings } = render(block(oneFloor))
    expect(describeHtml(html)).toEqual(['image Museum, Entrance'])
    expect(drawingsIn(html)).toEqual([expect.stringMatching(/^<svg.*Lobby.*<\/svg>\s*$/s)])
    expect(html).toMatch(/^<p>Text<\/p>\n<div class="layia">/)
    expect(warnings).toEqual([])
  })

  it('draws every floor, with its name below', () => {
    expect(describeHtml(render(block(twoFloors)).html)).toEqual([
      'image Museum, Entrance',
      'caption Entrance',
      'image Museum, 2',
      'caption 2',
    ])
  })

  it('draws a single floor of the building', () => {
    expect(describeHtml(render(block(twoFloors, 'floor=2')).html)).toEqual(['image Museum, 2'])
    expect(() => render(block(twoFloors, 'floor=3'))).toThrow('there is no floor 3')
  })

  it('draws rooms without a floor around them', () => {
    const map = '[Lobby] at 0,0 8x4\n[] at 8,0 2x4\n[Office] at 10,0 4x4'
    expect(describeHtml(render(block(map)).html)).toEqual(['image Lobby, Office'])
  })

  it('takes the text for people who cannot see the map', () => {
    expect(describeHtml(render(block(oneFloor, 'alt="Way in"')).html)).toEqual(['image Way in'])
  })

  it('does not look for options in the text of alt', () => {
    const { html } = render(block(oneFloor, 'alt="The code room, floor=9"'))
    expect(describeHtml(html)).toEqual(['image The code room, floor=9'])
  })

  it('refuses a file that is not UTF-8', () => {
    writeFileSync(join(folder, '1.layia'), Buffer.from('[é] at 0,0 4x4', 'latin1'))
    expect(() => render(block('floor 1 from "1.layia"'))).toThrow('1.layia cannot be read')
  })

  it('leaves other code blocks alone', () => {
    expect(render(block(oneFloor, 'code')).html).toMatch(/<code class="language-layia">building/)
    expect(render('```js\n1\n```').html).toMatch(/<code class="language-js">1/)
  })

  it('draws maps in lists', () => {
    const list = `- A\n\n${block(oneFloor).replace(/^/gm, '  ')}`
    expect(describeHtml(render(list).html)).toEqual(['image Museum, Entrance'])
  })

  it('reads other files from the folder of the page', () => {
    writeFileSync(join(folder, '1.layia'), '[Hall] at 0,0 4x4')
    const { html } = render(block('floor 1 from "1.layia"'))
    expect(drawingsIn(html)).toEqual([expect.stringContaining('Hall')])
    expect(() => render(block('floor 1 from "2.layia"'))).toThrow(/:3.*2\.layia cannot be read/)
  })

  it('reports mistakes and warnings with their lines in the page', () => {
    expect(() => render(block('floor 1 {\n  [A] at 0\n}'))).toThrow(/page\.md:5:/)
    const overlap = 'floor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}'
    expect(render(block(overlap)).warnings).toEqual([
      expect.stringMatching(/page\.md:6:.*overlaps/),
    ])
  })

  it('escapes names', () => {
    const { html } = render(block('floor 1 [<b>"\\{\\{ x }}] { }\nfloor 2 { }'))
    expect(html).not.toContain('<figcaption><b>')
    expect(html).toMatch(/alt="[^"]*(?:&#x22;|&quot;)/)
  })
})

it('writes no code for Vue with markdown-it', () => {
  expect(markdownIt(block('floor 1 [\\{\\{ x }}] { }\nfloor 2 { }')).html).not.toContain('{{')
})

it('works in MDX', () => {
  const html = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkLayia)
    .use(remarkRehype)
    .use(rehypeStringify)
    .processSync(block(oneFloor))
  expect(describeHtml(String(html))).toEqual(['image Museum, Entrance'])
})
