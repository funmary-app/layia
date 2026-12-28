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

const LENGTH = new RegExp(`^(${NUMBER})(mm|cm|m|in|ft)$`)
const METERS = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 }

/** Returns the length in meters. */
export const readLength = (value: Value) => {
  const written = LENGTH.exec(readString(value))
  if (!written || toNumber(written[1]) <= 0) {
    return fail(value.line, `${value.key} takes a length in mm, cm, m, in, or ft, such as "1m"`)
  }
  return toNumber(written[1]) * METERS[written[2] as keyof typeof METERS]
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

/** Separates the properties at the start of a block from the statements after them. */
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
    if (others.length > 0) fail(line, `write ${key} before everything else in this ${place}`)
  }
  return { known, custom, others }
}
