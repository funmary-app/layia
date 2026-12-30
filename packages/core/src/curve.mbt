///|
/// Joins all points with a smooth chain of circular arcs. If the curve is closed, the last point is the first one again.
/// Fails with a point that does not lie between its neighbors, because arcs cannot turn that sharply without a detour.
fn curve_through(
  frame : Frame,
  points : Array[Point],
  is_closed~ : Bool,
) -> Result[Array[Side], Point] {
  let last = points.length() - 1
  let directions = Array::make(points.length(), { x: 0.0, y: 0.0, })
  for index in 1..<=(if is_closed { last } else { last - 1 }) {
    let before = points[index].minus(points[index - 1])
    let after = points[if index == last { 1 } else { index + 1 }].minus(
      points[index],
    )
    guard direction_between(before, after) is Some(direction) else {
      return Err(points[index])
    }
    directions[index] = direction
  }
  if is_closed {
    directions[0] = directions[last]
  } else {
    directions[0] = directions[1].mirrored(points[1].minus(points[0]))
    directions[last] = directions[last - 1].mirrored(
      points[last].minus(points[last - 1]),
    )
  }
  let sides = []
  for index in 1..<=last {
    let from = points[index - 1]
    let to = points[index]
    let joint = joint_of_arcs(
      from,
      directions[index - 1],
      to,
      directions[index],
    )
    sides.push(arc_towards(frame, from, directions[index - 1], joint))
    // The second arc is found from its end, because its direction is known there.
    let back = directions[index].scaled(-1)
    let { arc, .. } = arc_towards(frame, to, back, joint)
    sides.push({
      to: frame.locate(to.x, to.y),
      arc: arc.map(arc => { ..arc, clockwise: !arc.clockwise, }),
    })
  }
  Ok(sides)
}

///|
/// The direction at the middle one of three points of the circle through them, or of the line if they are on one.
fn direction_between(before : Point, after : Point) -> Point? {
  let across = before.plus(after)
  if before.dot(across) <= TOLERANCE * before.length() * across.length() ||
    after.dot(across) <= TOLERANCE * after.length() * across.length() {
    return None
  }
  Some(
    before
    .scaled(1 / before.dot(before))
    .plus(after.scaled(1 / after.dot(after)))
    .unit(),
  )
}

///|
/// Where two arcs meet that leave `from` and reach `to` in the given directions, and have tangents of the same length.
fn joint_of_arcs(
  from : Point,
  leaving : Point,
  to : Point,
  arriving : Point,
) -> Point {
  let chord = to.minus(from)
  let along = chord.dot(leaving.plus(arriving))
  let bend = 2.0 * (1.0 - leaving.dot(arriving))
  let squared = chord.dot(chord)
  let tangent = squared / (along + (along * along + bend * squared).sqrt())
  from.plus(to).plus(leaving.minus(arriving).scaled(tangent)).scaled(0.5)
}

///|
/// The arc is never more than half a circle.
fn arc_towards(
  frame : Frame,
  from : Point,
  direction : Point,
  to : Point,
) -> Side {
  let chord = to.minus(from)
  let cross = direction.x * chord.y - direction.y * chord.x
  let arc = if cross.abs() <= TOLERANCE * chord.length() {
    None
  } else {
    let radius = chord.dot(chord) / (2 * cross.abs())
    Some({
      radii: { x: radius, y: radius, },
      turn: frame.turn,
      clockwise: cross > 0,
    })
  }
  { to: frame.locate(to.x, to.y), arc, }
}

///|
/// The direction in which a circle leaves one end of a chord, if this is the direction at the other end.
fn Point::mirrored(self : Point, chord : Point) -> Point {
  chord.scaled(2 * self.dot(chord) / chord.dot(chord)).minus(self)
}

///|
fn Point::plus(self : Point, other : Point) -> Point {
  { x: self.x + other.x, y: self.y + other.y, }
}

///|
fn Point::scaled(self : Point, factor : Double) -> Point {
  { x: self.x * factor, y: self.y * factor, }
}

///|
fn Point::unit(self : Point) -> Point {
  self.scaled(1 / self.length())
}
