///|
/// A name with its place in a shape.
priv struct Label {
  lines : Array[String]
  center : Point
  size : Double
  is_upright : Bool
}

///|
/// One way to break a name into lines.
priv struct Wrapping {
  lines : Array[String]
  /// The widest line, as a multiple of the font size. It is an estimate, because the font is not known.
  width : Double
  /// How much larger the name has to become before this way is better than a single line.
  gain : Double
}

///|
const LINE_HEIGHT = 1.2

///|
/// How much of a free place a name can fill.
const FILL = 0.88

///|
/// How much larger a name has to become before it is turned by 90 degrees.
const TURNING_GAIN = 1.5

///|
/// Tells whether a line can end before or after the character, which is true for Chinese and Japanese, and whether it is as wide as it is high.
fn is_wide(character : Char) -> Bool {
  character
  is ('\u{1100}'..<='\u{115F}'
  | '\u{2E80}'..<='\u{A4CF}'
  | '\u{AC00}'..<='\u{D7A3}'
  | '\u{F900}'..<='\u{FAFF}'
  | '\u{FE30}'..<='\u{FE6F}'
  | '\u{FF00}'..<='\u{FF60}'
  | '\u{FFE0}'..<='\u{FFE6}'
  | '\u{1F300}'..<='\u{1FAFF}'
  | '\u{20000}'..<='\u{3FFFD}')
}

///|
/// Tells whether a line must not start with the character.
fn is_bound_to_previous(character : Char) -> Bool {
  "、。，．・：；！？ー〜）」』】〉》ぁぃぅぇぉっゃゅょァィゥェォッャュョ".contains_char(
    character,
  )
}

///|
/// Tells whether a line must not end with the character.
fn is_bound_to_next(character : Char) -> Bool {
  "（「『【〈《".contains_char(character)
}

///|
fn width_of(text : StringView) -> Double {
  let mut width = 0.0
  for character in text {
    width += if is_wide(character) {
      1.0
    } else if character is ('i' | 'j' | 'l' | 't' | 'f' | 'I' | ' '..<='/') {
      0.4
    } else if character is ('A'..<='Z' | 'm' | 'w') {
      0.75
    } else {
      0.6
    }
  }
  width
}

///|
/// Groups the characters whose words are usually written without another group in between.
fn script_of(character : Char) -> Int32 {
  match character {
    '\u{3041}'..<='\u{309F}' => 1
    '\u{30A0}'..<='\u{30FF}' => 2
    '\u{31F0}'..<='\u{31FF}' => 2
    _ => if is_wide(character) { 3 } else { 0 }
  }
}

///|
/// Splits a name where a line can end. Spaces stay at the end of a piece. Chinese and Japanese words have no spaces, so they are only kept whole as far as the script tells.
fn split_name(name : String, keeps_words : Bool) -> Array[String] {
  let pieces = []
  let mut piece = StringBuilder()
  let mut previous = ' '
  for character in name {
    let is_between_wide = (is_wide(previous) || is_wide(character)) &&
      !is_bound_to_previous(character) &&
      !is_bound_to_next(previous) &&
      !(keeps_words && script_of(previous) == script_of(character))
    let can_break = !is_blank(character) &&
      (is_blank(previous) || is_between_wide)
    if can_break && !piece.is_empty() {
      pieces.push(piece.to_string())
      piece = StringBuilder()
    }
    piece.write_char(character)
    previous = character
  }
  pieces.push(piece.to_string())
  pieces
}

///|
/// Returns the ways to write a name on one, two, and three lines, each with lines of similar width. If there are `pieces`, a line only ends between them.
fn wrap_name(name : String, pieces : Array[String]) -> Array[Wrapping] {
  let wrappings = []
  let is_split = !pieces.is_empty()
  for keeps_words in (if is_split { [true] } else { [true, false] }) {
    let pieces = if is_split { pieces } else { split_name(name, keeps_words) }
    let widths = pieces.map(piece => width_of(piece))
    let total = widths.fold(init=0.0, (sum, width) => sum + width)
    let widest = widths.fold(init=0.0, (widest, width) => widest.max(width))
    for count in (if keeps_words { 1 } else { 2 })..<=pieces.length().min(3) {
      let mut limit = widest.max(total / count.to_double())
      let mut lines = fill_lines(pieces, widths, limit)
      while lines.length() > count {
        limit += total / 20
        lines = fill_lines(pieces, widths, limit)
      }
      let width = lines.fold(init=0.0, (width, line) => {
        width.max(width_of(line))
      })
      let gain = if !keeps_words { 1.6 } else if count > 1 { 1.1 } else { 1.0 }
      wrappings.push({ lines, width, gain, })
    }
  }
  wrappings
}

