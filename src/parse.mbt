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
  let mut name = None
  let mut unit = None
  let { custom, others, } = read_contents(statements, "file", property => {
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
  let floors : Array[Floor] = []
  for statement in others {
    let floor = read_floor(statement)
    if floors.iter().any(other => other.label == floor.label) {
      reject(floor.line, "floor \{floor.label} appears twice")
    }
    floors.push(floor)
  }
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
fn read_floor(statement : Statement) -> Floor raise LayiaError {
  let line = statement.line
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
  let { custom, others, } = read_contents(
    statement.block.unwrap_or([]),
    "floor",
    _ => false,
  )
  let outlines = []
  let rooms = []
  let ids = []
  for inner in others {
    if inner.keyword() == "outline" {
      outlines.push(read_outline(inner))
    } else {
      rooms.push(read_room(inner, floor_frame, ids))
    }
  }
  { label, name, outlines, rooms, custom, line, }
}

///|
let floor_frame : Frame = { origin: { x: 0, y: 0, }, turn: 0, }

///|
fn read_outline(statement : Statement) -> Outline raise LayiaError {
  let (frame, path) = read_piece(statement, floor_frame)
  let parts = [path]
  let cuts = []
  for inner in statement.block.unwrap_or([]) {
    match inner.keyword() {
      "add" => parts.push(read_inner_piece(inner, frame))
      "cut" => cuts.push(read_inner_piece(inner, frame))
      _ => reject(inner.line, "an outline can only contain add and cut")
    }
  }
  { parts, cuts, line: statement.line, }
}

///|
/// Reads the position and the shape of an `outline`, an `add`, or a `cut`.
fn read_piece(
  statement : Statement,
  outer : Frame,
) -> (Frame, Path) raise LayiaError {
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
fn read_inner_piece(
  statement : Statement,
  outer : Frame,
) -> Path raise LayiaError {
  if statement.block is Some(_) {
    reject(statement.line, "\{statement.keyword()} cannot have a block")
  }
  read_piece(statement, outer).1
}

///|
fn read_room(
  statement : Statement,
  outer : Frame,
  ids : Array[String],
) -> Room raise LayiaError {
  let line = statement.line
  let elements = statement.elements("[NAME] #ID at X,Y turn ANGLE SHAPE .KIND")
  guard elements.take_name() is Some(name) else {
    reject(line, "a room starts with its name, such as [Lobby]")
  }
  let id = elements.take(text => prefixed_word(text, '#'))
  let (frame, turned) = elements.take_place(outer)
  let path = elements.take_shape(frame)
  let kinds = elements.take_kinds()
  elements.finish()
  if turned && path is None {
    reject(line, "a point cannot be turned; give it a shape")
  }
  if id is Some(id) {
    if ids.contains(id) {
      reject(line, "#\{id} is already used on this floor")
    }
    ids.push(id)
  }

  let mut alt = None
  let mut alias_ = []
  let { custom, others, } = read_contents(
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
      "add" => parts.push(read_inner_piece(inner, frame))
      "cut" => cuts.push(read_inner_piece(inner, frame))
      _ => rooms.push(read_room(inner, frame, ids))
    }
  }
  {
    name,
    id,
    kinds,
    alt,
    alias_,
    at: frame.origin,
    parts,
    cuts,
    rooms,
    custom,
    line,
  }
}
