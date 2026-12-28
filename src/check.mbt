///|
/// What a warning is about.
pub(all) enum WarningCode {
  /// Two rooms in the same block share a place.
  RoomsOverlap
  /// A room is not completely inside the room that contains it.
  RoomOutside
  /// A `cut` removes nothing.
  CutMisses
  /// An `add` does not touch the rest of its room or outline.
  AddApart
  /// The sides of a polygon cross each other.
  SidesCross
  /// The sides of a polygon surround nothing, or `cut` statements remove a whole room or outline.
  ShapeEmpty
  /// A door or a window is not on a wall.
  WallMissing
  /// It is unclear what a door connects, or in which direction.
  DoorUnclear
  /// There is no way from one stop of a route to the next.
  RouteBroken
}

///|
/// Something in a valid file that is probably a mistake.
pub(all) struct Warning {
  /// The path of the file of a floor, or `None` for the file of the building.
  file : String?
  line : Int32
  code : WarningCode
  message : String
}

///|
/// Finds what is probably a mistake in a valid file. The warnings are in the order of their lines, with at most one for each line and code. Those in the files of floors come after those in the file of the building.
///
/// Raises a `LayiaError` if the file has so many shapes in one place that the check would take too long.
///
/// ```mbt check
/// test {
///   let building = @layia.parse(
///     "format: 0\nfloor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}",
///   )
///   let warnings = @layia.check(building)
///   assert_eq(warnings.map(warning => warning.line), [4])
/// }
/// ```
pub fn check(building : Building) -> Array[Warning] raise LayiaError {
  let checker = {
    warnings: [],
    reported: Map([]),
    file: None,
    files: Map([(None, 0)]),
    effort: { spent: 0, limit: MAX_EFFORT, line: 1, },
  }
  let mut checked = (0, None)
  for floor in building.floors {
    // Floors that share a plan have the same line and the same shapes.
    guard (floor.line, floor.file) != checked else { continue }
    checked = (floor.line, floor.file)
    checker.enter_file(floor.file)
    in_file(floor.file, () => {
      for outline in floor.outlines {
        ignore(
          checker.check_area(
            outline.parts,
            outline.cuts,
            outline.allow,
            outline.parts[0].line,
          ),
        )
      }
      checker.check_openings(floor.doors, floor.windows, [])
      checker.check_rooms(floor.rooms, None, [])
    })
  }
  checker.enter_file(None)
  checker.check_routes(building)
  checker.warnings.sort_by((a, b) => {
    (checker.files[a.file], a.line).compare((checker.files[b.file], b.line))
  })
  checker.warnings
}

///|
priv struct Checker {
  warnings : Array[Warning]
  reported : Map[String, Unit]
  /// Where the shapes are that are checked at the moment.
  mut file : String?
  /// The order of the files.
  files : Map[String?, Int32]
  effort : Effort
}

///|
fn Checker::enter_file(self : Checker, file : String?) -> Unit {
  self.file = file
  if !self.files.contains(file) {
    self.files[file] = self.files.length()
  }
}

///|
fn Checker::warn(
  self : Checker,
  allow : Array[String],
  line : Int32,
  code : WarningCode,
  message : String,
) -> Unit {
  if !allow.contains(code.name()) &&
    is_new(self.reported, "\{line} \{code.name()} \{self.file.unwrap_or("")}") {
    self.warnings.push({ file: self.file, line, code, message, })
  }
}

///|
/// Returns the code from the specification, such as `rooms-overlap`.
pub fn WarningCode::name(self : WarningCode) -> String {
  match self {
    RoomsOverlap => "rooms-overlap"
    RoomOutside => "room-outside"
    CutMisses => "cut-misses"
    AddApart => "add-apart"
    SidesCross => "sides-cross"
    ShapeEmpty => "shape-empty"
    WallMissing => "wall-missing"
    DoorUnclear => "door-unclear"
    RouteBroken => "route-broken"
  }
}