///|
fn fill_lines(
  pieces : Array[String],
  widths : Array[Double],
  limit : Double,
) -> Array[String] {
  let lines = []
  let mut line = StringBuilder()
  let mut width = 0.0
  for index, piece in pieces {
    if width > 0 && width + widths[index] > limit + TOLERANCE {
      lines.push(line.to_string().trim().to_owned())
      line = StringBuilder()
      width = 0
    }
    line.write_string(piece)
    width += widths[index]
  }
  lines.push(line.to_string().trim().to_owned())
  lines
}

///|
/// A name in one of the free places of a shape.
priv struct Candidate {
  label : Label
  /// The font size, less what the look of the lines costs.
  score : Double
  distance : Double
}

///|
/// Finds where the name is about as large as it can be. Among these places, it takes the one closest to the middle of the largest free place, which is the one closest to `middle` if there are several.
fn place_label(
  name : String,
  pieces : Array[String],
  places : Array[Bounds],
  middle : Point,
  max_size : Double,
) -> Label? {
  let wrappings = wrap_name(name, pieces)
  let distance_of = (place : Bounds) => place.center().minus(middle).length()
  guard places is [first, .. others] else { return None }
  let largest = others.fold(init=first, (best, place) => {
    let gain = place.area() - best.area() * (1.0 + TOLERANCE)
    let is_equal = gain > -2.0 * TOLERANCE * best.area()
    if gain > 0 || (is_equal && distance_of(place) < distance_of(best)) {
      place
    } else {
      best
    }
  })
  let target = largest.center()
  let mut candidates : Array[Candidate] = []
  for place in places {
    let width = (place.right - place.left) * FILL
    let height = (place.bottom - place.top) * FILL
    let center = place.center()
    let distance = center.minus(target).length()
    for wrapping in wrappings {
      let { lines, width: long, gain, } = wrapping
      let high = lines.length().to_double() * LINE_HEIGHT
      let add = (size : Double, is_upright : Bool, cost : Double) => {
        let label = { lines, center, size, is_upright, }
        candidates.push({ label, score: size / cost, distance, })
      }
      add((width / long).min(height / high).min(max_size), false, gain)
      if lines.length() == 1 {
        let size = (height / long).min(width / high).min(max_size)
        add(size, true, TURNING_GAIN)
      }
    }
  }
  let best = candidates.fold(init=0.0, (best, one) => best.max(one.score))
  candidates = candidates.filter(one => one.score >= best * 0.85)
  guard candidates is [first, .. others] else { return None }
  let nearest = others.fold(init=first, (best, one) => {
    let closer = best.distance - one.distance
    if closer > TOLERANCE ||
      (closer > -TOLERANCE && one.score > best.score * (1.0 + TOLERANCE)) {
      one
    } else {
      best
    }
  })
  Some(nearest.label)
}

///|
fn Bounds::area(self : Bounds) -> Double {
  (self.right - self.left) * (self.bottom - self.top)
}

///|
fn Bounds::center(self : Bounds) -> Point {
  { x: (self.left + self.right) / 2, y: (self.top + self.bottom) / 2, }
}

///|
/// How many rows a shape is cut into to find a place for its name, if there is nothing in it.
const ROWS = 16

///|
const MAX_ROWS = 100

