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
/// Returns `{ building }`, or `{ error: { file, line, message } }` if a file has a mistake. The `file` is only there for the file of a floor.
pub fn parse(source : StringView, files : Map[String, String]) -> Plain {
  Record([("building", building(@layia.parse(source, files~)))]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
/// Returns `{ warnings }`, or an error like `parse`.
pub fn check(source : StringView, files : Map[String, String]) -> Plain {
  Record([
    ("warnings", List(@layia.check(@layia.parse(source, files~)).map(warning))),
  ]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
/// Returns `{ files }`, or an error like `parse`.
pub fn list_files(source : StringView) -> Plain {
  Record([("files", texts(@layia.list_files(source)))]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
/// Returns `{ formatted }`, or an error like `parse`.
pub fn format(source : StringView) -> Plain {
  Record([("formatted", Text(@layia.format(source)))]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
/// Returns `{ drawings }`, or an error like `parse`.
pub fn draw(source : StringView, files : Map[String, String]) -> Plain {
  Record([
    (
      "drawings",
      List(
        @layia.draw(@layia.parse(source, files~), files~).map(drawing => {
          Record(
            [
              ("label", Text(drawing.label)),
              ..optional("name", drawing.name),
              ("svg", Text(drawing.svg)),
            ],
          )
        }),
      ),
    ),
  ]) catch {
    LayiaError(file~, line~, message~) => error(file, line, message)
  }
}

///|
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
      ("at", point(self.at)),
      ("between", List(self.between.map(place))),
      ("parts", paths(self.parts)),
      ("cuts", paths(self.cuts)),
      ("rooms", List(self.rooms.map(room))),
      ("doors", List(self.doors.map(opening))),
      ("windows", List(self.windows.map(opening))),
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
  List(
    paths.map(path => {
      Record([
        ("start", point(path.start)),
        ("sides", List(path.sides.map(side))),
        ("line", int(path.line)),
      ])
    }),
  )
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
