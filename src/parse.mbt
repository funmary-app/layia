///|
/// Reads the text of a `.layia` file that describes a building.
///
/// `files` has the texts of the files of its floors, if there are any. `list_files` returns their paths, which are the keys. The CSS files are not needed.
///
/// Raises a `LayiaError` with the number of the line for the first mistake that it finds.
///
/// ```mbt check
/// test {
///   let building = @layia.parse("format: 0\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}")
///   assert_eq(building.floors[0].rooms[0].name, "Lobby")
/// }
/// ```
pub fn parse(
  source : StringView,
  files~ : Map[String, String] = Map([]),
) -> Building raise LayiaError {
  let statements = read_file(source)
  let scope = Scope::new(files)
  let mut name = None
  let names = Translations::new("building")
  let mut language = None
  let mut unit = None
  let { custom, others, } = scope.read_contents(statements, "file", property => {
    match property.key {
      // The file cannot be read without it, so it has already been checked.
      "format" => ()
      "building" => name = Some(property.filled_text())
      "language" => language = Some(property.language())
      "unit" => unit = Some(property.length())
      _ => return names.read(property)
    }
    true
  })
  let names = names.finish(name, language)
  let scope = { ..scope, language, }
  let numbers = Map([])
  let floors = []
  let styles = []
  let written_routes = []
  for statement in others {
    match statement.keyword() {
      "route" => written_routes.push(statement)
      "style" => styles.push(scope.read_style(statement))
      _ => scope.read_floors(statement, numbers, floors)
    }
  }
  let routes = []
  if !written_routes.is_empty() {
    let ids = floors.map(floor => {
      let ids = Map([])
      collect_ids(floor.rooms, [], ids)
      ids
    })
    for statement in written_routes {
      routes.push(scope.read_route(statement, floors, numbers, ids))
    }
  }
  { language, name, names, unit, styles, floors, routes, custom, }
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
        let digits = value.length() -
          value.trim_start_by(c => c is ('0'..<='9')).length()
        if value.exact_view(end=digits).iter().any(c => c != '0') {
          let rest = value.trim_start_by(c => {
            !(c is (' ' | '\t' | '\r' | '\n' | ';' | '/'))
          })
          let version = value.exact_view(end=value.length() - rest.length())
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
const OUTLINE_CONTENTS = "an outline can only contain allow, add, and cut"

///|
fn Scope::read_outline(
  self : Scope,
  statement : Statement,
) -> Outline raise LayiaError {
  let (frame, path) = read_piece(statement, floor_frame)
  let parts = [path]
  let cuts = []
  let mut allow = []
  let { others, .. } = self.read_contents(
    statement.block.unwrap_or([]),
    "outline",
    property => {
      guard property.key == "allow" else {
        reject(property.line, OUTLINE_CONTENTS)
      }
      allow = property.warning_codes()
      true
    },
  )
  for inner in others {
    match inner.keyword() {
      "add" => parts.push(read_inner_piece(inner, frame))
      "cut" => cuts.push(read_inner_piece(inner, frame))
      _ => reject(inner.line, OUTLINE_CONTENTS)
    }
  }
  { parts, cuts, allow, line: statement.line, }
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
  let elements = statement.elements("[NAME] #ID at X,Y turn ANGLE SHAPE .KIND")
  guard elements.take_name() is Some(written) else {
    match statement.keyword() {
      "route" | "floor" | "style" as keyword =>
        reject(
          line,
          "write \{keyword} in the file of the building and outside of all floors",
        )
      _ => reject(line, "a room starts with its name, such as [Lobby]")
    }
  }
  let name = self.resolve_name(written, line)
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
  let names = Translations::new("name")
  let mut alt = None
  let alts = Translations::new("alt")
  let mut alias_ = []
  let mut allow = []
  let mut pass = []
  let mut link = None
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    "room",
    property => {
      match property.key {
        "alt" => alt = Some(property.filled_text())
        "alias" => alias_ = property.texts()
        "allow" => allow = property.warning_codes()
        "pass" => pass = property.pass_of_room()
        "link" => link = Some(property.link())
        "elevation" =>
          reject(
            property.line,
            "write elevation without a colon, such as elevation 0.6",
          )
        _ => return names.read(property) || alts.read(property)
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
  let doors = []
  let windows = []
  let mut elevations = []
  for inner in others {
    match inner.keyword() {
      "add" => parts.push(read_inner_piece(inner, frame))
      "cut" => cuts.push(read_inner_piece(inner, frame))
      "door" => doors.push(self.read_opening(inner, frame))
      "window" => windows.push(self.read_opening(inner, frame))
      "elevation" => {
        if !elevations.is_empty() {
          reject(
            inner.line,
            "a room can only have one elevation; join several places with to",
          )
        }
        elevations = read_elevations(inner, frame)
      }
      _ => self.read_rooms(inner, frame, rooms)
    }
  }
  let at = frame.origin
  {
    name,
    names: names.finish(Some(name), self.language),
    id,
    kinds,
    alt,
    alts: alts.finish(alt, self.language),
    alias_,
    allow,
    pass,
    link,
    elevations,
    at,
    between: [],
    parts,
    cuts,
    rooms,
    doors,
    windows,
    custom,
    line,
  }
}
