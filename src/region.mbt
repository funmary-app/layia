///|
/// The largest part of an ellipse that one straight line replaces, in degrees.
const ARC_STEP = 1.0

///|
/// A side that is not horizontal, stored from its top to its bottom.
priv struct Edge {
  top : Point
  bottom : Point
  is_downward : Bool
}

///|
fn Edge::x_at(self : Edge, y : Double) -> Double {
  let { top, bottom, .. } = self
  top.x + (bottom.x - top.x) * ((y - top.y) / (bottom.y - top.y))
}

///|
priv struct Bounds {
  left : Double
  top : Double
  right : Double
  bottom : Double
}

///|
fn Bounds::touches(self : Bounds, other : Bounds) -> Bool {
  self.left <= other.right + TOLERANCE &&
  other.left <= self.right + TOLERANCE &&
  self.top <= other.bottom + TOLERANCE &&
  other.top <= self.bottom + TOLERANCE
}

///|
/// Returns an area that can remain only because numbers are rounded. It is half as wide as the narrowest rectangle that a file can contain.
fn Bounds::rounding_error(self : Bounds) -> Double {
  (self.right - self.left).max(self.bottom - self.top) * TOLERANCE / 2
}

///|
fn Bounds::around(all : Array[Bounds]) -> Bounds {
  all[1:].fold(init=all[0], (a, b) => {
    left: a.left.min(b.left),
    top: a.top.min(b.top),
    right: a.right.max(b.right),
    bottom: a.bottom.max(b.bottom),
  })
}

///|
/// Tells whether the overlap can be large enough for a warning.
fn Bounds::shares_area(self : Bounds, other : Bounds) -> Bool {
  self.left + TOLERANCE < other.right &&
  other.left + TOLERANCE < self.right &&
  self.top + TOLERANCE < other.bottom &&
  other.top + TOLERANCE < self.bottom
}

///|
/// A path with what the checks need to know about it. Its points are not kept, because thousands of circles would fill the memory.
priv struct Loop {
  path : Path
  bounds : Bounds
  /// Correct only if the sides do not cross each other.
  area : Double
}

///|
fn Effort::measure(self : Effort, path : Path) -> Loop raise LayiaError {
  let points = self.flatten(path)
  let start = path.start
  let mut left = start.x
  let mut top = start.y
  let mut right = start.x
  let mut bottom = start.y
  let mut doubled_area = 0.0
  for index, point in points {
    left = left.min(point.x)
    top = top.min(point.y)
    right = right.max(point.x)
    bottom = bottom.max(point.y)
    let a = point.minus(start)
    let b = points[(index + 1) % points.length()].minus(start)
    doubled_area += a.x * b.y - a.y * b.x
  }
  let bounds = { left, top, right, bottom, }
  { path, bounds, area: doubled_area.abs() / 2, }
}

///|
/// Returns the corners of the path, with arcs replaced by short straight lines.
fn Effort::flatten(self : Effort, path : Path) -> Array[Point] raise LayiaError {
  let points = [path.start]
  let mut arc_points = 0
  let mut from = path.start
  for side in path.sides {
    if side.arc is Some(arc) {
      let between = arc.points_between(from, side.to)
      arc_points += between.length()
      points.append(between)
    }
    points.push(side.to)
    from = side.to
  }
  // Each point on an arc needs a sine and a cosine.
  self.spend(points.length() / 4 + arc_points + 1)
  points
}

///|
/// Returns points on the arc, without its ends.
///
/// They are at whole degrees of the ellipse and not at equal parts of the arc, so that two rooms along the same circle get the same points and no gap between them.
fn Arc::points_between(self : Arc, from : Point, to : Point) -> Array[Point] {
  let radii = self.radii
  let turn = if radii.x == radii.y { 0.0 } else { self.turn }
  // In this frame, the ellipse is a circle with radius 1.
  let on_circle = (point : Point) => {
    let { x, y, } = ({ origin: { x: 0, y: 0, }, turn: -turn, } : Frame).locate(
      point.x,
      point.y,
    )
    Point::{ x: x / radii.x, y: y / radii.y, }
  }
  let start = on_circle(from)
  let end = on_circle(to)
  let half = { x: (end.x - start.x) / 2, y: (end.y - start.y) / 2, }
  let length = half.length()
  guard length > 0 else { [] }
  let distance = (1.0 - length * length).max(0).sqrt() / length
  let side = if self.clockwise { distance } else { -distance }
  let center = {
    x: start.x + half.x - half.y * side,
    y: start.y + half.y + half.x * side,
  }
  let degrees_of = (point : Point) => {
    @math.atan2(point.y - center.y, point.x - center.x) * 180.0 / @math.PI
  }
  let (first, last) = if self.clockwise { (start, end) } else { (end, start) }
  let first = degrees_of(first)
  let last = degrees_of(last)
  let last = if last <= first { last + 360.0 } else { last }
  let (turn_cos, turn_sin) = unit_vector(turn)
  let points = []
  let mut degrees = ((first + TOLERANCE) / ARC_STEP).ceil() * ARC_STEP
  while degrees < last - TOLERANCE {
    let (cos, sin) = unit_vector(degrees)
    let x = (center.x + cos) * radii.x
    let y = (center.y + sin) * radii.y
    points.push({
      x: x * turn_cos - y * turn_sin,
      y: x * turn_sin + y * turn_cos,
    })
    degrees += ARC_STEP
  }
  if !self.clockwise {
    points.rev_in_place()
  }
  points
}

