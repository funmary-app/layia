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
/// The CSS of a building.
priv struct Sheets {
  /// The texts of the CSS files, by their paths.
  files : Map[String, String]
  /// The elements with the CSS files that rooms use, by their paths. Many rooms can share a long file.
  scoped : Map[String, String]
  /// How much CSS the rooms have added to the drawings so far.
  mut scoped_size : Int32
}

///|
/// Writes each style sheet into an element of its own, so that a mistake in one of them does not reach the next.
fn Sheets::write(
  self : Sheets,
  svg : StringBuilder,
  styles : Array[Style],
) -> Unit raise LayiaError {
  for style in styles {
    write_element(svg, "style", self.css_of(style))
  }
}

///|
/// Writes style sheets that only apply inside the element around them.
fn Sheets::write_scoped(
  self : Sheets,
  svg : StringBuilder,
  styles : Array[Style],
) -> Unit raise LayiaError {
  for style in styles {
    let element = match style.source {
      File(path) =>
        self.scoped.get_or_init(path, () => self.scoped_element(style))
      Css(_) => self.scoped_element(style)
    }
    self.scoped_size += element.length()
    if self.scoped_size > MAX_DRAWINGS_SIZE {
      reject(style.line, "the drawings of this file are too large")
    }
    svg.write_string(element)
  }
}

///|
fn Sheets::scoped_element(
  self : Sheets,
  style : Style,
) -> String raise LayiaError {
  let element = StringBuilder()
  write_element(element, "style", "@scope {\n\{self.css_of(style)}\n}")
  element.to_string()
}

///|
fn Sheets::css_of(self : Sheets, style : Style) -> String raise LayiaError {
  match style.source {
    Css(css) => css
    File(path) =>
      match self.files.get(path) {
        Some(css) => {
          in_file(Some(path), () => reject_lone_surrogates(css))
          css
        }
        None => reject(style.line, missing_text(path))
      }
  }
}

///|
/// Drawing takes more work than a check, because it also looks for the places of names.
const MAX_DRAWING_EFFORT = 20_000_000

///|
/// The length of all drawings together. A short file can have many floors, and each drawing has its own copy of the CSS.
const MAX_DRAWINGS_SIZE = 50_000_000

///|
/// The names of the variables are part of the specification.
const DEFAULT_CSS =
  #|.layia {
  #|  --layia-background: #ffffff;
  #|  --layia-floor: #f1ece4;
  #|  --layia-room: #fffdf9;
  #|  --layia-wall: #8a7f72;
  #|  --layia-door: #b3703f;
  #|  --layia-window: #7fb2cc;
  #|  --layia-point: #b3703f;
  #|  --layia-text: #35302a;
  #|  background: var(--layia-background);
  #|  font-family: system-ui, sans-serif;
  #|}
  #|.layia path, .layia line, .layia circle { vector-effect: non-scaling-stroke; }
  #|.layia-outline { fill: var(--layia-floor); stroke: var(--layia-wall); stroke-width: 1.5px; }
  #|.layia-room { fill: var(--layia-room); stroke: var(--layia-wall); stroke-width: 1px; }
  #|.layia-door { fill: none; stroke: var(--layia-door); stroke-width: 3px; stroke-linecap: round; }
  #|.layia-window { fill: none; stroke: var(--layia-window); stroke-width: 3px; }
  #|.layia-point { fill: var(--layia-point); stroke: var(--layia-background); stroke-width: 1px; }
  #|.layia-name { fill: var(--layia-text); stroke: none; text-anchor: middle; }
  #|.layia-point > .layia-name { stroke: var(--layia-background); stroke-width: 0.2em; stroke-linejoin: round; paint-order: stroke; }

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
/// The largest font size, the size of a point, and the length of a door without an end, as parts of the longer side of the floor.
const NAME_SIZE = 0.024

///|
const POINT_SIZE = 0.008

///|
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

///|
fn write_attribute(svg : StringBuilder, name : String, value : String) -> Unit {
  svg.write_string(" \{name}=\"")
  write_escaped(svg, value)
  svg.write_string("\"")
}

///|
fn write_element(svg : StringBuilder, name : String, text : String) -> Unit {
  svg.write_string("<\{name}>")
  write_escaped(svg, text)
  svg.write_string("</\{name}>")
}

///|
fn write_escaped(svg : StringBuilder, text : String) -> Unit {
  for character in text {
    match character {
      '&' => svg.write_string("&amp;")
      '<' => svg.write_string("&lt;")
      '>' => svg.write_string("&gt;")
      '"' => svg.write_string("&quot;")
      // XML cannot contain these characters, not even escaped. A form feed is white space in CSS, and the others have no use.
      '\u{0}'..<='\u{8}'
      | '\u{B}'
      | '\u{C}'
      | '\u{E}'..<='\u{1F}'
      | '\u{FFFE}'
      | '\u{FFFF}' => svg.write_char(' ')
      _ => svg.write_char(character)
    }
  }
}
