///|
/// The path of the only floor file in the building that `wrap_floor_file` returns. Errors and warnings in it have this `file`.
pub const WRAPPED_FLOOR = "floor.layia"

///|
/// Returns the text of a building with one floor that takes its contents from the file `WRAPPED_FLOOR`, or `None` if `source` is the file of a building itself.
///
/// This is for tools that get any `.layia` file, such as editors and linters. Nothing in a file names its kind, so it is the one that can be read further.
///
/// ```mbt check
/// test {
///   let floor = "[Lobby] at 0,0 8x4"
///   guard! @layia.wrap_floor_file(floor) is Some(building)
///   let files = Map([(@layia.WRAPPED_FLOOR, floor)])
///   assert_eq(@layia.parse(building, files~).floors[0].rooms[0].name, "Lobby")
///   assert_true(@layia.wrap_floor_file("floor 1 {\n}") is None)
/// }
/// ```
pub fn wrap_floor_file(source : StringView) -> String? {
  // The floor needs a name, because the file can contain translations of it.
  let building = "floor 1 [1] from \"\{WRAPPED_FLOOR}\""
  let as_floor = match
    first_mistake(building, Map([(WRAPPED_FLOOR, source.to_owned())])) {
    // The building around the floor fails, for example because the file is too long.
    Some((None, _)) => Some(0)
    Some((Some(_), line)) => Some(line)
    None => None
  }
  let as_building = first_mistake(source, Map([])).map(mistake => mistake.1)
  let is_floor = match (as_floor, as_building) {
    (None, None) | (Some(_), None) => false
    (None, Some(_)) => true
    // Both stop at the same mistake, so the statement with it has to tell the kind.
    (Some(floor), Some(building)) if floor == building =>
      starts_like_floor(source, floor)
    (Some(floor), Some(building)) => floor > building
  }
  if is_floor {
    Some(building)
  } else {
    None
  }
}

///|
/// Returns the file and the line of the first mistake.
fn first_mistake(
  source : StringView,
  files : Map[String, String],
) -> (String?, Int32)? {
  ignore(parse(source, files~)) catch {
    LayiaError(file~, line~, ..) => return Some((file, line))
  }
  None
}

///|
/// The words that start a statement which only the block of a floor or a room can contain.
let floor_keywords : Array[String] = [
  "outline", "door", "window", "row", "column", "ring", "add", "cut", "skip", "elevation",
]

///|
/// Returns whether a line starts with a statement that only the block of a floor or a room can contain.
///
/// The text can contain half of a character, so this only compares code units.
fn starts_like_floor(source : StringView, line : Int32) -> Bool {
  let unit_at = index => {
    if index < source.length() {
      source.code_unit_at(index)
    } else {
      '\n'
    }
  }
  let mut start = 0
  let mut current = 1
  while current < line && start < source.length() {
    if source.code_unit_at(start) == '\n' {
      current += 1
    }
    start += 1
  }
  while unit_at(start) is (' ' | '\t') {
    start += 1
  }
  unit_at(start) == '[' ||
  floor_keywords.any(keyword => {
    for index in 0..<keyword.length() {
      guard unit_at(start + index) == keyword.code_unit_at(index) else {
        return false
      }
    }
    // With a colon, it is a property.
    !(unit_at(start + keyword.length())
    is ('a'..<='z' | 'A'..<='Z' | '0'..<='9' | '_' | '-' | ':'))
  })
}
