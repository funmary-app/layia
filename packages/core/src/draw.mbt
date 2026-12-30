///|
/// The map of one floor.
pub(all) struct Drawing {
  /// The label of the floor.
  label : String
  name : String?
  /// An SVG document with the CSS of the file in it.
  svg : String
}

///|
/// Draws a map of each floor, in the order of the file.
///
/// `files` has the texts of the CSS files that the file names, by their paths. The drawings contain this CSS as it is, and it can load images from the network. Drawings of files from people you do not trust belong in an `<img>` element, where a browser loads nothing.
///
/// ```mbt check
/// test {
///   let building = @layia.parse("floor 1 {\n  [Lobby] at 0,0 8x4 .hall\n}")
///   let drawings = @layia.draw(building)
///   assert_eq(drawings.map(drawing => drawing.label), ["1"])
///   assert_true(drawings[0].svg.contains("class=\"layia-room hall\""))
/// }
/// ```
pub fn draw(
  building : Building,
  files~ : Map[String, String] = Map([]),
) -> Array[Drawing] raise LayiaError {
  let sheets = { files, scoped: Map([]), scoped_size: 0, }
  let effort : Effort = { spent: 0, limit: MAX_DRAWING_EFFORT, line: 1, }
  let styles = StringBuilder()
  write_element(styles, "style", DEFAULT_CSS)
  sheets.write(styles, building.styles)
  let styles = styles.to_string()
  let mut size = 0
  let mut previous : (Int32, String?, Plan)? = None
  building.floors.map(floor => {
    let plan = match previous {
      // These floors have the same shapes, and only their names can differ.
      Some((line, file, plan)) if line == floor.line && file == floor.file =>
        plan
      _ => in_file(floor.file, () => effort.plan(floor))
    }
    previous = Some((floor.line, floor.file, plan))
    let svg = in_file(floor.file, () => {
      draw_floor(floor, plan, styles, sheets, building.language)
    })
    size += svg.length()
    if size > MAX_DRAWINGS_SIZE {
      reject(floor.line, "the drawings of this file are too large")
    }
    { label: floor.label, name: floor.name, svg, }
  })
}

///|
/// The largest font size, as a part of the longer side of the floor.
const NAME_SIZE = 0.024

///|
/// The radius of a point, as a part of the longer side of the floor.
const POINT_SIZE = 0.008

///|
fn draw_floor(
  floor : Floor,
  plan : Plan,
  styles : String,
  sheets : Sheets,
  language : String?,
) -> String raise LayiaError {
  let { outline, shapes, lines, bounds, extent, precision, } = plan
  let drawer = { svg: StringBuilder(), extent, precision, sheets, }
  if outline is Some(data) {
    drawer.svg.write_string("<path class=\"layia-outline\"")
    if floor.outlines is [{ line, .. }] {
      write_attribute(drawer.svg, "data-line", line.to_string())
    }
    write_attribute(drawer.svg, "d", data)
    drawer.svg.write_string("/>\n")
  }
  drawer.draw_rooms(floor.rooms, shapes)
  let unread = lines.iter()
  drawer.draw_marks_of_rooms(floor.rooms, unread)
  drawer.draw_marks(marks_of(floor.doors, floor.windows), unread)
  let frame = Bounds::around([bounds, ..drawer.draw_points(floor.rooms)])

  let margin = extent * 0.02
  let head = StringBuilder()
  head.write_string("<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"layia\"")
  write_attribute(
    head,
    "viewBox",
    [
      drawer.round(frame.left - margin),
      drawer.round(frame.top - margin),
      drawer.round(frame.right - frame.left + margin * 2),
      drawer.round(frame.bottom - frame.top + margin * 2),
    ].join(" "),
  )
  if language is Some(language) {
    write_attribute(head, "lang", language)
  }
  if floor.file is Some(file) {
    write_attribute(head, "data-file", file)
  }
  // A shape whose sides cross would otherwise look different from what the format says.
  head.write_string(" fill-rule=\"evenodd\" role=\"img\">")
  write_element(head, "title", floor.name.unwrap_or(floor.label))
  head.write_string(styles)
  sheets.write(head, floor.styles)
  "\{head}\n\{drawer.svg}</svg>\n"
}

///|
priv struct Drawer {
  svg : StringBuilder
  extent : Double
  precision : Double
  sheets : Sheets
}

///|
/// Draws something that belongs to a room with the CSS of this room around it. The group is there even around a room alone, because the selectors in `@scope` do not match the element that contains the style sheet.
fn Drawer::draw_in_scope(
  self : Drawer,
  room : Room,
  draw : () -> Unit raise LayiaError,
) -> Unit raise LayiaError {
  if room.styles.is_empty() {
    return draw()
  }
  self.svg.write_string("<g>")
  self.sheets.write_scoped(self.svg, room.styles)
  self.svg.write_string("\n")
  draw()
  self.svg.write_string("</g>\n")
}

///|
/// Returns whether this is true for a room or for any room inside it.
fn Room::any(self : Room, is_match : (Room) -> Bool) -> Bool {
  is_match(self) || self.rooms.any(room => room.any(is_match))
}

///|
/// Draws the doors and windows after all rooms, because the rooms next to them would cover them.
fn Drawer::draw_marks_of_rooms(
  self : Drawer,
  rooms : Array[Room],
  lines : Iter[(Point, Point)],
) -> Unit raise LayiaError {
  for room in rooms {
    guard room.any(room => !room.doors.is_empty() || !room.windows.is_empty()) else {
      continue
    }
    self.draw_in_scope(room, () => {
      self.draw_marks(marks_of(room.doors, room.windows), lines)
      self.draw_marks_of_rooms(room.rooms, lines)
    })
  }
}

