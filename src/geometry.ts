import type { Path, Point, Side } from './building'

/** Lengths and angles that differ by less than this are the same. */
export const TOLERANCE = 0.000001

/** Where the coordinates inside a room start, and how far they are turned in degrees clockwise. */
export type Frame = { origin: Point; turn: number }

/** `through` is a point that the arc from the previous corner to this one passes. */
export type Corner = { to: Point; through?: Point }

const FULL_TURN = 2 * Math.PI

// Right angles have to be exact, or a turned rectangle gets corners such as 6.1e-17.
const unitVector = (degrees: number): Point => {
  const radians = (degrees * Math.PI) / 180
  const vector: Point = [Math.cos(radians), Math.sin(radians)]
  return degrees % 90 === 0 ? [Math.round(vector[0]), Math.round(vector[1])] : vector
}

export const locate = ({ origin, turn }: Frame, [x, y]: Point): Point => {
  const [cos, sin] = unitVector(turn)
  return [origin[0] + x * cos - y * sin, origin[1] + x * sin + y * cos]
}

export const nest = (outer: Frame, at: Point, turn: number): Frame => ({
  origin: locate(outer, at),
  turn: outer.turn + turn,
})

export const rectangle = (frame: Frame, [width, height]: Point): Path => ({
  start: frame.origin,
  sides: [
    { to: locate(frame, [width, 0]) },
    { to: locate(frame, [width, height]) },
    { to: locate(frame, [0, height]) },
  ],
})

export const ellipse = (frame: Frame, [width, height]: Point): Path => {
  const top = locate(frame, [width / 2, 0])
  const arc = { radii: [width / 2, height / 2] as Point, turn: frame.turn, clockwise: true }
  return {
    start: top,
    sides: [
      { to: locate(frame, [width / 2, height]), arc },
      { to: top, arc },
    ],
  }
}

export const polygon = (frame: Frame, start: Point, corners: Corner[]): Path => ({
  start: locate(frame, start),
  sides: corners.flatMap(({ to, through }, index) =>
    through
      ? arcThrough(frame, corners[index - 1]?.to ?? start, through, to)
      : [{ to: locate(frame, to) }],
  ),
})

const arcThrough = (frame: Frame, from: Point, through: Point, to: Point): Side[] => {
  const center = circleCenter(from, through, to)
  const angleOf = ([x, y]: Point) => Math.atan2(y - center[1], x - center[0])
  const start = angleOf(from)
  const clockwiseTo = (point: Point) => (angleOf(point) - start + 2 * FULL_TURN) % FULL_TURN
  const clockwise = clockwiseTo(through) < clockwiseTo(to)
  const sweep = clockwise ? clockwiseTo(to) : clockwiseTo(to) - FULL_TURN
  const radius = Math.hypot(from[0] - center[0], from[1] - center[1])
  const arc = { radii: [radius, radius] as Point, turn: frame.turn, clockwise }
  const end = { to: locate(frame, to), arc }
  if (Math.abs(sweep) <= Math.PI + TOLERANCE) return [end]
  const middle: Point = [
    center[0] + radius * Math.cos(start + sweep / 2),
    center[1] + radius * Math.sin(start + sweep / 2),
  ]
  return [{ to: locate(frame, middle), arc }, end]
}

const circleCenter = (a: Point, b: Point, c: Point): Point => {
  // Counting from a keeps the squares small, so that shapes far from the origin stay exact.
  const [bx, by] = [b[0] - a[0], b[1] - a[1]]
  const [cx, cy] = [c[0] - a[0], c[1] - a[1]]
  const [b2, c2] = [bx * bx + by * by, cx * cx + cy * cy]
  const double = 2 * (bx * cy - by * cx)
  return [a[0] + (cy * b2 - by * c2) / double, a[1] + (bx * c2 - cx * b2) / double]
}

export const isSamePoint = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < TOLERANCE

export const isOnLine = (point: Point, from: Point, to: Point) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dy)
  const cross = dx * (point[1] - from[1]) - dy * (point[0] - from[0])
  return length < TOLERANCE || Math.abs(cross) / length < TOLERANCE
}
