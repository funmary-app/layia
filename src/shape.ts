import type { Path, Point } from './building'
import type { Elements } from './elements'
import { fail } from './error'
import {
  type Corner,
  ellipse,
  type Frame,
  isOnLine,
  isSamePoint,
  nest,
  polygon,
  rectangle,
} from './geometry'
import { NUMBER, toNumber } from './property'

const PAIR = new RegExp(`^(${NUMBER}),(${NUMBER})$`)
const SIZE = new RegExp(`^(${NUMBER})x(${NUMBER})$`)
const ANGLE = new RegExp(`^(${NUMBER})deg$`)
const SHAPE_POINT = new RegExp(`^(~?)(${NUMBER}),(${NUMBER})$`)

const toPoint = (x: string, y: string): Point => [toNumber(x), toNumber(y)]

/** Reads `at X,Y turn ANGLE`. `turned` tells whether the turn is written. */
export const takePlace = (elements: Elements, outer: Frame) => {
  elements.requireWord(/^at$/, 'the position, such as at 0,0')
  const [, x, y] = elements.requireWord(PAIR, 'a position without spaces after at, such as at 0,0')
  const turned = elements.takeWord(/^turn$/) !== null
  const turn = turned
    ? toNumber(elements.requireWord(ANGLE, 'an angle after turn, such as turn 30deg')[1])
    : 0
  return { frame: nest(outer, toPoint(x, y), turn), turned }
}

export const takeShape = (elements: Elements, frame: Frame, line: number): Path | undefined => {
  if (elements.takeWord(/^shape$/)) return takePolygon(elements, frame, line)
  const written = elements.takeWord(SIZE)
  if (!written) return undefined
  const size = toPoint(written[1], written[2])
  if (size[0] <= 0 || size[1] <= 0) fail(line, 'the width and the height must be greater than 0')
  return elements.takeWord(/^round$/) ? ellipse(frame, size) : rectangle(frame, size)
}

const takePolygon = (elements: Elements, frame: Frame, line: number) => {
  const written = [...takePoints(elements)]
  if (written.length < 3) fail(line, 'a shape needs at least 3 points, without spaces inside them')
  if (written[0].isArc) fail(line, 'a shape cannot start with a ~ point')
  const start = written[0].point

  const corners: Corner[] = []
  for (const [index, { point, isArc }] of written.entries()) {
    const previous = written.at(index - 1) ?? written[0]
    const next = written[index + 1] ?? written[0]
    if (isSamePoint(previous.point, point)) {
      fail(line, `${point} is the same as the point before it; the last point joins the first`)
    }
    if (isArc) {
      if (next.isArc) fail(line, 'write a point without ~ between two ~ points')
      if (isOnLine(point, previous.point, next.point)) {
        fail(line, `~${point} is in line with the points around it, so there is no arc`)
      }
      corners.push({ to: next.point, through: point })
    } else if (index > 0 && !previous.isArc) {
      corners.push({ to: point })
    }
  }
  if (written.every(({ point }) => isOnLine(point, start, written[1].point))) {
    fail(line, 'the points of a shape cannot all be on one line')
  }
  return polygon(frame, start, corners)
}

function* takePoints({ takeWord }: Elements) {
  for (;;) {
    const written = takeWord(SHAPE_POINT)
    if (!written) return
    yield { isArc: written[1] === '~', point: toPoint(written[2], written[3]) }
  }
}
