import { fail } from './error'

/** `text` of a name or a string still has its `\`, so that `\{` and `{` stay different. */
export type Token = {
  type: 'name' | 'string' | 'word'
  text: string
  /** Whether a space or a tab comes before the token. */
  spaced: boolean
}

export type Statement = {
  line: number
  tokens: [Token, ...Token[]]
  /** `undefined` without braces, `[]` for `{}`. */
  block: Statement[] | undefined
}

const MAX_DEPTH = 64
// biome-ignore lint/suspicious/noControlCharactersInRegex: these are the characters to reject
const CONTROL_CHARACTER = /[\0-\x08\x0b\x0c\x0e-\x1f\x7f]|\r(?!\n)/
const PUNCTUATION = /[!-/:-@[-`{-~]/
const WORD = /(?:(?!\/\/)[^\s{};["'])+/y

/** Counts lines from 1. */
export const lineAt = (source: string, index: number) => source.slice(0, index).split('\n').length

/** Finds the statements and blocks of a file, without deciding what each statement means. */
export const readStatements = (source: string) => {
  const control = source.search(CONTROL_CHARACTER)
  if (control >= 0) fail(lineAt(source, control), 'control characters cannot be used')

  const cursor = { index: source.startsWith('\uFEFF') ? 1 : 0, line: 1 }

  const readQuoted = (type: 'name' | 'string', close: string): string => {
    const start = cursor.index + 1
    for (cursor.index = start; source[cursor.index] !== close; cursor.index++) {
      if (cursor.index >= source.length || /[\r\n]/.test(source[cursor.index])) {
        fail(cursor.line, `the ${type} is not closed on this line`)
      }
      if (source[cursor.index] === '\\') {
        cursor.index++
        if (!PUNCTUATION.test(source[cursor.index] ?? '')) {
          fail(cursor.line, 'only a punctuation character can follow \\')
        }
      }
    }
    cursor.index++
    return source.slice(start, cursor.index - 1)
  }

  const readToken = (spaced: boolean): Token => {
    const character = source[cursor.index]
    if (character === '[') return { type: 'name', text: readQuoted('name', ']'), spaced }
    if (character === '"' || character === "'") {
      return { type: 'string', text: readQuoted('string', character), spaced }
    }
    WORD.lastIndex = cursor.index
    const [text] = WORD.exec(source) ?? fail(cursor.line, `cannot read ${character} here`)
    cursor.index += text.length
    return { type: 'word', text, spaced }
  }

  const readBlock = (depth: number, openedAt?: number): Statement[] => {
    const statements: Statement[] = []
    // "closed" is the state after the } of a block, where only a separator can follow.
    const state: { current: Statement | 'closed' | undefined; spaced: boolean } = {
      current: undefined,
      spaced: false,
    }
    for (;;) {
      const character = source[cursor.index]
      const { current, spaced } = state
      state.spaced = false
      if (character === undefined) {
        return openedAt === undefined ? statements : fail(openedAt, 'this { is never closed')
      }
      if (character === '}') {
        if (openedAt === undefined) fail(cursor.line, 'this } does not close anything')
        cursor.index++
        return statements
      }
      if (character === '\n') {
        cursor.index++
        cursor.line++
        state.current = undefined
      } else if (/[ \t\r]/.test(character)) {
        cursor.index++
        state.spaced = true
      } else if (source.startsWith('//', cursor.index)) {
        const end = source.indexOf('\n', cursor.index)
        cursor.index = end < 0 ? source.length : end
      } else if (character === ';') {
        if (!current) fail(cursor.line, 'there is nothing before this ;')
        cursor.index++
        state.current = undefined
      } else if (current === 'closed') {
        fail(cursor.line, 'write ; or start a new line after }')
      } else if (character === '{') {
        if (!current) return fail(cursor.line, 'write { on the line of its floor or room')
        if (depth === MAX_DEPTH) fail(cursor.line, `blocks can be ${MAX_DEPTH} deep at most`)
        const line = cursor.line
        cursor.index++
        current.block = readBlock(depth + 1, line)
        state.current = 'closed'
      } else {
        const token = readToken(spaced)
        if (current) {
          current.tokens.push(token)
        } else {
          const statement: Statement = { line: cursor.line, tokens: [token], block: undefined }
          statements.push(statement)
          state.current = statement
        }
      }
    }
  }

  return readBlock(0)
}
