///|
fn Elements::take_position(self : Elements) -> Point raise LayiaError {
  if !self.take_keyword("at") {
    self.finish()
    reject(self.line, "write the position, such as at 0,0")
  }
  let (x, y) = self.require(
    text => numbers(text, ','),
    "a position without spaces after at, such as at 0,0",
  )
  { x, y, }
}

///|
/// Reads `at X,Y turn ANGLE`. The second result tells whether the turn is written.
fn Elements::take_place(
  self : Elements,
  outer : Frame,
) -> (Frame, Bool) raise LayiaError {
  let { x, y, } = self.take_position()
  let turned = self.take_keyword("turn")
  let turn = if turned {
    self.require(angle, "an angle after turn, such as turn 30deg")
  } else {
    0
  }
  ({ origin: outer.locate(x, y), turn: outer.turn + turn, }, turned)
}

///|
fn angle(text : StringView) -> Double? {
  text.strip_suffix("deg").bind(number)
}

///|
fn Elements::take_shape(
  self : Elements,
  frame : Frame,
) -> Path? raise LayiaError {
  if self.take_keyword("shape") {
    return Some(self.take_polygon(frame))
  }
  self.take_size().map(size => size.path(frame, self.line))
}

///|
priv struct Size {
  width : Double
  height : Double
  is_round : Bool
}

///|
fn Size::path(self : Size, frame : Frame, line : Int32) -> Path {
  if self.is_round {
    ellipse(frame, self.width, self.height, line)
  } else {
    rectangle(frame, self.width, self.height, line)
  }
}

///|
/// Reads `WIDTHxHEIGHT` or `WIDTHxHEIGHT round`.
fn Elements::take_size(self : Elements) -> Size? raise LayiaError {
  guard self.take(text => numbers(text, 'x')) is Some(size) else { None }
  reject_empty_size(size, self.line)
  let (width, height) = size
  Some({ width, height, is_round: self.take_keyword("round"), })
}

///|
fn reject_empty_size(
  size : (Double, Double),
  line : Int32,
) -> Unit raise LayiaError {
  if size.0 <= 0 || size.1 <= 0 {
    reject(line, "the width and the height must be greater than 0")
  }
}

///|
priv struct ShapePoint {
  /// Whether an arc passes the point, as in `~2,0`.
  is_arc : Bool
  point : Point
}

///|
fn shape_point(text : StringView) -> ShapePoint? {
  let (is_arc, position) = match text {
    ['~', .. rest] => (true, rest)
    _ => (false, text)
  }
  guard numbers(position, ',') is Some((x, y)) else { None }
  Some({ is_arc, point: { x, y, }, })
}

///|
fn Elements::take_polygon(
  self : Elements,
  frame : Frame,
) -> Path raise LayiaError {
  let written = []
  while self.take(shape_point) is Some(point) {
    written.push(point)
  }
  guard written is [first, second, _, ..] else {
    reject(
      self.line,
      "a shape needs at least 3 points, without spaces inside them",
    )
  }
  for index, current in written {
    let previous = written[(index + written.length() - 1) % written.length()]
    if current.point.is_same(previous.point) {
      reject(
        self.line,
        "\{current.point.x},\{current.point.y} is the same as the point before it; the last point joins the first",
      )
    }
  }
  if written
    .iter()
    .all(other => other.point.is_on_line(first.point, second.point)) {
    reject(self.line, "the points of a shape cannot all be on one line")
  }
  let sides = []
  if written.iter().all(other => other.is_arc) {
    let loop_ = written.map(other => other.point)
    sides.append(self.curve(frame, [..loop_, loop_[0]], is_closed=true))
  } else if first.is_arc {
    reject(self.line, "a shape with corners starts with a point without ~")
  } else {
    let mut points = [first.point]
    for index in 1..<=written.length() {
      let { is_arc, point, } = written[index % written.length()]
      points.push(point)
      if is_arc {
        continue
      }
      match points {
        [_, _] =>
          // The last point and the first are joined without saying so.
          if index < written.length() {
            sides.push({ to: frame.locate(point.x, point.y), arc: None, })
          }
        [from, through, to] => {
          if through.is_on_line(from, to) {
            reject(
              self.line,
              "~\{through.x},\{through.y} is in line with the points around it, so there is no arc",
            )
          }
          sides.append(arc_through(frame, from, through, to))
        }
        _ => sides.append(self.curve(frame, points, is_closed=false))
      }
      points = [point]
    }
  }
  { line: self.line, start: frame.locate(first.point.x, first.point.y), sides, }
}

///|
fn Elements::curve(
  self : Elements,
  frame : Frame,
  points : Array[Point],
  is_closed~ : Bool,
) -> Array[Side] raise LayiaError {
  if points.iter().all(point => point.is_on_line(points[0], points[1])) {
    reject(
      self.line,
      "~\{points[1].x},\{points[1].y} is in line with the points around it, so there is no curve",
    )
  }
  match curve_through(frame, points, is_closed~) {
    Ok(sides) => sides
    Err(point) =>
      reject(
        self.line,
        "the curve turns too sharply at ~\{point.x},\{point.y}; add a point with ~ next to it, or make it a corner without ~",
      )
  }
}
