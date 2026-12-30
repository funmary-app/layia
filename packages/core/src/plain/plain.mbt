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
  Flag(Bool)
}

///|
/// Returns a record with what `read` returns, or `{ error: { file, line, message } }` if a file has a mistake. The `file` is only there for the file of a floor.
fn outcome(key : String, read : () -> Plain raise @layia.LayiaError) -> Plain {
  Record([(key, read())]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
/// Returns `{ building }` or `{ error }`.
pub fn parse(source : StringView, files : Map[String, String]) -> Plain {
  outcome("building", () => building(@layia.parse(source, files~)))
}

///|
/// Returns `{ warnings }` or `{ error }`.
pub fn check(source : StringView, files : Map[String, String]) -> Plain {
  outcome("warnings", () => {
    List(@layia.check(@layia.parse(source, files~)).map(warning))
  })
}

///|
/// Returns `{ files }` or `{ error }`.
pub fn list_files(source : StringView) -> Plain {
  outcome("files", () => texts(@layia.list_files(source)))
}

///|
/// Returns `{ building }` with the text of a building around the file of a floor, or `{}` for the file of a building.
pub fn wrap_floor_file(source : StringView) -> Plain {
  Record(optional("building", @layia.wrap_floor_file(source)))
}

///|
/// Returns `{ formatted }` or `{ error }`.
pub fn format(source : StringView) -> Plain {
  outcome("formatted", () => Text(@layia.format(source)))
}

///|
/// Returns `{ drawings }` or `{ error }`.
pub fn draw(source : StringView, files : Map[String, String]) -> Plain {
  outcome("drawings", () => {
    List(@layia.draw(@layia.parse(source, files~), files~).map(drawing))
  })
}

///|
/// Returns `{ data }` or `{ error }`.
pub fn path_data(areas : Array[@layia.Outline]) -> Plain {
  outcome("data", () => Text(@layia.path_data(areas)))
}

///|
fn drawing(drawing : @layia.Drawing) -> Plain {
  Record(
    [
      ("label", Text(drawing.label)),
      ..optional("name", drawing.name),
      ("svg", Text(drawing.svg)),
    ],
  )
}

///|
/// Returns `{ error: { file, line, message } }`, in the same form as a mistake that the parser finds.
pub fn error(file : String?, line : Int32, message : String) -> Plain {
  Record([
    (
      "error",
      Record(
        [
          ..optional("file", file),
          ("line", int(line)),
          ("message", Text(message)),
        ],
      ),
    ),
  ])
}

///|
fn warning(warning : @layia.Warning) -> Plain {
  Record(
    [
      ..optional("file", warning.file),
      ("line", int(warning.line)),
      ("code", Text(warning.code.name())),
      ("message", Text(warning.message)),
    ],
  )
}

///|
/// Returns the places where a line of a name can end, if the file says any.
fn wraps(
  wrap : Array[String],
  wraps : Array[(String, Array[String])],
) -> Array[(String, Plain)] {
  let entries = []
  if !wrap.is_empty() {
    entries.push(("wrap", texts(wrap)))
  }
  if !wraps.is_empty() {
    let pieces = wraps.map(entry => (entry.0, texts(entry.1)))
    entries.push(("wraps", Dictionary(pieces)))
  }
  entries
}

///|
fn building(building : @layia.Building) -> Plain {
  Record(
    [
      ..optional("language", building.language),
      ..optional("name", building.name),
      ("names", translations(building.names)),
      ..match building.unit {
        Some(unit) => [("unit", Number(unit))]
        None => []
      },
      ("styles", List(building.styles.map(style))),
      ("floors", List(building.floors.map(floor))),
      ("routes", List(building.routes.map(route))),
      ("custom", custom(building.custom)),
    ],
  )
}

///|
fn style(style : @layia.Style) -> Plain {
  let source = match style.source {
    Css(css) => ("css", Text(css))
    File(path) => ("file", Text(path))
  }
  Record([source, ("line", int(style.line))])
}

///|
fn floor(floor : @layia.Floor) -> Plain {
  Record(
    [
      ("label", Text(floor.label)),
      ("level", Number(floor.level)),
      ..optional("name", floor.name),
      ("names", translations(floor.names)),
      ..wraps(floor.wrap, floor.wraps),
      (
        "outlines",
        List(
          floor.outlines.map(outline => {
            Record([
              ("parts", paths(outline.parts)),
              ("cuts", paths(outline.cuts)),
              ("allow", texts(outline.allow)),
              ("line", int(outline.line)),
            ])
          }),
        ),
      ),
      ("rooms", List(floor.rooms.map(room))),
      ("doors", List(floor.doors.map(opening))),
      ("windows", List(floor.windows.map(opening))),
      ("styles", List(floor.styles.map(style))),
      ("custom", custom(floor.custom)),
      ..optional("file", floor.file),
      ("line", int(floor.line)),
    ],
  )
}

///|
fn route(route : @layia.Route) -> Plain {
  Record(
    [
      ("name", Text(route.name)),
      ("names", translations(route.names)),
      ..wraps(route.wrap, route.wraps),
      (
        "stops",
        List(
          route.stops.map(stop => {
            Record([
              ("floor", int(stop.floor)),
              ("room", List(stop.room.map(int))),
            ])
          }),
        ),
      ),
      ("kinds", texts(route.kinds)),
      ..optional("alt", route.alt),
      ("alts", translations(route.alts)),
      ("allow", texts(route.allow)),
      ("custom", custom(route.custom)),
      ("line", int(route.line)),
    ],
  )
}

///|
fn room(self : @layia.Room) -> Plain {
  Record(
    [
      ("name", Text(self.name)),
      ("names", translations(self.names)),
      ..wraps(self.wrap, self.wraps),
      ..optional("id", self.id),
      ("kinds", texts(self.kinds)),
      ..optional("alt", self.alt),
      ("alts", translations(self.alts)),
      ("alias", texts(self.alias_)),
      ("allow", texts(self.allow)),
      ("pass", texts(self.pass.map(pass => pass.name()))),
      ..match self.link {
        Some({ file, floor, id, }) =>
          [
            (
              "link",
              Record(
                [
                  ("file", Text(file)),
                  ..optional("floor", floor),
                  ..optional("id", id),
                ],
              ),
            ),
          ]
        None => []
      },
      (
        "elevations",
        List(
          self.elevations.map(place => {
            Record([
              ("at", point(place.at)),
              ("elevation", Number(place.elevation)),
            ])
          }),
        ),
      ),
      ..match self.name_place {
        Some(place) => [("namePlace", path(place))]
        None => []
      },
      ("at", point(self.at)),
      ("between", List(self.between.map(place))),
      ("parts", paths(self.parts)),
      ("cuts", paths(self.cuts)),
      ("rooms", List(self.rooms.map(room))),
      ("doors", List(self.doors.map(opening))),
      ("windows", List(self.windows.map(opening))),
      ("styles", List(self.styles.map(style))),
      ("custom", custom(self.custom)),
      ("line", int(self.line)),
    ],
  )
}

///|
fn opening(opening : @layia.Opening) -> Plain {
  Record(
    [
      ("at", point(opening.at)),
      ..match opening.to {
        Some(to) => [("to", point(to))]
        None => []
      },
      ("kinds", texts(opening.kinds)),
      ..optional("alt", opening.alt),
      ("alts", translations(opening.alts)),
      ("allow", texts(opening.allow)),
      ..optional("pass", opening.pass.map(pass => pass.name())),
      ("between", List(opening.between.map(place))),
      ("custom", custom(opening.custom)),
      ("line", int(opening.line)),
    ],
  )
}

///|
fn place(place : @layia.Place) -> Plain {
  match place {
    Room(path) => Record([("room", List(path.map(int)))])
    Floor => Text("floor")
    Outside => Text("outside")
  }
}

///|
fn paths(paths : Array[@layia.Path]) -> Plain {
  List(paths.map(path))
}

///|
fn path(path : @layia.Path) -> Plain {
  Record([
    ("start", point(path.start)),
    ("sides", List(path.sides.map(side))),
    ("line", int(path.line)),
  ])
}

///|
fn side(side : @layia.Side) -> Plain {
  Record(
    [
      ("to", point(side.to)),
      ..match side.arc {
        Some(arc) =>
          [
            (
              "arc",
              Record([
                ("radii", point(arc.radii)),
                ("turn", Number(arc.turn)),
                ("clockwise", Flag(arc.clockwise)),
              ]),
            ),
          ]
        None => []
      },
    ],
  )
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

///|
fn translations(texts : Array[(String, String)]) -> Plain {
  Dictionary(texts.map(text => (text.0, Text(text.1))))
}