///|
/// Checks the shapes of one room or outline on this line, and returns the region that they form and its area.
fn Checker::check_area(
  self : Checker,
  parts : Array[Path],
  cuts : Array[Path],
  allow : Array[String],
  line : Int32,
) -> (Region, Double) raise LayiaError {
  let mut is_simple = parts.length() == 1 && cuts.is_empty()
  let flatten = (path : Path) => {
    self.effort.line = path.line
    let shape = self.effort.measure(path)
    let is_ellipse = path.sides is [{ arc: Some(_), .. }, { arc: Some(_), .. }]
    if !is_ellipse {
      let { inside, once, total, } = self.effort.surrounded_areas(shape)
      if is_noticeable(total - once, total) {
        is_simple = false
        self.warn(
          allow,
          path.line,
          SidesCross,
          "the sides of this shape cross each other",
        )
      }
      if !is_noticeable(inside, total) ||
        inside <= shape.bounds.rounding_error() {
        self.warn(
          allow,
          path.line,
          ShapeEmpty,
          "the sides of this shape surround nothing",
        )
      }
    }
    shape
  }
  let region = Region::new(parts.map(flatten), cuts.map(flatten))
  if parts.length() > 1 {
    for index, part in region.parts {
      self.effort.spend(region.parts.length())
      let touching = region.parts.filter(other => {
        other.bounds.touches(part.bounds)
      })
      // The add itself is always one of them.
      if index > 0 && touching.length() == 1 {
        self.warn(
          allow,
          parts[index].line,
          AddApart,
          "this add does not touch the rest; its position counts from the position of the room or outline",
        )
      }
    }
  }
  let whole = Region::new(region.parts, [])
  for index, cut in region.cuts {
    let cut = Region::new([cut], [])
    let removed = self.effort.shared_area([cut, whole])
    if !is_noticeable(removed, self.effort.shared_area([cut])) {
      self.warn(
        allow,
        cuts[index].line,
        CutMisses,
        "this cut removes nothing; its position counts from the position of the room or outline",
      )
    }
  }
  if is_simple {
    return (region, region.parts[0].area)
  }
  let area = self.effort.shared_area([region])
  if !cuts.is_empty() && !is_noticeable(area, self.effort.shared_area([whole])) {
    self.warn(allow, line, ShapeEmpty, "nothing is left of this after its cuts")
  }
  (region, area)
}

///|
priv struct CheckedRoom {
  room : Room
  region : Region
  area : Double
}

///|
fn Checker::check_rooms(
  self : Checker,
  rooms : Array[Room],
  outer : CheckedRoom?,
  outer_path : Array[Int32],
) -> Unit raise LayiaError {
  let checked = []
  for index, room in rooms {
    if room.parts.is_empty() {
      if outer is Some(outer) && !outer.region.bounds.touches(room.at.bounds()) {
        self.warn_outside(room, outer.room)
      }
      continue
    }
    let (region, area) = self.check_area(
      room.parts,
      room.cuts,
      room.allow,
      room.line,
    )
    let current = { room, region, area, }
    checked.push(current)
    if outer is Some(outer) {
      let inside = self.effort.shared_area([region, outer.region])
      if is_noticeable(area - inside, area) {
        self.warn_outside(room, outer.room)
      }
    }
    let path = [..outer_path, index]
    self.check_openings(room.doors, room.windows, path)
    self.check_rooms(room.rooms, Some(current), path)
  }
  self.check_overlaps(checked)
}

