import { fail } from './error'
import type { Statement, Token } from './statement'
import { resolveText } from './text'

const PROPERTY = /^([a-z][a-z0-9-]*):(.*)$/s
export const NUMBER = '-?(?:0|[1-9][0-9]{0,8})(?:\\.[0-9]{1,6})?'
const ONLY_NUMBER = new RegExp(`^${NUMBER}$`)

/** Adding 0 turns -0 into 0. */
export const toNumber = (text: string) => Number(text) + 0

type Value = { key: string; line: number; tokens: Token[] }

export const readNumber = ({ key, line, tokens: [token, ...more] }: Value) =>
  token?.type === 'word' && ONLY_NUMBER.test(token.text) && more.length === 0
    ? toNumber(token.text)
    : fail(line, `${key} takes a number without quotation marks`)

export const readString = ({ key, line, tokens: [token, ...more] }: Value) =>
  token?.type === 'string' && more.length === 0
    ? resolveText(token.text, line)
    : fail(line, `${key} takes one string in quotation marks`)

export const readStrings = ({ key, line, tokens }: Value) => {
  const alternates = tokens.every((token, index) =>
    index % 2 === 0 ? token.type === 'string' : token.type === 'word' && token.text === ',',
  )
  if (!alternates || tokens.length % 2 === 0) {
    fail(line, `${key} takes strings in quotation marks, separated by ,`)
  }
  return tokens
    .filter((token) => token.type === 'string')
    .map((token) => resolveText(token.text, line))
}

const readCustom = (value: Value) =>
  value.tokens[0]?.type === 'string' ? readString(value) : readNumber(value)

const splitProperty = ({ line, tokens: [first, ...rest] }: Statement): Value | undefined => {
  const match = first.type === 'word' ? PROPERTY.exec(first.text) : null
  if (!match) return undefined
  const [, key, text] = match
  return { key, line, tokens: text ? [{ ...first, text }, ...rest] : rest }
}

type Readers = Record<string, (value: Value) => unknown>
type Known<R extends Readers> = { [Key in keyof R]?: ReturnType<R[Key]> }

/** Separates the properties at the start of a block from the floors and rooms after them. */
export const takeProperties = <R extends Readers>(
  statements: Statement[],
  place: string,
  readers: R,
) => {
  const known: Known<R> = {}
  const custom = new Map<string, string | number>()
  const others: Statement[] = []
  const seen = new Set<string>()
  for (const statement of statements) {
    const value = splitProperty(statement)
    if (!value) {
      others.push(statement)
      continue
    }
    const { key, line } = value
    if (seen.has(key)) fail(line, `${key} appears twice`)
    seen.add(key)
    if (statement.block) fail(line, `${key} cannot have a block`)
    if (key.startsWith('x-') && key.length > 2) {
      custom.set(key, readCustom(value))
    } else if (Object.hasOwn(readers, key)) {
      known[key as keyof R] = readers[key](value) as Known<R>[keyof R]
    } else {
      fail(line, `${key} is not a key of a ${place}; keys of your own start with x-`)
    }
    if (others.length > 0) fail(line, `write ${key} before the floors and rooms`)
  }
  return { known, custom, others }
}
