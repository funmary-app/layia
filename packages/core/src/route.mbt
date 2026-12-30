///|
/// Reads a `route`. All floors have to be known, because a route refers to their rooms.
fn Scope::read_route(
  self : Scope,
  statement : Statement,
  floors : Array[Floor],
  numbers : Map[String, Int32],
  ids : Array[Map[String, Array[Int32]]],
) -> Route raise LayiaError {
  let line = statement.line
  let elements = statement.elements("route [NAME] FLOOR#ID FLOOR#ID .KIND")
  ignore(elements.take_keyword("route"))
  guard elements.take_name() is Some(written) else {
    reject(line, "write a name after route, such as route [Tour] 1#hall 2#cafe")
  }
  let { text: name, pieces: wrap, } = self.resolve_name(written, line)
  if name.is_empty() {
    reject(line, "the name of a route cannot be empty")
  }
  let stops : Array[Stop] = []
  while elements.take(written_stop) is Some((label, id)) {
    let floor = match (label, stops) {
      (Some(label), _) =>
        match numbers.get(label.to_lower()) {
          Some(floor) if floors[floor].label == label => floor
          Some(floor) =>
            reject(
              line,
              "there is no floor \{label}; write \{floors[floor].label}",
            )
          None => reject(line, "there is no floor \{label}")
        }
      (None, [.., { floor, .. }]) => floor
      (None, []) =>
        reject(line, "write the floor of the first stop, such as 1#\{id}")
    }
    guard ids[floor].get(id) is Some(room) else {
      reject(line, "there is no #\{id} on floor \{floors[floor].label}")
    }
    if stops is [.., previous] &&
      previous.floor == floor &&
      previous.room == room {
      reject(line, "#\{id} appears twice in a row")
    }
    stops.push({ floor, room, })
  }
  let kinds = elements.take_kinds()
  elements.finish()
  guard stops is [_, _, ..] else {
    reject(line, "a route needs at least 2 stops, such as 1#hall 2#cafe")
  }
  let names = Translations::new("name")
  let mut alt = None
  let alts = Translations::new("alt")
  let mut allow = []
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    "route",
    property => {
      match property.key {
        "alt" => alt = Some(property.filled_text())
        "allow" => allow = property.warning_codes()
        _ => return names.read(property) || alts.read(property)
      }
      true
    },
  )
  if others is [inner, ..] {
    reject(inner.line, "a route can only contain properties")
  }
  let wraps = names.pieces()
  let names = names.finish(Some(name), self.language)
  let alts = alts.finish(alt, self.language)
  { name, names, wrap, wraps, stops, kinds, alt, alts, allow, custom, line, }
}

///|
/// Reads `1#hall`, or `#hall` for a stop on the same floor as the one before it.
fn written_stop(text : StringView) -> (String?, String)? {
  guard split(text, '#') is Some((written, id)) && word(id) is Some(id) else {
    None
  }
  if written.is_empty() {
    return Some((None, id))
  }
  label(written).map(label => (Some(label), id))
}

///|
fn collect_ids(
  rooms : Array[Room],
  outer : Array[Int32],
  ids : Map[String, Array[Int32]],
) -> Unit {
  for index, room in rooms {
    let path = [..outer, index]
    if room.id is Some(id) {
      ids[id] = path
    }
    collect_ids(room.rooms, path, ids)
  }
}