///|
/// Returns rectangles inside a shape and outside the shapes in it. For each range of rows, there is the widest one.
fn Effort::free_places(
  self : Effort,
  shape : Region,
  inner : Array[Region],
) -> Array[Bounds] raise LayiaError {
  let { left, top, right, bottom, } = shape.bounds
  let height = bottom - top
  // Most rooms are rectangles like this.
  if inner.is_empty() &&
    shape
    is { parts: [{ path: { sides: [_, _, _], .. }, area, .. }], cuts: [], .. } &&
    area >= (right - left) * height * (1.0 - TOLERANCE) {
    return [shape.bounds]
  }
  let cut_into = (count : Int32) => {
    Array::makei(count + 1, index => {
      top + height * index.to_double() / count.to_double()
    })
  }
  let mut heights = cut_into(ROWS)
  // Rows that end at the shapes inside leave no gap above and below them.
  for region in inner {
    for y in [region.bounds.top, region.bounds.bottom] {
      if y > top && y < bottom {
        heights.push(y)
      }
    }
  }
  heights.sort()
  heights.dedup()
  if heights.length() > MAX_ROWS {
    heights = cut_into(MAX_ROWS)
  }
  let edges = self.edges_of(shape, inner)
  let rows = []
  for index in 1..<heights.length() {
    let upper = heights[index - 1]
    let lower = heights[index]
    let inset = (lower - upper) * 0.01
    guard inset > 0 else { continue }
    let spans = common_spans(
      edges.spans_at(upper + inset),
      edges.spans_at(lower - inset),
    )
    rows.push((upper, lower, spans))
  }
  let places = []
  for first in 0..<rows.length() {
    let mut spans = rows[first].2
    for last in first..<rows.length() {
      spans = common_spans(spans, rows[last].2)
      guard spans is [widest, .. others] else { break }
      let (left, right) = others.fold(init=widest, (widest, span) => {
        if span.1 - span.0 > widest.1 - widest.0 {
          span
        } else {
          widest
        }
      })
      places.push({ left, right, top: rows[first].0, bottom: rows[last].1, })
    }
  }
  places
}

///|
priv enum Role {
  Part
  Cut
  Obstacle
}

///|
priv struct Edges {
  loops : Array[(Role, Bounds, Array[Point])]
}

///|
fn Effort::edges_of(
  self : Effort,
  shape : Region,
  inner : Array[Region],
) -> Edges raise LayiaError {
  let loops = []
  let add = (role : Role, all : Array[Loop]) => {
    for one in all {
      loops.push((role, one.bounds, self.flatten(one.path)))
    }
  }
  add(Part, shape.parts)
  add(Cut, shape.cuts)
  for region in inner {
    add(Obstacle, region.parts)
  }
  { loops, }
}

///|
/// Returns the free places on a horizontal line as pairs of X, from left to right.
fn Edges::spans_at(self : Edges, y : Double) -> Array[(Double, Double)] {
  let ends = []
  for one in self.loops {
    let (role, bounds, points) = one
    guard bounds.top <= y && y <= bounds.bottom else { continue }
    let crossings = []
    for index, point in points {
      let next = points[(index + 1) % points.length()]
      if (point.y <= y) != (next.y <= y) {
        crossings.push(
          point.x + (next.x - point.x) * ((y - point.y) / (next.y - point.y)),
        )
      }
    }
    crossings.sort()
    for index, x in crossings {
      ends.push((x, role, if index % 2 == 0 { 1 } else { -1 }))
    }
  }
  ends.sort_by((a, b) => a.0.compare(b.0))
  let spans : Array[(Double, Double)] = []
  let mut parts = 0
  let mut blocks = 0
  let mut left = 0.0
  for end in ends {
    let (x, role, change) = end
    if parts > 0 && blocks == 0 && x > left {
      if spans is [.., last] && last.1 == left {
        spans[spans.length() - 1] = (last.0, x)
      } else {
        spans.push((left, x))
      }
    }
    left = x
    match role {
      Part => parts += change
      Cut | Obstacle => blocks += change
    }
  }
  spans
}

///|
/// Returns the places that are in a span of both lists.
fn common_spans(
  a : Array[(Double, Double)],
  b : Array[(Double, Double)],
) -> Array[(Double, Double)] {
  let common = []
  let mut index = 0
  let mut other = 0
  while index < a.length() && other < b.length() {
    let left = a[index].0.max(b[other].0)
    let right = a[index].1.min(b[other].1)
    if right > left {
      common.push((left, right))
    }
    if a[index].1 < b[other].1 {
      index += 1
    } else {
      other += 1
    }
  }
  common
}
