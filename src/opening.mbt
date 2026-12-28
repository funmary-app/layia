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
  let mut allow = []
  let { custom, others, } = self.read_contents(
    statement.block.unwrap_or([]),
    keyword.to_owned(),
    property => {
      match property.key {
        "alt" => alt = Some(property.text())
        "allow" => allow = property.warning_codes()
        _ => return false
      }
      true
    },
  )
  if others is [inner, ..] {
    reject(inner.line, "a \{keyword} can only contain properties")
  }
  let at = outer.locate(start.x, start.y)
  { at, to: end, kinds, alt, allow, between: [], custom, line, }
}

///|
/// How far from a wall an opening can be, as a part of the shorter side of the room. Positions on slanted and round walls are always rounded.
const REACH = 0.01

///|
fn Bounds::reach(self : Bounds) -> Double {
  (self.right - self.left).min(self.bottom - self.top) * REACH
}

///|
priv struct Neighbor {
  path : Array[Int32]
  region : Region
  /// The rooms directly inside this one.
  inner : Array[Region]
}

///|
/// Finds what is on the sides of every door and window of a floor.
fn Effort::locate_openings(
  self : Effort,
  floor : Floor,
) -> Unit raise LayiaError {
  let openings = [..floor.doors, ..floor.windows]
  collect_openings(floor.rooms, openings)
  guard !openings.is_empty() else { return }
  let neighbors = []
  ignore(self.collect_neighbors(floor.rooms, [], neighbors))
  let outlines = floor.outlines.map(outline => {
    self.measure_region(outline.parts, outline.cuts)
  })

  // Going from left to right leaves only a few rooms to compare with each opening.
  let order = Array::makei(neighbors.length(), index => index)
  let start = (index : Int32) => {
    let { bounds, .. } = neighbors[index].region
    bounds.left - bounds.reach()
  }
  order.sort_by((a, b) => start(a).compare(start(b)))
  openings.sort_by((a, b) => a.middle().x.compare(b.middle().x))
  let mut next = 0
  let mut open = []
  for opening in openings {
    self.line = opening.line
    let { x, y, } = opening.middle()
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
    opening.between.append(
      self.places_beside(opening, near.map(index => neighbors[index]), outlines),
    )
  }
}

///|
fn collect_openings(rooms : Array[Room], openings : Array[Opening]) -> Unit {
  for room in rooms {
    openings.append(room.doors)
    openings.append(room.windows)
    collect_openings(room.rooms, openings)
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
/// Returns the places that a small square around the opening lies in. The result is empty if there is no wall.
fn Effort::places_beside(
  self : Effort,
  opening : Opening,
  neighbors : Array[Neighbor],
  outlines : Array[Region],
) -> Array[Place] raise LayiaError {
  let beside = neighbors.filter(neighbor => {
    let { region, inner, .. } = neighbor
    let square = self.square_around(opening, region.bounds)
    let is_own = is_inside => is_inside(1) && !is_inside(2)
    self.is_partly(square, [[region], inner], is_own)
  })
  let places = beside.map(neighbor => Place::Room(neighbor.path))
  match beside {
    [] => {
      guard !outlines.is_empty() else { return [] }
      let bounds = Bounds::around(outlines.map(outline => outline.bounds))
      let square = self.square_around(opening, bounds)
      let is_on_edge = self.is_partly(square, [outlines], is_inside => {
          is_inside(1)
        }) &&
        self.is_partly(square, [outlines], is_inside => !is_inside(1))
      if is_on_edge {
        places.push(Floor)
        places.push(Outside)
      }
    }
    [{ region, .. }] => {
      let square = self.square_around(opening, region.bounds)
      if !self.is_partly(square, [[region]], is_inside => !is_inside(1)) {
        return []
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
  opening : Opening,
  bounds : Bounds,
) -> Loop raise LayiaError {
  let { x, y, } = opening.middle()
  let reach = bounds.reach()
  let frame : Frame = { origin: { x: x - reach, y: y - reach, }, turn: 0, }
  self.measure(rectangle(frame, reach * 2, reach * 2, opening.line))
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