///|
/// Draws each mark on the next of the lines.
fn Drawer::draw_marks(
  self : Drawer,
  marks : Array[Mark],
  lines : Iter[(Point, Point)],
) -> Unit {
  for mark in marks {
    guard lines.next() is Some(line) else { return }
    self.draw_mark(mark, line)
  }
}

///|
/// Draws the points in these rooms, and returns where they and their names are.
fn Drawer::draw_points(
  self : Drawer,
  rooms : Array[Room],
) -> Array[Bounds] raise LayiaError {
  let places = []
  for room in rooms {
    guard room.any(room => room.parts.is_empty()) else { continue }
    self.draw_in_scope(room, () => {
      if room.parts.is_empty() {
        places.push(self.draw_point(room))
      }
      places.append(self.draw_points(room.rooms))
    })
  }
  places
}

///|
fn Drawer::round(self : Drawer, value : Double) -> String {
  round(value, self.precision)
}

///|
fn Drawer::draw_rooms(
  self : Drawer,
  rooms : Array[Room],
  shapes : Array[Shape],
) -> Unit raise LayiaError {
  for index, room in rooms_with_shapes(rooms) {
    self.draw_in_scope(room, () => self.draw_room(room, shapes[index]))
  }
}

///|
fn Drawer::draw_room(
  self : Drawer,
  room : Room,
  shape : Shape,
) -> Unit raise LayiaError {
  let { region, data, places, inner, } = shape
  self.open_group("layia-room", room)
  self.svg.write_string("<path")
  write_attribute(self.svg, "d", data)
  self.svg.write_string("/>")
  if !inner.is_empty() {
    self.svg.write_string("\n")
    self.draw_rooms(room.rooms, inner)
  }
  if room.name != "" {
    let label = place_label(
      room.name,
      room.wrap,
      places,
      region.bounds.center(),
      self.extent * NAME_SIZE,
    )
    if label is Some(label) {
      self.write_name(label)
    }
  }
  self.svg.write_string("</g>\n")
}

///|
/// Draws a room that is a point, and returns where its name is.
fn Drawer::draw_point(self : Drawer, room : Room) -> Bounds {
  let { x, y, } = room.at
  let radius = self.extent * POINT_SIZE
  let size = self.extent * NAME_SIZE * 0.8
  self.open_group("layia-point", room)
  self.svg.write_string("<circle")
  write_attribute(self.svg, "cx", self.round(x))
  write_attribute(self.svg, "cy", self.round(y))
  write_attribute(self.svg, "r", self.round(radius))
  self.svg.write_string("/>")
  let below = y + radius * 1.5
  let mut half_width = radius
  let mut bottom = y + radius
  if room.name != "" {
    let center = { x, y: below + size * LINE_HEIGHT / 2, }
    self.write_name({ lines: [room.name], center, size, is_upright: false, })
    half_width = half_width.max(width_of(room.name) * size / 2)
    bottom = below + size * LINE_HEIGHT
  }
  self.svg.write_string("</g>\n")
  { left: x - half_width, top: y - radius, right: x + half_width, bottom, }
}

///|
fn Drawer::open_group(self : Drawer, class : String, room : Room) -> Unit {
  self.svg.write_string("<g")
  write_attribute(self.svg, "class", [class, ..room.kinds].join(" "))
  if room.id is Some(id) {
    write_attribute(self.svg, "id", id)
  }
  write_attribute(self.svg, "data-line", room.line.to_string())
  self.svg.write_string(">")
  if room.alt is Some(alt) {
    write_element(self.svg, "title", alt)
  }
}

///|
fn Drawer::write_name(self : Drawer, label : Label) -> Unit {
  let { lines, center, size, is_upright, } = label
  guard size > 0 else { return }
  self.svg.write_string("<text class=\"layia-name\"")
  write_attribute(self.svg, "x", self.round(center.x))
  write_attribute(self.svg, "y", self.round(center.y))
  write_attribute(self.svg, "font-size", self.round(size))
  if is_upright {
    write_attribute(
      self.svg,
      "transform",
      "rotate(-90 \{self.round(center.x)} \{self.round(center.y)})",
    )
  }
  self.svg.write_string(">")
  for index, line in lines {
    // The baseline of a single line is about a third of the font size below its middle.
    let shift = if index > 0 {
      LINE_HEIGHT
    } else {
      0.36 - (lines.length() - 1).to_double() * LINE_HEIGHT / 2
    }
    self.svg.write_string("<tspan")
    write_attribute(self.svg, "x", self.round(center.x))
    write_attribute(self.svg, "dy", "\{(shift * 100).round() / 100}em")
    self.svg.write_string(">")
    write_escaped(self.svg, line)
    self.svg.write_string("</tspan>")
  }
  self.svg.write_string("</text>")
}

///|
fn Drawer::draw_mark(self : Drawer, mark : Mark, line : (Point, Point)) -> Unit {
  let { class, opening, } = mark
  let (from, to) = line
  self.svg.write_string("<line")
  write_attribute(self.svg, "class", [class, ..opening.kinds].join(" "))
  write_attribute(self.svg, "data-line", opening.line.to_string())
  write_attribute(self.svg, "x1", self.round(from.x))
  write_attribute(self.svg, "y1", self.round(from.y))
  write_attribute(self.svg, "x2", self.round(to.x))
  write_attribute(self.svg, "y2", self.round(to.y))
  self.svg.write_string(">")
  if opening.alt is Some(alt) {
    write_element(self.svg, "title", alt)
  }
  self.svg.write_string("</line>\n")
}
