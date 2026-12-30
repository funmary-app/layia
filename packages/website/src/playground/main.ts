import { createEditor } from './editor'
import { examples } from './examples'
import { createParser, TimeLimitError } from './parser'
import type { Floor, Problem } from './read-map'
import { pack, unpack } from './share'
import {
  type Language,
  lineText,
  OWN_MAP,
  pictureText,
  summaryText,
  type TextName,
  texts,
} from './texts'

const find = <T extends HTMLElement>(id: string) => {
  const element = document.getElementById(id)
  if (!element) throw new Error(`there is no #${id}`)
  return element as T
}

const exampleChooser = find<HTMLSelectElement>('example')
const floorChooser = find<HTMLSelectElement>('floor')
const picture = find<HTMLImageElement>('picture')
const download = find<HTMLAnchorElement>('download')

/** Reads or writes a value that a visit can do without, because a browser can forbid it. */
const optional = <Result>(use: () => Result) => {
  try {
    return use()
  } catch {
    return undefined
  }
}

const language: Language = document.documentElement.lang === 'ja' ? 'ja' : 'en'
let floors: Floor[] = []
let problems: Problem[] = []
let label = ''
let failure: TextName | undefined
let pictureUrl = ''

const parser = createParser()

const showPicture = () => {
  const floor = floors.find((floor) => floor.label === label) ?? floors[0]
  label = floor?.label ?? ''
  floorChooser.replaceChildren(
    ...floors.map(({ label, name }) => new Option(name ? `${label}: ${name}` : label, label)),
  )
  floorChooser.value = label
  floorChooser.disabled = floors.length < 2
  URL.revokeObjectURL(pictureUrl)
  picture.hidden = !floor
  download.hidden = !floor
  if (!floor) return
  // A map can contain CSS from a stranger. In an image, it reaches neither this page nor the network.
  pictureUrl = URL.createObjectURL(new Blob([floor.svg], { type: 'image/svg+xml' }))
  picture.src = pictureUrl
  picture.alt = pictureText[language](floorChooser.selectedOptions[0]?.text ?? label)
  download.href = pictureUrl
  download.download = `floor-${label}.svg`
}

const showProblems = () => {
  const errors = problems.filter(({ severity }) => severity === 'error').length
  const summary = failure
    ? texts[language][failure]
    : summaryText[language](errors, problems.length - errors)
  // Setting the same text again would make a screen reader repeat it.
  if (find('summary').textContent !== summary) find('summary').textContent = summary
  find('outdated').hidden = !(errors > 0 || failure) || floors.length === 0
  find('problems').replaceChildren(
    ...problems.map(({ severity, line, message }) => {
      const button = document.createElement('button')
      button.type = 'button'
      const kind = document.createElement('strong')
      kind.className = severity
      kind.textContent = texts[language][severity]
      const text = document.createElement('span')
      text.lang = 'en'
      text.textContent = message
      button.append(kind, ` ${lineText[language](line)}: `, text)
      button.addEventListener('click', () => editor.goTo(line))
      const item = document.createElement('li')
      item.append(button)
      return item
    }),
  )
}

let noticeTimer: ReturnType<typeof setTimeout> | undefined
const showNotice = (name: TextName) => {
  clearTimeout(noticeTimer)
  const notice = find('notice')
  notice.textContent = texts[language][name]
  noticeTimer = setTimeout(() => {
    notice.textContent = ''
  }, 8000)
}

/** The part of the address that says which map to open. */
const linkOf = () => location.search + location.hash

let latest = 0
const read = async () => {
  latest += 1
  const id = latest
  try {
    const reading = await parser.read(editor.text())
    if (id !== latest) return
    failure = undefined
    problems = reading.problems
    if (reading.floors) floors = reading.floors
  } catch (error) {
    if (id !== latest) return
    failure = error instanceof TimeLimitError ? 'tooSlow' : 'failed'
    problems = []
  }
  editor.show(problems)
  showProblems()
  if (!failure && problems.every(({ severity }) => severity === 'warning')) showPicture()
}

let readTimer: ReturnType<typeof setTimeout> | undefined
const editor = createEditor(find('editor'), 'text-heading', () => {
  exampleChooser.value = OWN_MAP
  optional(() =>
    sessionStorage.setItem('map', JSON.stringify({ link: linkOf(), text: editor.text() })),
  )
  clearTimeout(readTimer)
  readTimer = setTimeout(read, 200)
})

const open = (text: string, chosen: string) => {
  clearTimeout(readTimer)
  exampleChooser.value = chosen
  // The drawing of another map would be confusing next to an error.
  floors = []
  label = ''
  showPicture()
  editor.open(text)
  return read()
}

/** Opens the map from before a reload, the one in the link, or an example. */
const openFirst = async () => {
  const saved = optional(() => JSON.parse(sessionStorage.getItem('map') ?? 'null'))
  if (saved?.link === linkOf() && typeof saved?.text === 'string') return open(saved.text, OWN_MAP)
  const packed = location.hash.slice(1)
  const text = packed ? await unpack(packed) : undefined
  if (text !== undefined) return open(text, OWN_MAP)
  if (packed) showNotice('badLink')
  const id = new URLSearchParams(location.search).get('example')
  const example = examples.find((example) => example.id === id) ?? examples[0]
  return open(example.text, example.id)
}

exampleChooser.addEventListener('change', () => {
  const example = examples.find(({ id }) => id === exampleChooser.value)
  if (!example) return
  history.replaceState(null, '', `${location.pathname}?example=${example.id}`)
  optional(() => sessionStorage.removeItem('map'))
  open(example.text, example.id)
})

floorChooser.addEventListener('change', () => {
  label = floorChooser.value
  showPicture()
})

find('format').addEventListener('click', async () => {
  const source = editor.text()
  const formatted = await parser.format(source).catch(() => undefined)
  if (formatted === undefined) showNotice('notFormatted')
  // The text can have changed in the meantime.
  else if (editor.text() === source) editor.replace(formatted)
})

find('share').addEventListener('click', async () => {
  const text = editor.text()
  history.replaceState(null, '', `${location.pathname}#${await pack(text)}`)
  optional(() => sessionStorage.setItem('map', JSON.stringify({ link: linkOf(), text })))
  try {
    await navigator.clipboard.writeText(location.href)
    showNotice('copied')
  } catch {
    showNotice('notCopied')
  }
})

window.addEventListener('hashchange', openFirst)

openFirst()
