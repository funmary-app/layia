import { StreamLanguage, type StringStream } from '@codemirror/language'

type State = {
  /** Whether a statement can start here. */
  isStart: boolean
  /** What follows the word `style`, and how many braces are open in its CSS. */
  style: 'none' | 'word' | 'css'
  depth: number
  inComment: boolean
}

const keyword =
  /^(?:floor|outline|door|window|row|column|ring|add|cut|skip|elevation|name|route|style)(?![\w:-])/
const operator = /^(?:at|to|turn|each|inner|from|shape|round)(?![\w-])/

const readCss = (stream: StringStream, state: State) => {
  if (state.inComment) {
    state.inComment = !stream.skipTo('*/')
    if (state.inComment) stream.skipToEnd()
    else stream.match('*/')
    return 'comment'
  }
  if (stream.match('/*')) {
    state.inComment = true
    return 'comment'
  }
  if (stream.match(/^"(?:\\.|[^"\\])*"?|^'(?:\\.|[^'\\])*'?/)) return 'string'
  if (stream.match(/^\\./)) return null
  if (state.depth > 1 && stream.match(/^[\w-]+(?=\s*:)/)) return 'propertyName'
  const character = stream.next()
  if (character === '{') state.depth += 1
  if (character === '}') state.depth -= 1
  if (state.depth === 0) Object.assign(state, { style: 'none', isStart: false })
  return null
}

const readMap = (stream: StringStream, state: State) => {
  if (stream.match('//')) {
    stream.skipToEnd()
    return 'comment'
  }
  const { isStart } = state
  state.isStart = false
  if (state.style === 'word' && stream.match('{')) {
    Object.assign(state, { style: 'css', depth: 1 })
    return null
  }
  state.style = 'none'
  if (stream.match(/^[{};]/)) {
    state.isStart = true
    return null
  }
  if (stream.match(/^\[(?:\\.|[^\]\\])*\]?/)) return 'heading'
  if (stream.match(/^"(?:\\.|[^"\\])*"?|^'(?:\\.|[^'\\])*'?/)) return 'string'
  if (isStart && stream.match(keyword)) {
    if (stream.current() === 'style') state.style = 'word'
    return 'keyword'
  }
  if (isStart && stream.match(/^[a-z][a-z0-9-]*(?=:)/)) return 'propertyName'
  if (stream.match(operator)) return 'operatorKeyword'
  if (stream.match(/^[A-Za-z0-9-]*#[a-z][a-z0-9-]*/)) return 'labelName'
  if (stream.match(/^\.[a-z][a-z0-9-]*/)) return 'typeName'
  if (stream.match(/^-?\d[\d.x,-]*(?:deg)?/)) return 'number'
  if (!stream.match(/^[\w-]+/)) stream.next()
  return null
}

export const layia = StreamLanguage.define<State>({
  name: 'layia',
  startState: () => ({ isStart: true, style: 'none', depth: 0, inComment: false }),
  token: (stream, state) => {
    if (stream.sol() && state.style === 'none') state.isStart = true
    if (!state.inComment && stream.eatSpace()) return null
    return state.style === 'css' ? readCss(stream, state) : readMap(stream, state)
  },
  languageData: { commentTokens: { line: '//' }, closeBrackets: { brackets: ['{', '[', '"'] } },
})
