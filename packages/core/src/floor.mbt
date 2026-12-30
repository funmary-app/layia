///|
let floor_frame : Frame = { origin: { x: 0, y: 0, }, turn: 0, }

///|
/// The line of a floor, or of several floors with the same plan.
priv struct FloorHeader {
  labels : Array[String]
  name : StringView?
  /// The file with the contents of the floor.
  path : StringView?
}

///|
fn Scope::read_floor_header(
  self : Scope,
  statement : Statement,
) -> FloorHeader raise LayiaError {
  let line = statement.line
  let elements = statement.elements("floor LABEL [NAME] from \"PATH\"")
  if !elements.take_keyword("floor") {
    reject(
      line, "only properties, styles, floors, and routes can be written here",
    )
  }
  guard elements.take(text => Some(text)) is Some(written) else {
    elements.finish()
    reject(
      line, "write a label after floor, such as floor 1, floor B1, or floor 3,5..10",
    )
  }
  let labels = self.read_labels(written, line)
  let name = elements.take_name()
  let path = elements.take_path()
  if path is Some(_) && statement.block is Some(_) {
    reject(
      line, "write the contents of the floor either in a block or in another file",
    )
  }
  elements.finish()
  { labels, name, path, }
}

///|
/// Reads one floor, or several floors with the same plan, and adds them to `floors` and their indexes there to `numbers`, by their labels in lowercase.
fn Scope::read_floors(
  self : Scope,
  statement : Statement,
  numbers : Map[String, Int32],
  floors : Array[Floor],
) -> Unit raise LayiaError {
  let line = statement.line
  let { labels, name, path, } = self.read_floor_header(statement)
  let scopes = labels.map(label => self.on_floor(label))
  let files = scopes.map(scope => {
    match path {
      Some(path) => Some(scope.resolve_path(path, ".layia", line))
      None => None
    }
  })
  // With {floor} in the path, every floor has a file and a plan of its own.
  let is_shared = files is [first, second, ..] && first == second
  for index, label in labels {
    if numbers.get(label.to_lower()) is Some(number) {
      let other = floors[number].label
      reject(
        line,
        if other == label {
          "floor \{label} appears twice"
        } else {
          "floor \{other} and floor \{label} differ only in uppercase and lowercase, so their files could have the same name"
        },
      )
    }
    numbers[label.to_lower()] = floors.length()
    let contents = match files[index] {
      Some(path) => self.files.contents(path, line)
      None => statement.block.unwrap_or([])
    }
    let scope = { ..scopes[index], is_floor_file: files[index] is Some(_), }
    floors.push(
      scope.read_floor(
        { label, written_name: name, file: files[index], line, },
        contents,
        is_shared~,
      ),
    )
  }
}

///|
priv struct FloorPlace {
  label : String
  written_name : StringView?
  file : String?
  line : Int32
}

///|
fn Scope::read_floor(
  self : Scope,
  place : FloorPlace,
  contents : Array[Statement],
  is_shared~ : Bool,
) -> Floor raise LayiaError {
  let { label, written_name, file, line, } = place
  let name = match written_name {
    Some(written) => Some(self.resolve_name(written, line))
    None => None
  }
  let wrap = name.map_or([], name => name.pieces)
  let name = name.map(name => name.text)
  if name is Some("") {
    reject(line, "the name of a floor cannot be empty")
  }
  let names = Translations::new("name")
  let mut level = level_of(label)
  let { custom, others, } = in_file(file, () => {
    self.read_contents(contents, "floor", property => {
      guard property.key == "level" else { return names.read(property) }
      if is_shared {
        reject(
          property.line,
          "floors with different levels cannot share a plan",
        )
      }
      level = Some(property.number())
      true
    })
  })
  guard level is Some(level) else {
    reject(
      line,
      match file {
        Some(file) =>
          "floor \{label} needs a level; write one in \"\{file}\", such as level: 1.5"
        None =>
          "floor \{label} needs a level, such as floor \{label} { level: 1.5 }; a floor whose label is a number needs none, such as floor 1 [1F]"
      },
    )
  }
  in_file(file, () => {
    let wraps = names.pieces()
    let names = names.finish(name, self.language)
    let outlines = []
    let rooms = []
    let doors = []
    let windows = []
    let styles = []
    for inner in others {
      match inner.keyword() {
        "outline" => outlines.push(self.read_outline(inner))
        "door" => doors.push(self.read_opening(inner, floor_frame))
        "window" => windows.push(self.read_opening(inner, floor_frame))
        "style" => styles.push(self.read_style(inner))
        "elevation" | "name" as keyword =>
          reject(inner.line, "write \{keyword} in the block of a room")
        _ => self.read_rooms(inner, floor_frame, rooms)
      }
    }
    let floor = {
      label,
      level,
      name,
      names,
      wrap,
      wraps,
      outlines,
      rooms,
      doors,
      windows,
      styles,
      custom,
      file,
      line,
    }
    self.effort.locate_openings(floor)
    floor
  })
}

///|
/// The level of a floor whose label is a number, such as `3`, `-1`, or `B1`.
fn level_of(label : String) -> Double? {
  let (sign, digits) = match label {
    ['B' | '-', .. digits] => (-1, digits)
    _ => (1, label)
  }
  guard split_number(digits) is Some(("", digits)) else { None }
  Some((sign * integer(digits)).to_double())
}
