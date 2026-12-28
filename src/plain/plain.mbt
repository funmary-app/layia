///|
/// The outcome of parsing, in the form that both the JavaScript and the WebAssembly package return.
pub(all) enum Plain {
  Text(String)
  Number(Double)
  List(Array[Plain])
  /// The keys are fixed by this package.
  Record(Array[(String, Plain)])
  /// The keys come from the file.
  Dictionary(Array[(String, Plain)])
}

///|
/// Returns `{ building }`, or `{ error: { line, message } }` if the file has a mistake.
pub fn parse(source : StringView) -> Plain {
  Record([("building", building(@layia.parse(source)))]) catch {
    LayiaError(line~, message~) =>
      Record([
        ("error", Record([("line", int(line)), ("message", Text(message))])),
      ])
  }
}

///|
fn building(building : @layia.Building) -> Plain {
  Record(
    [
      ..optional("name", building.name),
      ("floors", List(building.floors.map(floor))),
      ("custom", custom(building.custom)),
    ],
  )
}

///|
fn floor(floor : @layia.Floor) -> Plain {
  Record(
    [
      ("label", Text(floor.label)),
      ..optional("name", floor.name),
      ("rooms", List(floor.rooms.map(room))),
      ("custom", custom(floor.custom)),
      ("line", int(floor.line)),
    ],
  )
}

///|
fn room(self : @layia.Room) -> Plain {
  Record(
    [
      ("name", Text(self.name)),
      ..optional("id", self.id),
      ("kinds", texts(self.kinds)),
      ..optional("alt", self.alt),
      ("alias", texts(self.alias_)),
      ("at", point(self.at)),
      ("parts", List(self.parts.map(path))),
      ("rooms", List(self.rooms.map(room))),
      ("custom", custom(self.custom)),
      ("line", int(self.line)),
    ],
  )
}

///|
fn path(path : @layia.Path) -> Plain {
  Record([
    ("start", point(path.start)),
    ("sides", List(path.sides.map(side => Record([("to", point(side.to))])))),
  ])
}

///|
fn point(point : @layia.Point) -> Plain {
  List([Number(point.x), Number(point.y)])
}

///|
fn custom(entries : Array[(String, @layia.Custom)]) -> Plain {
  Dictionary(
    entries.map(entry => {
      let (key, value) = entry
      match value {
        Text(text) => (key, Text(text))
        Number(number) => (key, Number(number))
      }
    }),
  )
}

///|
fn texts(texts : Array[String]) -> Plain {
  List(texts.map(text => Text(text)))
}

///|
fn int(value : Int32) -> Plain {
  Number(value.to_double())
}

///|
fn optional(key : String, value : String?) -> Array[(String, Plain)] {
  match value {
    Some(text) => [(key, Text(text))]
    None => []
  }
}
