///|
/// Reads `name at 1,7 3x4`, which is the rectangle for the name of a room.
fn read_name_place(
  statement : Statement,
  frame : Frame,
) -> Path raise LayiaError {
  let line = statement.line
  let elements = statement.elements("name at X,Y WIDTHxHEIGHT")
  ignore(elements.take_keyword("name"))
  if statement.block is Some(_) {
    reject(line, "name cannot have a block")
  }
  let { x, y, } = elements.take_position()
  guard elements.take(text => numbers(text, 'x')) is Some(size) else {
    elements.finish()
    reject(line, "write the size of the place, such as name at 1,7 3x4")
  }
  reject_empty_size(size, line)
  elements.finish()
  rectangle({ ..frame, origin: frame.locate(x, y), }, size.0, size.1, line)
}
