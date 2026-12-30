///|
/// Lengths that differ by less than this are the same.
const TOLERANCE = 0.000001

///|
/// Where the coordinates inside a room start, and how far they are turned in degrees clockwise.
priv struct Frame {
  origin : Point
  turn : Double
}

///|
fn Frame::locate(self : Frame, x : Double, y : Double) -> Point {
  let (cos, sin) = unit_vector(self.turn)
  {
    x: self.origin.x + x * cos - y * sin,
    y: self.origin.y + x * sin + y * cos,
  }
}

///|
fn unit_vector(degrees : Double) -> (Double, Double) {
  let radians = degrees * @math.PI / 180.0
  let (cos, sin) = (@math.cos(radians), @math.sin(radians))
  // Right angles have to be exact, or a turned rectangle gets corners such as 6.1e-17.
  if degrees % 90.0 == 0.0 {
    (cos.round(), sin.round())
  } else {
    (cos, sin)
  }
}

///|
fn rectangle(
  frame : Frame,
  width : Double,
  height : Double,
  line : Int32,
) -> Path {
  {
    line,
    start: frame.origin,
    sides: [
      { to: frame.locate(width, 0), arc: None, },
      { to: frame.locate(width, height), arc: None, },
      { to: frame.locate(0, height), arc: None, },
    ],
  }
}

///|
fn ellipse(
  frame : Frame,
  width : Double,
  height : Double,
  line : Int32,
) -> Path {
  let top = frame.locate(width / 2, 0)
  let arc = Some({
    radii: { x: width / 2, y: height / 2, },
    turn: frame.turn,
    clockwise: true,
  })
  {
    line,
    start: top,
    sides: [{ to: frame.locate(width / 2, height), arc, }, { to: top, arc, }],
  }
}

///|
/// Returns the arc of a circle, in two halves if it covers more than half of the circle.
fn arc_through(
  frame : Frame,
  from : Point,
  through : Point,
  to : Point,
) -> Array[Side] {
  let a = through.minus(from)
  let b = to.minus(from)
  let cross = a.x * b.y - a.y * b.x
  let clockwise = cross > 0
  // Counting from `from` keeps the squares small, so that shapes far from the origin stay exact.
  let center = {
    x: from.x + (b.y * a.dot(a) - a.y * b.dot(b)) / (2 * cross),
    y: from.y + (a.x * b.dot(b) - b.x * a.dot(a)) / (2 * cross),
  }
  let radius = center.minus(from).length()
  let arc = Some({
    radii: { x: radius, y: radius, },
    turn: frame.turn,
    clockwise,
  })
  let end = { to: frame.locate(to.x, to.y), arc, }

  // The angle at a point of a circle is less than 90 degrees if the arc is more than half of it.
  let c = to.minus(through)
  if -a.dot(c) <= TOLERANCE * a.length() * c.length() {
    return [end]
  }
  let scale = (if clockwise { radius } else { -radius }) / b.length()
  let middle = frame.locate(center.x + b.y * scale, center.y - b.x * scale)
  [{ to: middle, arc, }, end]
}

///|
fn Point::minus(self : Point, other : Point) -> Point {
  { x: self.x - other.x, y: self.y - other.y, }
}

///|
fn Point::dot(self : Point, other : Point) -> Double {
  self.x * other.x + self.y * other.y
}

///|
fn Point::length(self : Point) -> Double {
  self.dot(self).sqrt()
}

///|
fn Point::is_same(self : Point, other : Point) -> Bool {
  self.minus(other).length() < TOLERANCE
}

///|
fn Point::is_on_line(self : Point, from : Point, to : Point) -> Bool {
  let line = to.minus(from)
  let point = self.minus(from)
  let cross = line.x * point.y - line.y * point.x
  cross.abs() < TOLERANCE * line.length() || line.length() < TOLERANCE
}

///|
/// Returns the part of a ring from `start` over `sweep` degrees, counted clockwise from the top. Without a hole, it is a slice that ends in the center.
fn sector(
  frame : Frame,
  size : (Double, Double),
  hole : (Double, Double)?,
  start : Double,
  sweep : Double,
  line : Int32,
) -> Path {
  let end = start + sweep
  // An arc covers at most half of its ellipse.
  let stops = if sweep > 180.0 + TOLERANCE {
    [start, start + sweep / 2, end]
  } else {
    [start, end]
  }
  let radii_of = (size : (Double, Double)) => { x: size.0 / 2, y: size.1 / 2, }
  let point_at = (radii : Point, degrees : Double) => {
    let (cos, sin) = unit_vector(degrees)
    frame.locate(size.0 / 2 + radii.x * sin, size.1 / 2 - radii.y * cos)
  }
  let outer = radii_of(size)
  let sides = stops[1:].map(degrees => {
    to: point_at(outer, degrees),
    arc: Some({ radii: outer, turn: frame.turn, clockwise: true, }),
  })
  match hole {
    None => sides.push({ to: frame.locate(size.0 / 2, size.1 / 2), arc: None, })
    Some(hole) => {
      let inner = radii_of(hole)
      let arc = Some({ radii: inner, turn: frame.turn, clockwise: false, })
      sides.push({ to: point_at(inner, end), arc: None, })
      for degrees in stops[:stops.length() - 1].rev() {
        sides.push({ to: point_at(inner, degrees), arc, })
      }
    }
  }
  { line, start: point_at(outer, start), sides, }
}
