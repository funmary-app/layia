import type { Scan } from './scan'

const find = (text: string, pattern: RegExp) => [
  ...new Set([...text.matchAll(pattern)].map(([, word = '']) => word)),
]

/** The kinds and IDs that a file uses. */
export const findKindsAndIds = ({ words }: Scan) => ({
  kinds: find(words, /(?<=\s)\.([a-z][a-z0-9-]*)/g),
  ids: find(words, /(?<=\s[A-Za-z0-9-]*)#([a-z][a-z0-9-]*)/g),
})

/** The variables that a style sheet gives a value to. */
export const findVariables = (css: string) => find(css, /(?<![\w-])(--[\w-]+)\s*:/g)

/** The classes that a drawing always has, from the specification. */
export const drawingClasses = {
  layia: 'The whole drawing',
  'layia-outline': 'The shape of the floor',
  'layia-room': 'Every room that is not a point',
  'layia-point': 'Every point',
  'layia-door': 'Every door',
  'layia-window': 'Every window',
  'layia-name': 'The name of a room or a point',
}

/** The colors that a drawing takes from variables, from the specification. */
export const drawingVariables = {
  '--layia-background': 'Behind the map',
  '--layia-floor': 'The floor, inside its outline',
  '--layia-room': 'The rooms',
  '--layia-wall': 'The lines around the floor and the rooms',
  '--layia-door': 'The doors',
  '--layia-window': 'The windows',
  '--layia-point': 'The points',
  '--layia-text': 'The names',
}

export const warningCodes = {
  'rooms-overlap': 'Two rooms in the same block share a place',
  'room-outside': 'A room is not completely inside the room that contains it',
  'cut-misses': 'A cut removes nothing',
  'add-apart': 'An add does not touch the rest of its room or outline',
  'sides-cross': 'The sides of a polygon cross each other',
  'shape-empty': 'The sides of a polygon surround nothing, or cuts remove a whole room or outline',
  'wall-missing': 'A door or a window is not on a wall',
  'door-unclear': 'It is unclear what a door connects, or in which direction',
  'route-broken': 'There is no way from one stop of a route to the next',
}
