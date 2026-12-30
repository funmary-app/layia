import { pathData } from '../../../_build/js/release/build/js/js.js'
import type { Area, Path } from './building'
import { LayiaError, type Mistake } from './error'

const pathToNumbers = ({ line, start, sides }: Path) => [
  line,
  ...start,
  sides.length,
  ...sides.flatMap(({ to, arc }) =>
    arc ? [...to, 1, ...arc.radii, arc.turn, arc.clockwise ? 1 : 0] : [...to, 0],
  ),
]

const areaToNumbers = ({ parts, cuts }: Area) => [
  parts.length,
  ...parts.flatMap(pathToNumbers),
  cuts.length,
  ...cuts.flatMap(pathToNumbers),
]

/**
 * Returns the `d` of an SVG path around a room or an outline, with every `add` and `cut` worked out.
 *
 * Several areas become one shape, which a floor needs for its `outlines`. The path needs `fill-rule="evenodd"`. For a point, the result is `''`.
 *
 * Throws a {@link LayiaError} if the shape is too complex to work out.
 *
 * @example
 * const [floor] = parse('floor 1 {\n  [Lobby] at 0,0 8x4 { cut at 6,0 2x2 }\n}').floors
 * toPathData(floor.rooms[0]) // 'M0,0L6,0L6,2L8,2L8,4L0,4Z'
 * toPathData(floor.outlines) // ''
 */
export const toPathData = (areas: Area | readonly Area[]) => {
  const all = 'parts' in areas ? [areas] : areas
  const outcome: { data: string } | { error: Mistake } = pathData([
    all.length,
    ...all.flatMap(areaToNumbers),
  ])
  if ('error' in outcome) throw new LayiaError(outcome.error)
  return outcome.data
}