///|
/// Everything inside at least one of `parts` and not inside any of `cuts`.
priv struct Region {
  parts : Array[Loop]
  cuts : Array[Loop]
  /// Around `parts`.
  bounds : Bounds
}

///|
fn Region::new(parts : Array[Loop], cuts : Array[Loop]) -> Region {
  { parts, cuts, bounds: Bounds::around(parts.map(part => part.bounds)), }
}

///|
/// An edge between two heights where no edges cross.
priv struct Crossing {
  /// In the middle between the two heights.
  x : Double
  edge : Edge
  /// The index of its loop among all loops of the sweep.
  owner : Int32
  is_downward : Bool
}

///|
/// Cuts the plane into horizontal strips in which no edges cross, and calls `visit` with the edges from left to right and the top and the bottom of the strip.
///
/// The area between two neighboring edges in a strip is its height times their distance in the middle.
fn Effort::sweep(
  self : Effort,
  loops : Array[Loop],
  top : Double,
  bottom : Double,
  visit : (Array[Crossing], Double, Double) -> Unit,
) -> Unit raise LayiaError {
  let waiting = []
  let heights = [top, bottom]
  for owner, one in loops {
    let points = self.flatten(one.path)
    for index, point in points {
      let next = points[(index + 1) % points.length()]
      let is_downward = point.y < next.y
      let edge = if is_downward {
        { top: point, bottom: next, is_downward, }
      } else {
        { top: next, bottom: point, is_downward, }
      }
      guard edge.bottom.y > edge.top.y else { continue }
      guard edge.bottom.y > top && edge.top.y < bottom else { continue }
      waiting.push((edge, owner))
      for y in [edge.top.y, edge.bottom.y] {
        if y > top && y < bottom {
          heights.push(y)
        }
      }
    }
  }
  self.spend(waiting.length())
  waiting.sort_by((a, b) => a.0.top.y.compare(b.0.top.y))
  heights.sort()
  let mut next = 0
  let mut active : Array[(Edge, Int32)] = []
  for index in 1..<heights.length() {
    let upper = heights[index - 1]
    let lower = heights[index]
    guard lower > upper else { continue }
    active = active.filter(item => item.0.bottom.y > upper)
    while next < waiting.length() && waiting[next].0.top.y <= upper {
      if waiting[next].0.bottom.y > upper {
        active.push(waiting[next])
      }
      next += 1
    }
    let mut from = upper
    for to in self.crossing_heights(active.map(item => item.0), upper, lower) {
      self.spend(active.length())
      let middle = (from + to) / 2
      let crossings = active.map(item => {
        x: item.0.x_at(middle),
        edge: item.0,
        owner: item.1,
        is_downward: item.0.is_downward,
      })
      crossings.sort_by((a, b) => a.x.compare(b.x))
      visit(crossings, from, to)
      from = to
    }
  }
}

///|
/// Returns the heights between `upper` and `lower` where two edges cross, and `lower` after them.
fn Effort::crossing_heights(
  self : Effort,
  edges : Array[Edge],
  upper : Double,
  lower : Double,
) -> Array[Double] raise LayiaError {
  let ends = edges.map(edge => (edge.x_at(upper), edge.x_at(lower)))
  ends.sort_by((a, b) => {
    let order = a.0.compare(b.0)
    if order == 0 {
      a.1.compare(b.1)
    } else {
      order
    }
  })
  let heights = []
  for index in 1..<ends.length() {
    // Most strips have no crossing, so this inner loop usually ends at once.
    let (right_upper, right_lower) = ends[index]
    let mut position = index
    while position > 0 && ends[position - 1].1 > right_lower {
      let (left_upper, left_lower) = ends[position - 1]
      let before = right_upper - left_upper
      let after = left_lower - right_lower
      let y = upper + (lower - upper) * (before / (before + after))
      if y > upper && y < lower {
        heights.push(y)
      }
      ends[position] = ends[position - 1]
      position -= 1
      self.spend(1)
    }
    ends[position] = (right_upper, right_lower)
  }
  heights.sort()
  heights.push(lower)
  heights
}

///|
/// Returns the area that all regions share.
fn Effort::shared_area(
  self : Effort,
  regions : Array[Region],
) -> Double raise LayiaError {
  let top = regions.fold(init=regions[0].bounds.top, (y, region) => {
    y.max(region.bounds.top)
  })
  let bottom = regions.fold(init=regions[0].bounds.bottom, (y, region) => {
    y.min(region.bounds.bottom)
  })
  let count = regions.length()
  let groups = Array::makei(count, index => index)
  self.area_where(regions, groups, top, bottom, is_inside => {
    for group in 0..<count {
      guard is_inside(group) else { return false }
    }
    true
  })
}