///|
/// Checks the doors and windows in one block. `outer` is the path of its room, or empty for a floor.
fn Checker::check_openings(
  self : Checker,
  doors : Array[Opening],
  windows : Array[Opening],
  outer : Array[Int32],
) -> Unit {
  for opening in [..doors, ..windows] {
    let has_wall = if outer.is_empty() {
      !opening.between.is_empty()
    } else {
      opening.between
      .iter()
      .any(place => place is Room(path) && path.has_prefix(outer))
    }
    if !has_wall {
      let message = if outer.is_empty() {
        "there is no wall here"
      } else {
        "this room has no wall here; the position counts from the position of the room"
      }
      self.warn(opening.allow, opening.line, WallMissing, message)
    }
  }
  for door in doors {
    if door.between.length() > 2 {
      self.warn(
        door.allow,
        door.line,
        DoorUnclear,
        "\{door.between.length()} rooms meet here, so it is unclear which ones the door connects",
      )
    }
    if door.pass is Some(In | Out) && !door.between.is_empty() {
      let has_direction = door.between
        .iter()
        .any(place => {
          match place {
            Room(path) => !outer.is_empty() && path == outer
            Outside => outer.is_empty()
            Floor => false
          }
        })
      if !has_direction {
        let message = if outer.is_empty() {
          "\"in\" and \"out\" need a door that leads outside, or a door in the block of a room"
        } else {
          "\"in\" and \"out\" need a door on the wall of the room whose block it is in"
        }
        self.warn(door.allow, door.line, DoorUnclear, message)
      }
    }
  }
}

///|
fn Checker::check_routes(
  self : Checker,
  building : Building,
) -> Unit raise LayiaError {
  guard !building.routes.is_empty() else { return }
  let ways = Ways::new(building)
  let show = (stop : Stop) => {
    let floor = building.floors[stop.floor]
    let mut room = floor.rooms[stop.room[0]]
    for index in stop.room[1:] {
      room = room.rooms[index]
    }
    "\{floor.label}#\{room.id.unwrap_or("")}"
  }
  for route in building.routes {
    self.effort.line = route.line
    for index in 1..<route.stops.length() {
      let from = route.stops[index - 1]
      let to = route.stops[index]
      if !ways.is_reachable(self.effort, from, to) {
        self.warn(
          route.allow,
          route.line,
          RouteBroken,
          "there is no way from \{show(from)} to \{show(to)}",
        )
        break
      }
    }
  }
}

///|
fn Point::bounds(self : Point) -> Bounds {
  { left: self.x, top: self.y, right: self.x, bottom: self.y, }
}

///|
fn Checker::warn_outside(self : Checker, room : Room, outer : Room) -> Unit {
  self.warn(
    room.allow,
    room.line,
    RoomOutside,
    "[\{room.name}] is not completely inside [\{outer.name}]; its position counts from the position of that room",
  )
}

///|
fn Checker::check_overlaps(
  self : Checker,
  rooms : Array[CheckedRoom],
) -> Unit raise LayiaError {
  guard rooms.length() > 1 else { return }
  // Going along the longer side of the floor leaves fewer rooms to compare at once.
  let all = Bounds::around(rooms.map(room => room.region.bounds))
  let is_wide = all.right - all.left > all.bottom - all.top
  let start = (room : CheckedRoom) => {
    let { left, top, .. } = room.region.bounds
    if is_wide {
      left
    } else {
      top
    }
  }
  let end = (room : CheckedRoom) => {
    let { right, bottom, .. } = room.region.bounds
    if is_wide {
      right
    } else {
      bottom
    }
  }
  let order = Array::makei(rooms.length(), index => index)
  order.sort_by((a, b) => start(rooms[a]).compare(start(rooms[b])))
  let is_reported = Array::make(rooms.length(), false)
  let mut open = []
  for index in order {
    let room = rooms[index]
    self.effort.line = room.room.line
    self.effort.spend(open.length() / 8 + 1)
    open = open.filter(other => end(rooms[other]) > start(room))
    for other in open {
      let later = index.max(other)
      guard !is_reported[later] else { continue }
      let first = rooms[index.min(other)]
      let second = rooms[later]
      guard first.region.bounds.shares_area(second.region.bounds) else {
        continue
      }
      let code = RoomsOverlap.name()
      if first.room.allow.contains(code) || second.room.allow.contains(code) {
        continue
      }
      let shared = self.effort.shared_area([first.region, second.region])
      if is_noticeable(shared, first.area.min(second.area)) {
        is_reported[later] = true
        self.warn(
          second.room.allow,
          second.room.line,
          RoomsOverlap,
          "[\{second.room.name}] overlaps [\{first.room.name}] on line \{first.room.line}",
        )
      }
    }
    open.push(index)
  }
}
