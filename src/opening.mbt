///|
/// Reads a `door` or a `window`. `between` stays empty until the whole floor is known.
fn Scope::read_opening(
  self : Scope,
  statement : Statement,
  outer : Frame,
) -> Opening raise LayiaError {
  let line = statement.line
  let keyword = statement.keyword()
  let elements = statement.elements("\{keyword} at X,Y to X,Y .KIND")
  ignore(elements.take_keyword(keyword))
  let start = elements.take_position()
  let end = if elements.take_keyword("to") {
    let (x, y) = elements.require(
      text => numbers(text, ','),
      "a position without spaces after to, such as to 6,0",
    )
    if start.is_same({ x, y, }) {
      reject(line, "the positions after at and to must be different")
    }
    Some(outer.locate(x, y))
  } else {
    None
  }
  let kinds = elements.take_kinds()
  elements.finish()
  let mut alt = None
  let alts = Translations::new("alt")
  let mut allow = []
  let mut pass = None
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    keyword.to_owned(),
    property => {
      match property.key {
        "alt" => alt = Some(property.text())
        "allow" => allow = property.warning_codes()
        "pass" if keyword == "door" =>
          pass = Some(property.pass(property.text(), [Blocked, In, Out]))
        _ => return alts.read(property)
      }
      true
    },
  )
  if others is [inner, ..] {
    reject(inner.line, "a \{keyword} can only contain properties")
  }
  let at = outer.locate(start.x, start.y)
  let alts = alts.finish(alt, self.language)
  { at, to: end, kinds, alt, alts, allow, pass, between: [], custom, line, }
}

///|
/// How far from a wall an opening can be, as a part of the shorter side of the room. Positions on slanted and round walls are always rounded.
const REACH = 0.01

///|
fn Bounds::reach(self : Bounds) -> Double {
  (self.right - self.left).min(self.bottom - self.top) * REACH
}

///|
/// A position whose surroundings are looked up: the middle of a door or window, or a room that is a point.
priv struct Spot {
  at : Point
  line : Int32
  is_point : Bool
  between : Array[Place]
}

///|
priv struct Neighbor {
  path : Array[Int32]
  region : Region
  /// The rooms directly inside this one.
  inner : Array[Region]
}

///|
/// Finds what is on the sides of every door and window of a floor, and where its points are.
fn Effort::locate_openings(
  self : Effort,
  floor : Floor,
) -> Unit raise LayiaError {
  let spots = []
  add_openings(floor.doors, floor.windows, spots)
  collect_spots(floor.rooms, spots)
  guard !spots.is_empty() else { return }
  let neighbors = []
  ignore(self.collect_neighbors(floor.rooms, [], neighbors))
  let outlines = floor.outlines.map(outline => {
    self.measure_region(outline.parts, outline.cuts)
  })

  // Going from left to right leaves only a few rooms to compare with each spot.
  let order = Array::makei(neighbors.length(), index => index)
  let start = (index : Int32) => {
    let { bounds, .. } = neighbors[index].region
    bounds.left - bounds.reach()
  }
  order.sort_by((a, b) => start(a).compare(start(b)))
  spots.sort_by((a, b) => a.at.x.compare(b.at.x))
  let mut next = 0
  let mut open = []
  for spot in spots {
    self.line = spot.line
    let { x, y, } = spot.at
    while next < order.length() && start(order[next]) <= x {
      open.push(order[next])
      next += 1
    }
    self.spend(open.length() / 8 + 1)
    open = open.filter(index => {
      let { bounds, .. } = neighbors[index].region
      bounds.right + bounds.reach() >= x
    })
    let near = open.filter(index => {
      let { bounds, .. } = neighbors[index].region
      let reach = bounds.reach()
      bounds.top - reach <= y && bounds.bottom + reach >= y
    })
    near.sort()
    spot.between.append(
      self.places_beside(spot, near.map(index => neighbors[index]), outlines),
    )
  }
}

///|
fn collect_spots(rooms : Array[Room], spots : Array[Spot]) -> Unit {
  for room in rooms {
    if room.parts.is_empty() {
      let { at, line, between, .. } = room
      spots.push({ at, line, is_point: true, between, })
    }
    add_openings(room.doors, room.windows, spots)
    collect_spots(room.rooms, spots)
  }
}

///|
fn add_openings(
  doors : Array[Opening],
  windows : Array[Opening],
  spots : Array[Spot],
) -> Unit {
  for opening in [..doors, ..windows] {
    let { line, between, .. } = opening
    spots.push({ at: opening.middle(), line, is_point: false, between, })
  }
}