///|
/// Returns the area between two heights where `is_counted` holds, as in `strips_where`.
fn Effort::area_where(
  self : Effort,
  regions : Array[Region],
  groups : Array[Int32],
  top : Double,
  bottom : Double,
  is_counted : ((Int32) -> Bool) -> Bool,
) -> Double raise LayiaError {
  let mut area = 0.0
  self.strips_where(regions, groups, top, bottom, is_counted, strip => {
    for span in strip.spans {
      area += (span.right.x - span.left.x) * (strip.bottom - strip.top)
    }
  })
  area
}

///|
/// A horizontal strip in which no edges cross.
priv struct Strip {
  top : Double
  bottom : Double
  /// From left to right. They do not touch each other.
  spans : Array[Span]
}

///|
priv struct Span {
  left : Crossing
  mut right : Crossing
}

///|
/// Calls `visit` for each strip between two heights, with the spans where `is_counted` holds. It asks for groups of regions by their number.
///
/// `groups` has the number of the group of each region, and a group can be empty. A place is inside a group if it is inside at least one of its regions.
fn Effort::strips_where(
  self : Effort,
  regions : Array[Region],
  groups : Array[Int32],
  top : Double,
  bottom : Double,
  is_counted : ((Int32) -> Bool) -> Bool,
  visit : (Strip) -> Unit,
) -> Unit raise LayiaError {
  let loops = []
  // For each loop, the index of its region and whether it is a cut.
  let roles = []
  for index, region in regions {
    for part in region.parts {
      loops.push(part)
      roles.push((index, false))
    }
    for cut in region.cuts {
      loops.push(cut)
      roles.push((index, true))
    }
  }
  let group_count = groups.fold(init=0, (count, group) => count.max(group + 1))
  self.sweep(loops, top, bottom, (crossings, top, bottom) => {
    let is_inside = Array::make(loops.length(), false)
    let parts = Array::make(regions.length(), 0)
    let cuts = Array::make(regions.length(), 0)
    // For each group, how many of its regions the place is inside.
    let depths = Array::make(group_count, 0)
    let spans : Array[Span] = []
    let mut previous : Crossing? = None
    let mut touches_span = false
    for crossing in crossings {
      if previous is Some(left) &&
        is_counted(group => depths.get(group) is Some(1..<_)) {
        if touches_span {
          spans[spans.length() - 1].right = crossing
        } else {
          spans.push({ left, right: crossing, })
        }
        touches_span = true
      } else {
        touches_span = false
      }
      previous = Some(crossing)
      let owner = crossing.owner
      is_inside[owner] = !is_inside[owner]
      let (region, is_cut) = roles[owner]
      let was_inside = parts[region] > 0 && cuts[region] == 0
      let counts = if is_cut { cuts } else { parts }
      counts[region] += if is_inside[owner] { 1 } else { -1 }
      let is_now_inside = parts[region] > 0 && cuts[region] == 0
      if was_inside != is_now_inside {
        depths[groups[region]] += if is_now_inside { 1 } else { -1 }
      }
    }
    visit({ top, bottom, spans, })
  })
}

///|
/// How large the places are that the sides of a path surround.
priv struct SurroundedAreas {
  /// The places that count as inside, which are surrounded an odd number of times.
  inside : Double
  /// The places that are surrounded once, in the more common direction.
  once : Double
  total : Double
}

///|
fn Effort::surrounded_areas(
  self : Effort,
  shape : Loop,
) -> SurroundedAreas raise LayiaError {
  let mut inside = 0.0
  let mut once_clockwise = 0.0
  let mut once_counterclockwise = 0.0
  let mut total = 0.0
  let { top, bottom, .. } = shape.bounds
  self.sweep([shape], top, bottom, (crossings, from, to) => {
    let height = to - from
    let mut turns = 0
    let mut left = 0.0
    for crossing in crossings {
      let area = (crossing.x - left) * height
      match turns {
        0 => ()
        1 => once_counterclockwise += area
        -1 => once_clockwise += area
        _ => ()
      }
      if turns != 0 {
        total += area
      }
      if turns % 2 != 0 {
        inside += area
      }
      left = crossing.x
      turns += if crossing.is_downward { 1 } else { -1 }
    }
  })
  { inside, once: once_clockwise.max(once_counterclockwise), total, }
}

///|
/// Tells whether an area is more than 0.1% of another, so that rounded coordinates and flattened arcs cause no warnings.
fn is_noticeable(area : Double, whole : Double) -> Bool {
  area > whole * 0.001
}

///|
/// How much work has been done.
priv struct Effort {
  mut spent : Int32
  limit : Int32
  mut line : Int32
}

///|
const MAX_EFFORT = 10_000_000

///|
/// A file could contain shapes that keep a program busy for hours, so the work has a limit.
fn Effort::spend(self : Effort, amount : Int32) -> Unit raise LayiaError {
  self.spent += amount
  if self.spent > self.limit {
    reject(self.line, "the shapes in this file take too long to check")
  }
}
