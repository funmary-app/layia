///|
/// Collects names, each of them once.
priv struct Names {
  all : Array[String]
  seen : Map[String, Unit]
}

///|
fn Names::new() -> Names {
  { all: [], seen: Map([]), }
}

///|
fn Names::add(self : Names, name : String) -> Unit {
  if !self.seen.contains(name) {
    self.seen[name] = ()
    self.all.push(name)
  }
}

///|
/// The kinds and IDs that a file uses, in their order.
pub(all) struct KindsAndIds {
  kinds : Array[String]
  ids : Array[String]
}

///|
/// Finds the kinds and IDs in a file, which can have mistakes.
///
/// ```mbt check
/// test {
///   let { kinds, ids, } = @editor.find_kinds_and_ids(
///     "[A.x] #a at 1.5,0 4x4 .hall .quiet { [B] .hall",
///   )
///   assert_eq(kinds, ["hall", "quiet"])
///   assert_eq(ids, ["a"])
/// }
/// ```
pub fn find_kinds_and_ids(text : String) -> KindsAndIds {
  let kinds = Names::new()
  let ids = Names::new()
  let words = scan(text).words
  for index in 0..<words.length() {
    let names = match words.code_unit_at(index) {
      '.' if follows_space(words, index) => kinds
      // The label of a floor can be before the ID, as in a route.
      '#' if follows_space(words, start_of_run(words, index, is_label)) => ids
      _ => continue
    }
    let start = index + 1
    if start < words.length() && is_lowercase(words.code_unit_at(start)) {
      let end = end_of_run(words, start, is_kebab)
      names.add(words.exact_view(start~, end~).to_owned())
    }
  }
  { kinds: kinds.all, ids: ids.all, }
}

///|
fn follows_space(text : StringView, index : Int32) -> Bool {
  index > 0 && is_space(text.code_unit_at(index - 1))
}

///|
/// Finds the variables that a style sheet gives a value to.
///
/// ```mbt check
/// test {
///   let css = ".a--b { --accent : blue; fill: var(--other) }"
///   assert_eq(@editor.find_variables(css), ["--accent"])
/// }
/// ```
pub fn find_variables(css : String) -> Array[String] {
  let names = Names::new()
  let mut index = 0
  while index < css.length() {
    let end = end_of_run(css, index, is_css_name)
    if end == index {
      index += 1
      continue
    }
    let name = css.exact_view(start=index, end~)
    let next = end_of_run(css, end, is_space)
    if name.length() > 2 &&
      name.has_prefix("--") &&
      next < css.length() &&
      css.code_unit_at(next) == ':' {
      names.add(name.to_owned())
    }
    index = end
  }
  names.all
}

///|
/// The classes that a drawing always has, from the specification.
pub let drawing_classes : Array[(String, String)] = [
  ("layia", "The whole drawing"),
  ("layia-outline", "The shape of the floor"),
  ("layia-room", "Every room that is not a point"),
  ("layia-point", "Every point"),
  ("layia-door", "Every door"),
  ("layia-window", "Every window"),
  ("layia-name", "The name of a room or a point"),
]

///|
/// The colors that a drawing takes from variables, from the specification.
pub let drawing_variables : Array[(String, String)] = [
  ("--layia-background", "Behind the map"),
  ("--layia-floor", "The floor, inside its outline"),
  ("--layia-room", "The rooms"),
  ("--layia-wall", "The lines around the floor and the rooms"),
  ("--layia-door", "The doors"),
  ("--layia-window", "The windows"),
  ("--layia-point", "The points"),
  ("--layia-text", "The names"),
]

///|
let warning_codes : Array[@layia.WarningCode] = [
  RoomsOverlap,
  RoomOutside,
  CutMisses,
  AddApart,
  SidesCross,
  ShapeEmpty,
  WallMissing,
  DoorUnclear,
  RouteBroken,
]

///|
fn describe_warning(code : @layia.WarningCode) -> String {
  match code {
    RoomsOverlap => "Two rooms in the same block share a place"
    RoomOutside => "A room is not completely inside the room that contains it"
    CutMisses => "A cut removes nothing"
    AddApart => "An add does not touch the rest of its room or outline"
    SidesCross => "The sides of a polygon cross each other"
    ShapeEmpty =>
      "The sides of a polygon surround nothing, or cuts remove a whole room or outline"
    WallMissing => "A door or a window is not on a wall"
    DoorUnclear => "It is unclear what a door connects, or in which direction"
    RouteBroken => "There is no way from one stop of a route to the next"
  }
}
