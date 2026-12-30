import { ensureSyntaxTree } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import { describe, expect, it } from 'vitest'
import { layia } from './language'

const wordsOf = (text: string) => {
  const state = EditorState.create({ doc: text, extensions: layia })
  const found: [string, string][] = []
  ensureSyntaxTree(state, text.length, 5000)?.iterate({
    enter: ({ name, from, to }) => {
      if (name !== 'Document') found.push([text.slice(from, to), name])
    },
  })
  return found
}

describe('the colors of the editor', () => {
  it('tell the parts of a statement apart', () => {
    expect(wordsOf('unit: "1m"\n[Hall] #hall at 0,2 8x4 .room // big')).toEqual([
      ['unit', 'propertyName'],
      ['"1m"', 'string'],
      ['[Hall]', 'heading'],
      ['#hall', 'labelName'],
      ['at', 'operatorKeyword'],
      ['0,2', 'number'],
      ['8x4', 'number'],
      ['.room', 'typeName'],
      ['// big', 'comment'],
    ])
  })

  it('find the end of the CSS in a style', () => {
    expect(wordsOf('style {\n .a::after { content: "}" } /* }\n } */\n}\nfloor 1')).toEqual([
      ['style', 'keyword'],
      ['content', 'propertyName'],
      ['"}"', 'string'],
      ['/* }', 'comment'],
      [' } */', 'comment'],
      ['floor', 'keyword'],
      ['1', 'number'],
    ])
  })
})
