///|
/// Returns the edge around everything that is inside at least one of the regions, with arcs replaced by short straight lines.
///
/// A hole is a contour of its own, in the opposite direction.
fn Effort::contours(
  self : Effort,
  regions : Array[Region],
) -> Array[Array[Point]] raise LayiaError {
  let { top, bottom, .. } = Bounds::around(regions.map(region => region.bounds))
  let contour = { points: [], next: [], }
  let mut above : Strip? = None
  let mut above_starts : Array[(Int32, Int32)] = []
  self.strips_where(
    regions,
    Array::make(regions.length(), 0),
    top,
    bottom,
    is_inside => is_inside(0),
    strip => {
      // Rounding can separate two corners at the same height.
      guard strip.bottom - strip.top > TOLERANCE else { return }
      let strip = strip.without_slits()
      let (ends, starts) = contour.join(above, Some(strip), strip.top)
      contour.add_slopes(above_starts, ends)
      above = Some(strip)
      above_starts = starts
    },
  )
  let (ends, _) = contour.join(above, None, bottom)
  contour.add_slopes(above_starts, ends)
  contour.trace()
}

///|
/// Removes spans and gaps without a width, which would become lines inside or outside the shape. A gap can be between two shapes that touch, and a span where the sides of a shape lie on each other.
fn Strip::without_slits(self : Strip) -> Strip {
  let spans : Array[Span] = []
  for span in self.spans {
    if span.right.x - span.left.x < TOLERANCE {
      continue
    }
    if spans is [.., last] && span.left.x - last.right.x < TOLERANCE {
      last.right = span.right
    } else {
      spans.push({ left: span.left, right: span.right, })
    }
  }
  { ..self, spans, }
}

///|
/// The edge of a region as lines between numbered points. The region is on the right of each line, seen in its direction.
priv struct Contour {
  points : Array[Point]
  /// For each point, the points that a line leads to.
  next : Array[Array[Int32]]
}

///|
/// Adds the horizontal lines between two strips. Returns the points at the left and right end of each span, first at the bottom of the upper strip and then at the top of the lower one.
fn Contour::join(
  self : Contour,
  upper : Strip?,
  lower : Strip?,
  y : Double,
) -> (Array[(Int32, Int32)], Array[(Int32, Int32)]) {
  // Each end has its X, the number of its span, whether it is a left end, and whether the span is in the lower strip.
  let ends = []
  let numbers_of = (strip : Strip?, is_lower : Bool) => {
    guard strip is Some({ spans, .. }) else { return [] }
    for index, span in spans {
      ends.push((span.left.edge.x_at(y), index, true, is_lower))
      ends.push((span.right.edge.x_at(y), index, false, is_lower))
    }
    Array::make(spans.length(), (0, 0))
  }
  let upper_points = numbers_of(upper, false)
  let lower_points = numbers_of(lower, true)
  ends.sort_by((a, b) => a.0.compare(b.0))
  let mut last_x = -1.0 / 0.0
  // How much more often the lower strip covers the place than the upper one.
  let mut cover = 0
  for end in ends {
    let (x, span, is_left, is_lower) = end
    if x - last_x > TOLERANCE {
      self.points.push({ x, y, })
      self.next.push([])
      let current = self.points.length() - 1
      for _ in 0..<cover {
        self.next[current - 1].push(current)
      }
      for _ in 0..<-cover {
        self.next[current].push(current - 1)
      }
    }
    last_x = x
    let current = self.points.length() - 1
    cover += if is_left == is_lower { 1 } else { -1 }
    let numbers = if is_lower { lower_points } else { upper_points }
    let (left, right) = numbers[span]
    numbers[span] = if is_left { (current, right) } else { (left, current) }
  }
  (upper_points, lower_points)
}

///|
/// Adds the sides of all spans of a strip.
fn Contour::add_slopes(
  self : Contour,
  tops : Array[(Int32, Int32)],
  bottoms : Array[(Int32, Int32)],
) -> Unit {
  for index, top in tops {
    let bottom = bottoms[index]
    self.next[bottom.0].push(top.0)
    self.next[top.1].push(bottom.1)
  }
}

///|
/// Follows the lines until each of them is used. As many lines lead to a point as away from it, so every way returns to its start.
fn Contour::trace(self : Contour) -> Array[Array[Point]] {
  let contours = []
  for start, _ in self.points {
    while self.next[start].pop() is Some(first) {
      let corners = [self.points[start]]
      let mut current = first
      while current != start {
        add_corner(corners, self.points[current])
        guard self.next[current].pop() is Some(next) else { break }
        current = next
      }
      add_corner(corners, self.points[start])
      ignore(corners.pop())
      if corners is [first, second, .., last] && first.is_on_line(last, second) {
        ignore(corners.remove(0))
      }
      if corners.length() > 2 {
        contours.push(corners)
      }
    }
  }
  contours
}

///|
/// Adds a point and removes the one before it if that is on a straight line between its neighbors.
fn add_corner(corners : Array[Point], point : Point) -> Unit {
  if corners is [.., before, last] && last.is_on_line(before, point) {
    ignore(corners.pop())
  }
  corners.push(point)
}
