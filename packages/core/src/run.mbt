///|
/// The parts of a statement in a run, such as `[A] [B] 3x4 .office`.
priv struct RunRooms[T] {
  names : Array[WrappedText]
  id : String?
  extent : T
  kinds : Array[String]
}

///|
fn[T] Scope::read_run_rooms(
  self : Scope,
  statement : Statement,
  order : String,
  take_extent : (Elements) -> T? raise LayiaError,
  each : T?,
  default_kinds : Array[String],
) -> RunRooms[T] raise LayiaError {
  let line = statement.line
  let elements = statement.elements(order)
  let names = []
  while elements.take_name() is Some(written) {
    self.expand_name(written, names, line)
  }
  if names.is_empty() {
    reject(line, "only rooms and skip can be written here")
  }
  let id = elements.take(text => prefixed_word(text, '#'))
  if id is Some(id) && names.length() > 1 {
    reject(line, "#\{id} can only belong to one room")
  }
  let written = take_extent(elements)
  let kinds = elements.take_kinds()
  elements.finish()
  guard (if written is None { each } else { written }) is Some(extent) else {
    reject(line, "a room in a run needs a size or an angle, here or after each")
  }
  {
    names,
    id,
    extent,
    kinds: if kinds.is_empty() {
      default_kinds
    } else {
      kinds
    },
  }
}

///|
/// Reads `skip to POSITION`, and returns `None` for any other statement.
fn Statement::skip_target(
  self : Statement,
  read : (StringView) -> Double?,
  example : String,
) -> Double? raise LayiaError {
  guard self.keyword() == "skip" else { None }
  let elements = self.elements("skip to POSITION")
  ignore(elements.take_keyword("skip"))
  if !elements.take_keyword("to") {
    reject(self.line, "write to after skip, such as \{example}")
  }
  let target = elements.require(read, "a position, such as \{example}")
  elements.finish()
  if self.block is Some(_) {
    reject(self.line, "skip cannot have a block")
  }
  Some(target)
}

///|
fn reject_skip_back(
  target : Double,
  position : Double,
  line : Int32,
) -> Unit raise LayiaError {
  if target < position - TOLERANCE {
    reject(
      line,
      "skip to \{target} goes back; the rooms already reach \{round(position, 1 / TOLERANCE)}",
    )
  }
}

///|
/// Places the rooms of a `row` or a `column` one after another.
fn Scope::read_row(
  self : Scope,
  statement : Statement,
  outer : Frame,
  rooms : Array[Room],
) -> Unit raise LayiaError {
  let keyword = statement.keyword()
  let elements = statement.elements("\{keyword} at X,Y each SIZE .KIND")
  ignore(elements.take_keyword(keyword))
  let start = elements.take_position()
  let each = if elements.take_keyword("each") {
    guard elements.take_size() is Some(size) else {
      reject(statement.line, "write a size after each, such as each 3x4")
    }
    Some(size)
  } else {
    None
  }
  let kinds = elements.take_kinds()
  elements.finish()

  let is_row = keyword == "row"
  let mut position = if is_row { start.x } else { start.y }
  for inner in statement.block.unwrap_or([]) {
    self.enter(inner)
    if inner.skip_target(number, "skip to 12") is Some(target) {
      reject_skip_back(target, position, inner.line)
      position = target
      continue
    }
    let { names, id, extent: size, kinds, } = self.read_run_rooms(
      inner,
      "[NAME] #ID SIZE .KIND",
      elements => elements.take_size(),
      each,
      kinds,
    )
    for name in names {
      let origin = if is_row {
        outer.locate(position, start.y)
      } else {
        outer.locate(start.x, position)
      }
      let frame = { ..outer, origin, }
      rooms.push(
        self.read_contents_of_room(inner, frame, {
          name,
          id,
          kinds,
          path: Some(size.path(frame, inner.line)),
        }),
      )
      position += if is_row { size.width } else { size.height }
    }
  }
}

///|
/// Places the rooms of a `ring` clockwise, starting at the top.
fn Scope::read_ring(
  self : Scope,
  statement : Statement,
  outer : Frame,
  rooms : Array[Room],
) -> Unit raise LayiaError {
  let line = statement.line
  let elements = statement.elements(
    "ring at X,Y WIDTHxHEIGHT inner WIDTHxHEIGHT each ANGLE .KIND",
  )
  ignore(elements.take_keyword("ring"))
  let start = elements.take_position()
  guard elements.take(text => numbers(text, 'x')) is Some(size) else {
    elements.finish()
    reject(line, "write the size of the ring, such as 40x40")
  }
  reject_empty_size(size, line)
  let hole = if elements.take_keyword("inner") {
    let hole = elements.require(
      text => numbers(text, 'x'),
      "a size after inner, such as inner 20x20",
    )
    reject_empty_size(hole, line)
    if hole.0 >= size.0 || hole.1 >= size.1 {
      reject(line, "the inner size must be smaller than the size of the ring")
    }
    Some(hole)
  } else {
    None
  }
  let each = if elements.take_keyword("each") {
    guard elements.take_sweep() is Some(sweep) else {
      reject(line, "write an angle after each, such as each 30deg")
    }
    Some(sweep)
  } else {
    None
  }
  let kinds = elements.take_kinds()
  elements.finish()

  let frame = { ..outer, origin: outer.locate(start.x, start.y), }
  let mut position = 0.0
  for inner in statement.block.unwrap_or([]) {
    self.enter(inner)
    if inner.skip_target(angle, "skip to 90deg") is Some(target) {
      reject_skip_back(target, position, inner.line)
      reject_past_full_turn(target, inner.line)
      position = target
      continue
    }
    let { names, id, extent: sweep, kinds, } = self.read_run_rooms(
      inner,
      "[NAME] #ID ANGLE .KIND",
      elements => elements.take_sweep(),
      each,
      kinds,
    )
    for name in names {
      reject_past_full_turn(position + sweep, inner.line)
      rooms.push(
        self.read_contents_of_room(inner, frame, {
          name,
          id,
          kinds,
          path: Some(sector(frame, size, hole, position, sweep, inner.line)),
        }),
      )
      position += sweep
    }
  }
}

///|
/// Reads how much of a ring a room covers.
fn Elements::take_sweep(self : Elements) -> Double? raise LayiaError {
  let sweep = self.take(angle)
  if sweep is Some(sweep) && sweep <= 0 {
    reject(self.line, "the angle must be greater than 0")
  }
  sweep
}

///|
fn reject_past_full_turn(
  position : Double,
  line : Int32,
) -> Unit raise LayiaError {
  if position > 360.0 + TOLERANCE {
    let position = round(position, 1 / TOLERANCE)
    reject(line, "a ring ends at 360deg, but this reaches \{position}deg")
  }
}
