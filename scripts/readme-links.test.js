import assert from 'node:assert/strict'
import { test } from 'node:test'
import { absoluteLinks, brokenLinks } from './readme-links.js'

const github = 'https://github.com/funmary-app/layia/blob/v1.0.0'
const raw = 'https://raw.githubusercontent.com/funmary-app/layia/v1.0.0'

const cases = [
  ['[ja](README.ja.md)', '.', `[ja](${github}/README.ja.md)`],
  ['[ja](README.ja.md)', 'packages/wasm', `[ja](${github}/packages/wasm/README.ja.md)`],
  ['[spec](./docs/a.md#b)', '.', `[spec](${github}/docs/a.md#b)`],
  ['[up](../a.md)', 'packages/wasm', `[up](${github}/packages/a.md)`],
  ['<img src="./a.svg" alt="" />', '.', `<img src="${raw}/a.svg" alt="" />`],
  ['[![a](a.png)](b.md)', '.', `[![a](${raw}/a.png)](${github}/b.md)`],
  [
    '[a](https://github.com/funmary-app/layia/blob/main/a.md#b)',
    'packages/wasm',
    `[a](${github}/a.md#b)`,
  ],
  ['[a](#license) [b](https://example.com/a.md)', '.', undefined],
  ['```md\n[a](a.md)\n```', '.', undefined],
  ['````md\n```\n[a](a.md)\n```\n````\n[b](#b)', '.', undefined],
]

for (const [text, folder, expected] of cases) {
  test(`${JSON.stringify(text)} in "${folder}" gets absolute links`, () => {
    assert.equal(absoluteLinks(text, { folder, ref: 'v1.0.0' }), expected ?? text)
  })
}

test('finds links and images that lead nowhere', () => {
  const files = new Map([
    ['a.md', '# The `a` file\n\n## A, b\n\n## A, b'],
    ['a.svg', ''],
  ])
  const main = 'https://github.com/funmary-app/layia/blob/main'
  const good = [
    `${main}/a.md`,
    `${main}/a.md#the-a-file`,
    `${main}/a.md#a-b-1`,
    '#here',
    'https://example.com',
  ]
  const bad = ['a.md', `${main}/b.md`, `${main}/a.md#a-b-2`, '#there']
  const text = ['# Here', ...[...good, ...bad].map((target) => `[x](${target})`)].join('\n')
  assert.deepEqual(brokenLinks(text, { ref: 'main', read: (path) => files.get(path) }), bad)
})
