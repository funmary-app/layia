///|
/// Drawing takes more work than a check, because it also looks for the places of names.
const MAX_DRAWING_EFFORT = 20_000_000

///|
/// Everything about a floor that does not depend on its label.
priv struct Plan {
  /// The `d` of the path around all outlines.
  outline : String?
  shapes : Array[Shape]
  /// The ends of all doors and windows, in the order of `collect_marks`.
  lines : Array[(Point, Point)]
  bounds : Bounds
  /// The longer side of the floor.
  extent : Double
  /// Coordinates are rounded to a fraction with this denominator, because more digits cannot be seen.
  precision : Double
}

///|
/// The shape of a room that is not a point.
priv struct Shape {
  region : Region
  /// The `d` of its path.
  mut data : String
  /// Where its name can be.
  mut places : Array[Bounds]
  /// One for each of its rooms that are not points.
  inner : Array[Shape]
}

///|
/// The length of a door without an end, as a part of the longer side of the floor.
const DOOR_LENGTH = 0.014

///|
fn Effort::plan(self : Effort, floor : Floor) -> Plan raise LayiaError {
  let outlines = floor.outlines.map(outline => {
    self.line = outline.line
    self.measure_region(outline.parts, outline.cuts)
  })
  let shapes = self.measure_shapes(floor.rooms)
  let points = collect_points(floor.rooms)
  let marks = collect_marks(floor)
  let name_places = self.measure_name_places(floor.rooms)
  let around = [
    ..outlines.map(outline => outline.bounds),
    ..name_places,
    ..shapes.map(shape => shape.region.bounds),
    ..points.map(room => room.at.bounds()),
  ]
  for mark in marks {
    let { at, to, .. } = mark.opening
    around.push(at.bounds())
    around.push(to.unwrap_or(at).bounds())
  }
  let bounds = if around.is_empty() {
    { left: 0, top: 0, right: 0, bottom: 0, }
  } else {
    Bounds::around(around)
  }
  let longer = (bounds.right - bounds.left).max(bounds.bottom - bounds.top)
  let extent = if longer == 0 { 1.0 } else { longer }
  let precision = precision_for(extent)
  let lines = marks.map(mark => self.line_of(mark.opening, floor, extent))
  let outline = if outlines.is_empty() {
    None
  } else {
    self.line = floor.outlines[0].line
    Some(self.path_data(outlines, precision))
  }
  self.finish_shapes(floor.rooms, shapes, precision)
  { outline, shapes, lines, bounds, extent, precision, }
}

///|
fn Effort::measure_shapes(
  self : Effort,
  rooms : Array[Room],
) -> Array[Shape] raise LayiaError {
  rooms_with_shapes(rooms).map(room => {
    self.line = room.line
    let region = self.measure_region(room.parts, room.cuts)
    let inner = self.measure_shapes(room.rooms)
    { region, data: "", places: [], inner, }
  })
}

///|
/// Returns the bounds of the places for names, which can be outside of their rooms.
fn Effort::measure_name_places(
  self : Effort,
  rooms : Array[Room],
) -> Array[Bounds] raise LayiaError {
  let all = []
  for room in rooms {
    if room.name_place is Some(place) {
      all.push(self.measure(place).bounds)
    }
    all.append(self.measure_name_places(room.rooms))
  }
  all
}

///|
fn Effort::finish_shapes(
  self : Effort,
  rooms : Array[Room],
  shapes : Array[Shape],
  precision : Double,
) -> Unit raise LayiaError {
  for index, room in rooms_with_shapes(rooms) {
    let shape = shapes[index]
    let { region, inner, .. } = shape
    self.line = room.line
    shape.data = self.path_data([region], precision)
    if room.name_place is Some(place) {
      shape.places = self.free_places(self.measure_region([place], []), [])
    } else if room.name != "" {
      shape.places = self.free_places(region, inner.map(shape => shape.region))
    }
    self.finish_shapes(room.rooms, inner, precision)
  }
}

///|
fn rooms_with_shapes(rooms : Array[Room]) -> Array[Room] {
  rooms.filter(room => !room.parts.is_empty())
}

