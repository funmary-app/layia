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
  let { custom, others, } = read_contents(statements, "file", property => {
    match property.key {
      "format" =>
        if property.number() != 0.0 {
          reject(property.line, "write format: 0")
        }
      "building" => name = Some(property.text())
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
  { name, floors, custom, }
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
  let ids = []
  let rooms = others.map(room => read_room(room, { x: 0, y: 0, }, ids))
  { label, name, rooms, custom, line, }
}

///|
fn read_room(
  statement : Statement,
  origin : Point,
  ids : Array[String],
) -> Room raise LayiaError {
  let line = statement.line
  let elements = statement.elements("[NAME] #ID at X,Y WIDTHxHEIGHT .KIND")
  guard elements.take_name() is Some(name) else {
    reject(line, "a room starts with its name, such as [Lobby]")
  }
  let id = elements.take(text => prefixed_word(text, '#'))
  if !elements.take_keyword("at") {
    reject(line, "write the position of the room, such as at 0,0")
  }
  let (x, y) = elements.require(
    text => numbers(text, ','),
    "a position without spaces after at, such as at 0,0",
  )
  let at = { x: origin.x + x, y: origin.y + y, }
  let size = elements.take(text => numbers(text, 'x'))
  let kinds = elements.take_kinds()
  elements.finish()
  if id is Some(id) {
    if ids.contains(id) {
      reject(line, "#\{id} is already used on this floor")
    }
    ids.push(id)
  }
  let parts = match size {
    Some(size) => [rectangle(at, size, line)]
    None => []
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
  if parts.is_empty() && others is [inner, ..] {
    reject(inner.line, "a point cannot contain rooms; give it a size")
  }
  let rooms = others.map(room => read_room(room, at, ids))
  { name, id, kinds, alt, alias_, at, parts, rooms, custom, line, }
}

///|
fn rectangle(
  at : Point,
  size : (Double, Double),
  line : Int32,
) -> Path raise LayiaError {
  let { x, y, } = at
  let (width, height) = size
  if width <= 0 || height <= 0 {
    reject(line, "the width and the height must be greater than 0")
  }
  {
    start: at,
    sides: [
      { to: { x: x + width, y, }, },
      { to: { x: x + width, y: y + height, }, },
      { to: { x, y: y + height, }, },
    ],
  }
}
