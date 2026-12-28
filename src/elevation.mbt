///|
/// Reads `elevation 0.6`, or `elevation 0 at 1,0 to 0.6 at 1,10` with any number of further places.
fn read_elevations(
  statement : Statement,
  frame : Frame,
) -> Array[Elevation] raise LayiaError {
  let line = statement.line
  let elements = statement.elements("elevation NUMBER at X,Y to NUMBER at X,Y")
  ignore(elements.take_keyword("elevation"))
  if statement.block is Some(_) {
    reject(line, "elevation cannot have a block")
  }
  let first = elements.take_elevation()
  if elements.unread.is_empty() {
    return [{ at: frame.origin, elevation: first, }]
  }
  let mut previous = elements.take_position()
  let elevations = [
    { at: frame.locate(previous.x, previous.y), elevation: first, },
  ]
  while elements.take_keyword("to") {
    let elevation = elements.take_elevation()
    let position = elements.take_position()
    if position.is_same(previous) {
      reject(
        line,
        "an elevation cannot change at \{position.x},\{position.y} without a distance",
      )
    }
    elevations.push({ at: frame.locate(position.x, position.y), elevation, })
    previous = position
  }
  elements.finish()
  if elevations.length() == 1 {
    reject(
      line, "add to and another place, such as to 0.6 at 1,10, or leave out the position if the whole room has the same elevation",
    )
  }
  elevations
}

///|
fn Elements::take_elevation(self : Elements) -> Double raise LayiaError {
  self.require(number, "the elevation as a number, such as elevation 0.6")
}