///|
/// Returns the `d` of the path around all regions together.
fn Effort::path_data(
  self : Effort,
  regions : Array[Region],
  precision : Double,
) -> String raise LayiaError {
  let data = StringBuilder()
  if regions is [{ parts: [{ path, .. }], cuts: [], .. }] {
    data.write_string("M\{pair(path.start, precision)}")
    for side in path.sides {
      match side.arc {
        None => data.write_string("L")
        Some({ radii, turn, clockwise, }) => {
          let sweep = if clockwise { 1 } else { 0 }
          let radii = pair(radii, precision)
          data.write_string("A\{radii} \{turn} 0 \{sweep} ")
        }
      }
      data.write_string(pair(side.to, precision))
    }
    data.write_string("Z")
  } else {
    for corners in self.contours(regions) {
      for index, corner in corners {
        data.write_string(if index == 0 { "M" } else { "L" })
        data.write_string(pair(corner, precision))
      }
      data.write_string("Z")
    }
  }
  data.to_string()
}

///|
/// Returns the denominator that keeps about 6 digits of a coordinate, for something of this size.
fn precision_for(extent : Double) -> Double {
  let mut precision = 1.0
  while extent * precision < 100_000 && precision < 1.0e15 {
    precision *= 10
  }
  precision
}

///|
fn pair(point : Point, precision : Double) -> String {
  "\{round(point.x, precision)},\{round(point.y, precision)}"
}

///|
fn round(value : Double, precision : Double) -> String {
  let rounded = (value * precision).round() / precision
  // A negative zero would be written as -0.
  if rounded == 0 {
    "0"
  } else {
    rounded.to_string()
  }
}

///|
/// Returns the ends of a door or window. Without `to`, it gets a length and the direction of its wall.
fn Effort::line_of(
  self : Effort,
  opening : Opening,
  floor : Floor,
  extent : Double,
) -> (Point, Point) raise LayiaError {
  let { at, to, .. } = opening
  if to is Some(to) {
    return (at, to)
  }
  self.line = opening.line
  let direction = self.wall_direction(opening, floor)
  let half = extent * DOOR_LENGTH / 2
  let across = direction.x * half
  let down = direction.y * half
  ({ x: at.x - across, y: at.y - down, }, { x: at.x + across, y: at.y + down, })
}

///|
/// A door or a window with its class.
priv struct Mark {
  class : String
  opening : Opening
}

///|
fn collect_points(rooms : Array[Room]) -> Array[Room] {
  let points = []
  for room in rooms {
    if room.parts.is_empty() {
      points.push(room)
    }
    points.append(collect_points(room.rooms))
  }
  points
}

///|
/// Returns the doors and windows of a floor in the order in which they are drawn.
fn collect_marks(floor : Floor) -> Array[Mark] {
  let marks = []
  letrec collect = (rooms : Array[Room]) => {
    for room in rooms {
      marks.append(marks_of(room.doors, room.windows))
      collect(room.rooms)
    }
  }
  collect(floor.rooms)
  marks.append(marks_of(floor.doors, floor.windows))
  marks
}

///|
/// Returns the doors and windows of one block.
fn marks_of(doors : Array[Opening], windows : Array[Opening]) -> Array[Mark] {
  [
    ..doors.map(opening => { class: "layia-door", opening, }),
    ..windows.map(opening => { class: "layia-window", opening, }),
  ]
}

///|
/// Returns the direction of the wall that a door or window is on, as a vector with the length 1. Without a wall, the length is 0.
fn Effort::wall_direction(
  self : Effort,
  opening : Opening,
  floor : Floor,
) -> Point raise LayiaError {
  let paths = []
  for place in opening.between {
    if place is Room(way) {
      let room = room_at(floor, way)
      paths.append(room.parts)
      paths.append(room.cuts)
    }
  }
  if paths.is_empty() && !opening.between.is_empty() {
    for outline in floor.outlines {
      paths.append(outline.parts)
      paths.append(outline.cuts)
    }
  }
  let mut direction = { x: 0.0, y: 0.0, }
  let mut nearest = 1.0 / 0.0
  for path in paths {
    let points = self.flatten(path)
    for index, point in points {
      let next = points[(index + 1) % points.length()]
      let side = next.minus(point)
      let length = side.length()
      guard length > TOLERANCE else { continue }
      let distance = opening.at.distance_to_line(point, next)
      if distance < nearest {
        nearest = distance
        direction = { x: side.x / length, y: side.y / length, }
      }
    }
  }
  direction
}

///|
fn room_at(floor : Floor, way : Array[Int32]) -> Room {
  let mut room = floor.rooms[way[0]]
  for index in way[1:] {
    room = room.rooms[index]
  }
  room
}

///|
fn Point::distance_to_line(self : Point, from : Point, to : Point) -> Double {
  let line = to.minus(from)
  let point = self.minus(from)
  let part = (point.dot(line) / line.dot(line)).max(0).min(1)
  point.minus({ x: line.x * part, y: line.y * part, }).length()
}
