import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'
import layia from './index'

const scopesOf = async (code, langs) => {
  const highlighter = await createHighlighter({ langs, themes: ['github-light'] })
  const { tokens } = highlighter.codeToTokens(code, {
    lang: 'layia',
    theme: 'github-light',
    // On a busy computer, the default limit can stop before the end of a line.
    tokenizeTimeLimit: 0,
    includeExplanation: 'scopeName',
  })
  highlighter.dispose()
  return new Map(
    tokens
      .flat()
      .flatMap(({ explanation = [] }) => explanation)
      .map(({ content, scopes }) => [content.trim(), scopes.at(-1)?.scopeName]),
  )
}

const map = 'floor 1 {\n  [Lobby] at 0,0 8x4\n}\nstyle {\n  .hall { fill: red }\n}'

describe('the language for Shiki', () => {
  it('highlights a map with the CSS in it', async () => {
    const scopes = await scopesOf(map, ['css', layia])
    expect(scopes.get('floor')).toMatch(/^keyword\..*\.layia$/)
    expect(scopes.get('fill')).toMatch(/\.css$/)
  })

  it('works without CSS', async () => {
    const scopes = await scopesOf(map, [layia])
    expect(scopes.get('floor')).toMatch(/^keyword\..*\.layia$/)
  })
})
