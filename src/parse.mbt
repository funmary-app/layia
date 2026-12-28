///|
/// Reads the text of a `.layia` file.
///
/// Raises a `LayiaError` with the number of the line for the first mistake that it finds.
///
/// ```mbt check
/// test {
///   let building = @layia.parse("format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}")
///   assert_eq(building.floors[0].rooms[0].name, "Lobby")
/// }
/// ```
pub fn parse(source : StringView) -> Building raise LayiaError {
  check_format(source)
  let statements = read_statements(source)
  guard statements is [first, ..] else {
    reject(1, "start the file with format: 0")
  }
  guard first.property() is Some({ key: "format", .. }) else {
    reject(first.line, "start the file with format: 0")
  }
  let scope = Scope::{ ids: Map([]), total: Ref(0), }
  let mut name = None
  let mut unit = None
  let { custom, others, } = scope.read_contents(statements, "file", property => {
    match property.key {
      "format" =>
        if property.number() != 0.0 {
          reject(property.line, "write format: 0")
        }
      "building" => name = Some(property.text())
      "unit" => unit = Some(property.length())
      _ => return false
    }
    true
  })
  let labels = Map([])
  let floors = others.map(statement => {
    let floor = { ..scope, ids: Map([]), }.read_floor(statement)
    if !is_new(labels, floor.label) {
      reject(floor.line, "floor \{floor.label} appears twice")
    }
    floor
  })
  { name, unit, floors, custom, }
}

///|
/// The rest of a file in another version may not even be readable, so this comes first.
fn check_format(source : StringView) -> Unit raise LayiaError {
  let mut line = 1
  for rest = source {
    match rest {
      ['\n', .. rest] => {
        line += 1
        continue rest
      }
      ['\u{FEFF}' | ' ' | '\t' | '\r', .. rest] => continue rest
      ['/', '/', .. rest] => continue rest.trim_start_by(c => c != '\n')
      [.. "format:", .. rest] => {
        let value = rest.trim_start_by(is_blank)
        let after = value.trim_start_by(c => c is ('0'..<='9'))
        let version = value.exact_view(end=value.length() - after.length())
        if version.iter().any(c => c != '0') {
          reject(
            line,
            "format \{version} is not supported; this parser reads format 0",
          )
        }
        break
      }
      _ => break
    }
  }
}

///|
let floor_frame : Frame = { origin: { x: 0, y: 0, }, turn: 0, }

///|
fn Scope::read_floor(
  self : Scope,
  statement : Statement,
) -> Floor raise LayiaError {
  let line = statement.line
  self.count(1, line)
  let elements = statement.elements("floor LABEL [NAME]")
  if !elements.take_keyword("floor") {
    reject(line, "only properties and floors can be written here")
  }
  let label = elements.require(
    label, "a label after floor, such as floor 1 or floor B1",
  )
  let name = elements.take_name()
  elements.finish()
  if name is Some("") {
    reject(line, "the name of a floor cannot be empty")
  }
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    "floor",
    _ => false,
  )
  let outlines = []
  let rooms = []
  for inner in others {
    if inner.keyword() == "outline" {
      outlines.push(self.read_outline(inner))
    } else {
      self.read_rooms(inner, floor_frame, rooms)
    }
  }
  { label, name, outlines, rooms, custom, line, }
}

///|
fn Scope::read_outline(
  self : Scope,
  statement : Statement,
) -> Outline raise LayiaError {
  let (frame, path) = self.read_piece(statement, floor_frame)
  let parts = [path]
  let cuts = []
  for inner in statement.block.unwrap_or([]) {
    match inner.keyword() {
      "add" => parts.push(self.read_inner_piece(inner, frame))
      "cut" => cuts.push(self.read_inner_piece(inner, frame))
      _ => reject(inner.line, "an outline can only contain add and cut")
    }
  }
  { parts, cuts, line: statement.line, }
}

///|
/// Reads the position and the shape of an `outline`, an `add`, or a `cut`.
fn Scope::read_piece(
  self : Scope,
  statement : Statement,
  outer : Frame,
) -> (Frame, Path) raise LayiaError {
  self.count(1, statement.line)
  let keyword = statement.keyword()
  let elements = statement.elements("\{keyword} at X,Y turn ANGLE SHAPE")
  ignore(elements.take_keyword(keyword))
  let (frame, _) = elements.take_place(outer)
  let path = elements.take_shape(frame)
  elements.finish()
  guard path is Some(path) else {
    reject(statement.line, "\{keyword} needs a shape, such as 4x3")
  }
  (frame, path)
}

///|
fn Scope::read_inner_piece(
  self : Scope,
  statement : Statement,
  outer : Frame,
) -> Path raise LayiaError {
  if statement.block is Some(_) {
    reject(statement.line, "\{statement.keyword()} cannot have a block")
  }
  self.read_piece(statement, outer).1
}

///|
/// Reads a room or a run of rooms, and adds the result to `rooms`.
fn Scope::read_rooms(
  self : Scope,
  statement : Statement,
  outer : Frame,
  rooms : Array[Room],
) -> Unit raise LayiaError {
  match statement.keyword() {
    "row" | "column" => self.read_row(statement, outer, rooms)
    "ring" => self.read_ring(statement, outer, rooms)
    _ => rooms.push(self.read_room(statement, outer))
  }
}

///|
fn Scope::read_room(
  self : Scope,
  statement : Statement,
  outer : Frame,
) -> Room raise LayiaError {
  let line = statement.line
  self.count(1, line)
  let elements = statement.elements("[NAME] #ID at X,Y turn ANGLE SHAPE .KIND")
  guard elements.take_name() is Some(name) else {
    reject(line, "a room starts with its name, such as [Lobby]")
  }
  if elements.unread is [Name(_), ..] {
    reject(line, "several rooms on one line need a row, a column, or a ring")
  }
  let id = elements.take(text => prefixed_word(text, '#'))
  let (frame, turned) = elements.take_place(outer)
  let path = elements.take_shape(frame)
  let kinds = elements.take_kinds()
  elements.finish()
  if turned && path is None {
    reject(line, "a point cannot be turned; give it a shape")
  }
  self.read_contents_of_room(statement, frame, { name, id, kinds, path, })
}

///|
/// The line of a room, after its position and shape are known.
priv struct RoomHeader {
  name : String
  id : String?
  kinds : Array[String]
  path : Path?
}

///|
fn Scope::read_contents_of_room(
  self : Scope,
  statement : Statement,
  frame : Frame,
  header : RoomHeader,
) -> Room raise LayiaError {
  let line = statement.line
  let { name, id, kinds, path, } = header
  if id is Some(id) && !is_new(self.ids, id) {
    reject(line, "#\{id} is already used on this floor")
  }
  let mut alt = None
  let mut alias_ = []
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    "room",
    property => {
      match property.key {
        "alt" => alt = Some(property.text())
        "alias" => alias_ = property.texts()
        _ => return false
      }
      true
    },
  )
  if path is None && others is [inner, ..] {
    reject(inner.line, "a point cannot contain anything; give it a shape")
  }
  let parts = if path is Some(path) { [path] } else { [] }
  let cuts = []
  let rooms = []
  for inner in others {
    match inner.keyword() {
      "add" => parts.push(self.read_inner_piece(inner, frame))
      "cut" => cuts.push(self.read_inner_piece(inner, frame))
      _ => self.read_rooms(inner, frame, rooms)
    }
  }
  let at = frame.origin
  { name, id, kinds, alt, alias_, at, parts, cuts, rooms, custom, line, }
}
