/** A part of the text, from `start` to before `end`. */
export type Range = { start: number; end: number }

export type Scan = {
  /** The CSS between the braces of each `style`. */
  styles: Range[]
  /** Every other block, with its braces. */
  blocks: Range[]
  /** The text with everything but words replaced by spaces: names, strings, comments, and CSS. */
  words: string
}

const cssToken =
  /\\[\s\S]|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|\/\*[\s\S]*?(?:\*\/|$)|[{}]/g

/** Returns the position of the brace that closes CSS, or the end of the text. */
const findEndOfCss = (text: string, start: number) => {
  let depth = 0
  cssToken.lastIndex = start
  for (let match = cssToken.exec(text); match; match = cssToken.exec(text)) {
    if (match[0] === '{') depth += 1
    if (match[0] === '}') {
      if (depth === 0) return match.index
      depth -= 1
    }
  }
  return text.length
}

const token =
  /\/\/.*|\[(?:\\.|[^\]\\\n])*\]?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|[{};\n]|[^\s[\]{};"'/]+|\//g

const isWord = (text: string) => !/^(?:\/\/|["'[])/.test(text)

const blank = (text: string) => text.replace(/[^\n]/g, ' ')

/** Finds the parts of a file without reading its statements, so that it also works while someone is typing. */
export const scan = (text: string): Scan => {
  const styles: Range[] = []
  const blocks: Range[] = []
  const open: number[] = []
  let words = ''
  let first = ''
  token.lastIndex = 0
  for (let match = token.exec(text); match; match = token.exec(text)) {
    const [found] = match
    words += blank(text.slice(words.length, match.index))
    words += isWord(found) ? found : blank(found)
    if (/^[;\n]$/.test(found)) {
      first = ''
    } else if (found === '{' && first === 'style') {
      const start = token.lastIndex
      const end = findEndOfCss(text, start)
      styles.push({ start, end })
      words += blank(text.slice(start, end))
      token.lastIndex = end
      first = '}'
    } else if (found === '{') {
      open.push(match.index)
      first = ''
    } else if (found === '}') {
      const start = open.pop()
      if (start !== undefined) blocks.push({ start, end: token.lastIndex })
      first = '}'
    } else if (first === '') {
      first = found
    }
  }
  return { styles, blocks, words: words + blank(text.slice(words.length)) }
}
