import { createEditor } from './editor'
import { examples } from './examples'
import { createParser, TimeLimitError } from './parser'
import type { Floor, Problem } from './read-map'
import { pack, unpack } from './share'
import {
  isLanguage,
  type Language,
  lineText,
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
const languageChooser = find<HTMLSelectElement>('language')
const floorChooser = find<HTMLSelectElement>('floor')
const picture = find<HTMLImageElement>('picture')
const download = find<HTMLAnchorElement>('download')

const OWN_MAP = 'own'

/** Reads or writes a value that a visit can do without, because a browser can forbid it. */
const optional = <Result>(use: () => Result) => {
  try {
    return use()
  } catch {
    return undefined
  }
}

const firstLanguage = (): Language => {
  if (document.documentElement.lang === 'ja') return 'ja'
  const saved = optional(() => localStorage.getItem('language'))
  if (isLanguage(saved)) return saved
  return navigator.languages.some((tag) => /^ja\b/.test(tag)) ? 'ja' : 'en'
}

let language = firstLanguage()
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
    sessionStorage.setItem('map', JSON.stringify({ link: location.hash, text: editor.text() })),
  )
  clearTimeout(readTimer)
  readTimer = setTimeout(read, 200)
})

const showTexts = () => {
  document.documentElement.lang = language
  document.title = texts[language].title
  find<HTMLAnchorElement>('about').href = language === 'en' ? '/' : `/${language}/`
  for (const element of document.querySelectorAll<HTMLElement>('[data-text]')) {
    element.textContent = texts[language][element.dataset.text as TextName]
  }
  const { value } = exampleChooser
  exampleChooser.replaceChildren(
    ...examples.map(({ id, names }) => new Option(names[language], id)),
    new Option(texts[language].ownMap, OWN_MAP),
  )
  exampleChooser.value = value
}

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

/** Opens the map in the link, the one from before a reload, or the first example. */
const openFirst = async () => {
  const link = location.hash
  const saved = optional(() => JSON.parse(sessionStorage.getItem('map') ?? 'null'))
  if (saved?.link === link && typeof saved?.text === 'string') return open(saved.text, OWN_MAP)
  const text = link.length > 1 ? await unpack(link.slice(1)) : undefined
  if (text !== undefined) return open(text, OWN_MAP)
  if (link.length > 1) showNotice('badLink')
  return open(examples[0].text, examples[0].id)
}

exampleChooser.addEventListener('change', () => {
  const example = examples.find(({ id }) => id === exampleChooser.value)
  if (!example) return
  history.replaceState(null, '', location.pathname + location.search)
  optional(() => sessionStorage.removeItem('map'))
  open(example.text, example.id)
})

languageChooser.addEventListener('change', () => {
  if (!isLanguage(languageChooser.value)) return
  language = languageChooser.value
  optional(() => localStorage.setItem('language', language))
  // A reload then shows the same language, and the map stays as it is.
  const folder = language === 'en' ? '' : `/${language}`
  history.replaceState(null, '', `${folder}/playground/${location.search}${location.hash}`)
  showTexts()
  showProblems()
  showPicture()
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
  history.replaceState(null, '', `#${await pack(text)}`)
  optional(() => sessionStorage.setItem('map', JSON.stringify({ link: location.hash, text })))
  try {
    await navigator.clipboard.writeText(location.href)
    showNotice('copied')
  } catch {
    showNotice('notCopied')
  }
})

window.addEventListener('hashchange', openFirst)

languageChooser.value = language
showTexts()
openFirst()
