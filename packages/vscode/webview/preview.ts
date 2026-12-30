import type { FromPreview, PreviewFloor, Selection, ToPreview } from '../src/preview-messages'

declare const acquireVsCodeApi: () => { postMessage: (message: FromPreview) => void }

type View = { x: number; y: number; width: number; height: number }

const editor = acquireVsCodeApi()

const find = <T extends HTMLElement>(id: string) => {
  const element = document.getElementById(id)
  if (!element) throw new Error(`there is no #${id}`)
  return element as T
}

const chooser = find<HTMLSelectElement>('floor')
const problem = find('problem')
const map = find('map')
// The CSS of the map must not change the buttons around it.
const shadow = map.attachShadow({ mode: 'open' })
const ownStyle = new CSSStyleSheet()
ownStyle.replaceSync(`
  svg { width: 100%; height: 100%; display: block; touch-action: none }
  [data-line] { cursor: pointer }
  [data-selected] > path, [data-selected] > circle, path[data-selected], line[data-selected] {
    stroke: var(--vscode-focusBorder, #0078d4) !important;
    stroke-width: 3px !important;
  }
`)
shadow.adoptedStyleSheets = [ownStyle]

let floors: PreviewFloor[] = []
let current = ''
let selection: Selection | undefined
const views = new Map<string, View>()
let shownSvg: string | undefined

const drawing = () => shadow.querySelector('svg')

const setView = (view: View) => {
  views.set(current, view)
  drawing()?.setAttribute('viewBox', Object.values(view).join(' '))
}

const viewOf = (svg: SVGSVGElement): View => {
  const { x, y, width, height } = svg.viewBox.baseVal
  return { x, y, width, height }
}

const zoom = (factor: number, center?: { x: number; y: number }) => {
  const svg = drawing()
  if (!svg) return
  const { x, y, width, height } = viewOf(svg)
  const { x: toX, y: toY } = center ?? { x: x + width / 2, y: y + height / 2 }
  setView({
    x: toX - (toX - x) / factor,
    y: toY - (toY - y) / factor,
    width: width / factor,
    height: height / factor,
  })
}

const pan = (x: number, y: number) => {
  const svg = drawing()
  if (!svg) return
  const view = viewOf(svg)
  setView({ ...view, x: view.x + x, y: view.y + y })
}

const pointOf = (svg: SVGSVGElement, { clientX, clientY }: MouseEvent) =>
  new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()?.inverse())

const showSelection = () => {
  for (const element of shadow.querySelectorAll('[data-selected]')) {
    element.removeAttribute('data-selected')
  }
  const floor = floors.find(({ label }) => label === current)
  if (!selection || selection.file !== floor?.file) return
  for (const element of shadow.querySelectorAll(`[data-line="${selection.line}"]`)) {
    element.setAttribute('data-selected', '')
  }
}

const showFloor = () => {
  const floor = floors.find(({ label }) => label === current)
  // Replacing the same drawing in the middle of a click would lose the click.
  if (floor?.svg !== shownSvg) {
    shownSvg = floor?.svg
    drawing()?.remove()
    if (!floor) return
    const { documentElement } = new DOMParser().parseFromString(floor.svg, 'image/svg+xml')
    shadow.append(document.importNode(documentElement, true))
  }
  const view = views.get(current)
  if (view) setView(view)
  showSelection()
}

const select = (next: Selection) => {
  selection = next
  const inFile = floors.filter(({ file }) => file === next.file)
  const isShown = inFile.some(({ label }) => label === current)
  const holdsLine = ({ svg }: PreviewFloor) => svg.includes(`data-line="${next.line}"`)
  const other = inFile.find(holdsLine)
  const shown = inFile.find(({ label }) => label === current)
  if (other && !(isShown && shown && holdsLine(shown))) {
    current = other.label
    chooser.value = current
    showFloor()
  }
  showSelection()
}

const showMap = (next: PreviewFloor[]) => {
  floors = next
  if (!floors.some(({ label }) => label === current)) current = floors[0]?.label ?? ''
  chooser.replaceChildren(
    ...floors.map(({ label, name }) => new Option(name ? `${label}: ${name}` : label, label)),
  )
  chooser.value = current
  chooser.disabled = floors.length < 2
  showFloor()
}

let building = ''

window.addEventListener('message', ({ data }: MessageEvent<ToPreview>) => {
  problem.hidden = data.type !== 'problem' && (data.type !== 'select' || problem.hidden)
  if (data.type === 'problem') problem.textContent = data.message
  if (data.type === 'select') select(data.selection)
  if (data.type === 'map') {
    if (data.building !== building) {
      views.clear()
      shownSvg = undefined
    }
    building = data.building
    showMap(data.floors)
    if (data.selection) select(data.selection)
  }
})

chooser.addEventListener('change', () => {
  current = chooser.value
  showFloor()
})

const fit = () => {
  views.delete(current)
  shownSvg = undefined
  showFloor()
}

find('in').addEventListener('click', () => zoom(1.4))
find('out').addEventListener('click', () => zoom(1 / 1.4))
find('fit').addEventListener('click', fit)

map.addEventListener(
  'wheel',
  (event) => {
    event.preventDefault()
    const svg = drawing()
    if (svg) zoom(1.0015 ** -event.deltaY, pointOf(svg, event))
  },
  { passive: false },
)

map.addEventListener('keydown', (event) => {
  const svg = drawing()
  if (!svg || event.ctrlKey || event.metaKey || event.altKey) return
  const { width, height } = viewOf(svg)
  const actions: Record<string, () => void> = {
    '+': () => zoom(1.4),
    '-': () => zoom(1 / 1.4),
    '0': fit,
    ArrowLeft: () => pan(-width / 10, 0),
    ArrowRight: () => pan(width / 10, 0),
    ArrowUp: () => pan(0, -height / 10),
    ArrowDown: () => pan(0, height / 10),
  }
  const action = actions[event.key]
  if (!action) return
  event.preventDefault()
  action()
})

let pressed: { x: number; y: number } | undefined
let grabbed: { x: number; y: number } | undefined
let hasMoved = false

map.addEventListener('pointerdown', (event) => {
  const svg = drawing()
  if (!svg || event.button !== 0) return
  pressed = { x: event.clientX, y: event.clientY }
  grabbed = pointOf(svg, event)
  hasMoved = false
})

map.addEventListener('pointermove', (event) => {
  const svg = drawing()
  if (!svg || !pressed || !grabbed) return
  // A click with an unsteady hand is still a click.
  if (!hasMoved && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 3) return
  hasMoved = true
  map.setPointerCapture(event.pointerId)
  const { x, y } = pointOf(svg, event)
  pan(grabbed.x - x, grabbed.y - y)
})

for (const type of ['pointerup', 'pointercancel']) {
  map.addEventListener(type, () => {
    grabbed = undefined
  })
}

shadow.addEventListener('click', ({ target }) => {
  if (hasMoved || !(target instanceof Element)) return
  const line = Number(target.closest('[data-line]')?.getAttribute('data-line'))
  if (!line) return
  const file = floors.find(({ label }) => label === current)?.file
  editor.postMessage({ type: 'reveal', line, ...(file && { file }) })
})

editor.postMessage({ type: 'ready' })
