import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import oniguruma from 'vscode-oniguruma'
import textmate from 'vscode-textmate'

const wasm = createRequire(import.meta.url).resolve('vscode-oniguruma/release/onig.wasm')
await oniguruma.loadWASM(readFileSync(wasm))

const readGrammar = (name: string) => {
  const url = new URL(`../syntaxes/${name}`, import.meta.url)
  return textmate.parseRawGrammar(readFileSync(url, 'utf8'), name)
}

// The editor has its own grammar for CSS. All that matters here is where it starts and ends.
const css = {
  scopeName: 'source.css',
  patterns: [{ include: '#rule' }, { include: '#comment' }, { include: '#string' }],
  repository: {
    rule: {
      name: 'rule.css',
      begin: '\\{',
      end: '\\}',
      patterns: [{ include: '#comment' }, { include: '#string' }],
    },
    comment: { name: 'comment.css', begin: '/\\*', end: '\\*/' },
    string: { name: 'string.css', match: '"[^"]*"' },
  },
}

const registry = new textmate.Registry({
  onigLib: Promise.resolve({
    createOnigScanner: (patterns) => new oniguruma.OnigScanner(patterns),
    createOnigString: (text) => new oniguruma.OnigString(text),
  }),
  loadGrammar: async (scope) => {
    if (scope === 'source.layia') return readGrammar('layia.tmLanguage.json')
    return scope === 'source.css'
      ? textmate.parseRawGrammar(JSON.stringify(css), 'css.json')
      : undefined
  },
})
const grammar = await registry.loadGrammar('source.layia')

/** Returns the innermost scope of each part of a text that is not blank. */
const scopesOf = (text: string) => {
  let state = textmate.INITIAL
  return text.split('\n').flatMap((line) => {
    const result = grammar?.tokenizeLine(line, state)
    if (!result) throw new Error('there is no grammar')
    state = result.ruleStack
    return result.tokens
      .map(({ startIndex, endIndex, scopes }): [string, string] => [
        line.slice(startIndex, endIndex).trim(),
        scopes.at(-1) ?? '',
      ])
      .filter(([part]) => part !== '')
  })
}

const find = (text: string, part: string) =>
  scopesOf(text)
    .filter(([other]) => other === part)
    .map(([, scope]) => scope)

describe('the syntax highlighting', () => {
  it('gives the parts of a room their own scopes', () => {
    const scopes = new Map(scopesOf('[Hall] #hall at 0,2 8x4 .room // big'))
    expect(scopes.get('Hall')).toMatch(/^entity\.name/)
    expect(scopes.get('#hall')).toMatch(/\.id\./)
    expect(scopes.get('at')).toMatch(/^keyword/)
    expect(scopes.get('8')).toMatch(/^constant\.numeric/)
    expect(scopes.get('.room')).toMatch(/\.class\./)
    expect(scopes.get('// big')).toMatch(/^comment/)
  })

  it.each(['floor', 'outline', 'door', 'row', 'route', 'elevation', 'name'])(
    'sees %s as a keyword only at the start of a statement',
    (word) => {
      expect(find(`${word} 1`, word)[0]).toMatch(/^keyword/)
      expect(find(`[${word}] at 0,0`, word)[0]).toMatch(/^entity\.name/)
    },
  )

  it('sees no comment in a name or a quoted text', () => {
    const text = '[a//b] at 0,0 {\n  alt: "https://example.com"\n}'
    expect(scopesOf(text).filter(([, scope]) => scope.startsWith('comment'))).toEqual([])
  })

  it('leaves the text between the braces of a style to CSS', () => {
    const text = 'style {\n  .a { fill: red } /* } */\n  .b { content: "}" }\n}\nfloor 1'
    expect(find(text, 'fill: red')).toEqual(['rule.css'])
    expect(find(text, '"}"')).toEqual(['string.css'])
    expect(find(text, 'floor')[0]).toMatch(/^keyword/)
  })

  it('continues after a style in the block of a room', () => {
    const text = 'floor 1 {\n  [A] at 0,0 { style { .a { fill: red } } }\n  door at 1,2\n}'
    expect(find(text, 'fill: red')).toEqual(['rule.css'])
    expect(find(text, 'door')[0]).toMatch(/^keyword/)
  })

  it('continues after the name of a CSS file', () => {
    const text = 'style from "map.css"\nfloor 1'
    expect(find(text, 'from')[0]).toMatch(/^keyword/)
    expect(find(text, 'floor')[0]).toMatch(/^keyword/)
  })
})
