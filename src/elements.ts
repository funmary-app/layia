import { fail } from './error'
import type { Statement, Token } from './statement'

export type Elements = ReturnType<typeof createElements>

/** Takes the parts of a statement from left to right, in their fixed order. */
export const createElements = ({ line, tokens }: Statement, order: string) => {
  const unread: Token[] = [...tokens]
  const crowded = tokens.find((token, index) => index > 0 && !token.spaced)
  if (crowded) fail(line, `put a space before ${show(crowded)}`)

  const takeWord = (pattern: RegExp) => {
    const match = unread[0]?.type === 'word' ? pattern.exec(unread[0].text) : null
    if (match) unread.shift()
    return match
  }

  return {
    takeWord,
    takeName: () => (unread[0]?.type === 'name' ? unread.shift()?.text : undefined),
    requireWord: (pattern: RegExp, expected: string) =>
      takeWord(pattern) ?? fail(line, `write ${expected}`),
    finish: () => {
      if (unread[0]) fail(line, `cannot read ${show(unread[0])} here; the order is ${order}`)
    },
  }
}

const show = ({ type, text }: Token) =>
  type === 'name' ? `[${text}]` : type === 'string' ? `"${text}"` : text
