///|
let floor_frame : Frame = { origin: { x: 0, y: 0, }, turn: 0, }

///|
/// Reads one floor, or several floors with the same plan, and adds them to `floors`.
fn Scope::read_floors(
  self : Scope,
  statement : Statement,
  seen : Map[String, Unit],
  floors : Array[Floor],
) -> Unit raise LayiaError {
  let line = statement.line
  let elements = statement.elements("floor LABEL [NAME]")
  if !elements.take_keyword("floor") {
    reject(line, "only properties, floors, and routes can be written here")
  }
  guard elements.take(text => Some(text)) is Some(written) else {
    elements.finish()
    reject(
      line, "write a label after floor, such as floor 1, floor B1, or floor 3,5..10",
    )
  }
  let labels = self.read_labels(written, line)
  let name = elements.take_name()
  elements.finish()
  for label in labels {
    if !is_new(seen, label) {
      reject(line, "floor \{label} appears twice")
    }
    let scope = { ..self, floor: Some(label), ids: Map([]), }
    floors.push(
      scope.read_floor(statement, label, name, is_shared=labels.length() > 1),
    )
  }
}

///|
fn Scope::read_floor(
  self : Scope,
  statement : Statement,
  label : String,
  written_name : StringView?,
  is_shared~ : Bool,
) -> Floor raise LayiaError {
  let line = statement.line
  let name = match written_name {
    Some(written) => Some(self.resolve_name(written, line))
    None => None
  }
  if name is Some("") {
    reject(line, "the name of a floor cannot be empty")
  }
  let names = Translations::new("name")
  let mut level = level_of(label)
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    "floor",
    property => {
      guard property.key == "level" else { return names.read(property) }
      if is_shared {
        reject(
          property.line,
          "floors with different levels cannot share a plan",
        )
      }
      level = Some(property.number())
      true
    },
  )
  guard level is Some(level) else {
    reject(
      line,
      "floor \{label} needs a level, such as floor \{label} { level: 1.5 }; a floor whose label is a number needs none, such as floor 1 [1F]",
    )
  }
  let outlines = []
  let rooms = []
  let doors = []
  let windows = []
  for inner in others {
    match inner.keyword() {
      "outline" => outlines.push(self.read_outline(inner))
      "door" => doors.push(self.read_opening(inner, floor_frame))
      "window" => windows.push(self.read_opening(inner, floor_frame))
      "elevation" =>
        reject(inner.line, "write elevation in the block of a room")
      _ => self.read_rooms(inner, floor_frame, rooms)
    }
  }
  let floor = {
    label,
    level,
    name,
    names: names.finish(name, self.language),
    outlines,
    rooms,
    doors,
    windows,
    custom,
    line,
  }
  self.effort.locate_openings(floor)
  floor
}

///|
/// The level of a floor whose label is a number, such as `3`, `-1`, or `B1`.
fn level_of(label : String) -> Double? {
  let (sign, digits) = match label {
    ['B' | '-', .. digits] => (-1, digits)
    _ => (1, label[:])
  }
  guard split_number(digits) is Some(("", digits)) else { None }
  Some((sign * integer(digits)).to_double())
}