///|
/// Adds every room that is not a point, in the order of the file, and returns the regions of `rooms`.
fn Effort::collect_neighbors(
  self : Effort,
  rooms : Array[Room],
  outer : Array[Int32],
  neighbors : Array[Neighbor],
) -> Array[Region] raise LayiaError {
  let regions = []
  for index, room in rooms {
    guard !room.parts.is_empty() else { continue }
    self.line = room.line
    let path = [..outer, index]
    let region = self.measure_region(room.parts, room.cuts)
    let inner = []
    neighbors.push({ path, region, inner, })
    inner.append(self.collect_neighbors(room.rooms, path, neighbors))
    regions.push(region)
  }
  regions
}

///|
fn Effort::measure_region(
  self : Effort,
  parts : Array[Path],
  cuts : Array[Path],
) -> Region raise LayiaError {
  Region::new(
    parts.map(path => self.measure(path)),
    cuts.map(path => self.measure(path)),
  )
}

///|
fn Opening::middle(self : Opening) -> Point {
  let to = self.to.unwrap_or(self.at)
  { x: (self.at.x + to.x) / 2, y: (self.at.y + to.y) / 2, }
}

///|
/// Returns the places that a small square around the spot lies in. For a door or a window, the result is empty if there is no wall.
fn Effort::places_beside(
  self : Effort,
  spot : Spot,
  neighbors : Array[Neighbor],
  outlines : Array[Region],
) -> Array[Place] raise LayiaError {
  let beside = neighbors.filter(neighbor => {
    let { region, inner, .. } = neighbor
    let square = self.square_around(spot, region.bounds)
    let is_own = is_inside => is_inside(1) && !is_inside(2)
    self.is_partly(square, [[region], inner], is_own)
  })
  let places = beside.map(neighbor => Place::Room(neighbor.path))
  match beside {
    [] => {
      let only_floor = if spot.is_point { [Place::Floor] } else { [] }
      guard !outlines.is_empty() else { return only_floor }
      let bounds = Bounds::around(outlines.map(outline => outline.bounds))
      let square = self.square_around(spot, bounds)
      let has_floor = self.is_partly(square, [outlines], is_inside => {
        is_inside(1)
      })
      let has_outside = self.is_partly(square, [outlines], is_inside => {
        !is_inside(1)
      })
      match (has_floor, has_outside) {
        (true, true) => {
          places.push(Floor)
          places.push(Outside)
        }
        (true, false) => return only_floor
        _ => if spot.is_point { places.push(Outside) }
      }
    }
    [{ region, .. }] => {
      let square = self.square_around(spot, region.bounds)
      if !self.is_partly(square, [[region]], is_inside => !is_inside(1)) {
        return if spot.is_point { places } else { [] }
      }
      let has_floor = outlines.is_empty() ||
        self.is_partly(square, [[region], outlines], is_inside => {
          !is_inside(1) && is_inside(2)
        })
      places.push(if has_floor { Floor } else { Outside })
    }
    _ => ()
  }
  places
}

///|
fn Effort::square_around(
  self : Effort,
  spot : Spot,
  bounds : Bounds,
) -> Loop raise LayiaError {
  let { x, y, } = spot.at
  let reach = bounds.reach()
  let frame : Frame = { origin: { x: x - reach, y: y - reach, }, turn: 0, }
  self.measure(rectangle(frame, reach * 2, reach * 2, spot.line))
}

///|
/// Tells whether a noticeable part of the square is where `is_counted` holds. It asks for groups of regions by their number, counted from 1. A place is inside a group if it is inside at least one of its regions.
fn Effort::is_partly(
  self : Effort,
  square : Loop,
  groups : Array[Array[Region]],
  is_counted : ((Int32) -> Bool) -> Bool,
) -> Bool raise LayiaError {
  let regions = [Region::new([square], [])]
  let group_of = [0]
  for index, group in groups {
    for region in group {
      if region.bounds.touches(square.bounds) {
        regions.push(region)
        group_of.push(index + 1)
      }
    }
  }
  let { top, bottom, .. } = square.bounds
  let area = self.area_where(regions, top, bottom, is_inside => {
    is_inside(0) &&
    is_counted(group => {
      for index, other in group_of {
        if other == group && is_inside(index) {
          return true
        }
      }
      false
    })
  })
  is_noticeable(area, square.area)
}
