///|
/// X grows to the right and Y grows downward.
pub(all) struct Point {
  x : Double
  y : Double
}

///|
/// A closed outline. A straight line closes it if the last side does not end at `start`.
pub(all) struct Path {
  line : Int32
  start : Point
  sides : Array[Side]
}

///|
/// A straight line to `to`, or an arc if there is an `arc`.
pub(all) struct Side {
  to : Point
  arc : Arc?
}

///|
/// A part of an ellipse that covers at most half of it, like the `A` command of an SVG path.
pub(all) struct Arc {
  radii : Point
  /// How far the ellipse is turned, in degrees clockwise.
  turn : Double
  clockwise : Bool
}

///|
/// Everything inside at least one of `parts` and not inside any of `cuts`.
pub(all) struct Outline {
  parts : Array[Path]
  cuts : Array[Path]
  /// The codes of the warnings that are intended.
  allow : Array[String]
  line : Int32
}

///|
/// One side of a door or a window.
pub(all) enum Place {
  /// The way to a room: an index into the `rooms` of the floor, then one into the `rooms` of that room, and so on.
  Room(Array[Int32])
  /// The part of the floor that is in no room.
  Floor
  /// Outside all outlines of the floor.
  Outside
}

///|
/// A value of `pass`, which says where people can go.
#derive(Eq)
pub(all) enum Pass {
  /// `none`: nobody goes through.
  Blocked
  /// A door that only leads into the room or the floor whose block it is in.
  In
  /// A door that only leads out of it.
  Out
  /// A room that leads to the same room on a higher floor, such as an escalator. Stairs have both `Up` and `Down`.
  Up
  Down
}

///|
/// Returns the value as it is written in a file.
pub fn Pass::name(self : Pass) -> String {
  match self {
    Blocked => "none"
    In => "in"
    Out => "out"
    Up => "up"
    Down => "down"
  }
}

///|
/// A door or a window.
pub(all) struct Opening {
  /// Counted from the origin of the floor. One end, if there is a `to`.
  at : Point
  to : Point?
  kinds : Array[String]
  alt : String?
  /// `alt` in other languages, each with its language tag.
  alts : Array[(String, String)]
  /// The codes of the warnings that are intended.
  allow : Array[String]
  /// `Blocked`, `In`, or `Out`. Always `None` for a window.
  pass : Pass?
  /// What is on its sides. A door connects these places. Empty if it is not on a wall.
  between : Array[Place]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
/// The value of a key that starts with `x-`. The keys of one `custom` are all different.
pub(all) enum Custom {
  Text(String)
  Number(Double)
}

///|
/// Where a room continues in another building. Nothing here is checked, because the parser does not open other files.
pub(all) struct Link {
  /// Relative to the file that contains the link.
  file : String
  /// The label of a floor. Present if there is an `id`.
  floor : String?
  /// The ID of a room on that floor.
  id : String?
}

///|
/// How high the floor of a room is at one place, compared with the floor of the building that it is on.
pub(all) struct Elevation {
  at : Point
  elevation : Double
}

///|
/// A room covers everything inside at least one of `parts` and not inside any of `cuts`. Without `parts`, it is a point, such as an entrance.
pub(all) struct Room {
  /// Empty for a room without a name.
  name : String
  /// The name in other languages, each with its language tag.
  names : Array[(String, String)]
  /// The pieces of the name if the file says where a line of it can end. Together, they are the name.
  wrap : Array[String]
  /// The same for `names`, only with the names that have such places.
  wraps : Array[(String, Array[String])]
  id : String?
  kinds : Array[String]
  alt : String?
  /// `alt` in other languages, each with its language tag.
  alts : Array[(String, String)]
  alias_ : Array[String]
  /// The codes of the warnings that are intended. They do not apply to `rooms`.
  allow : Array[String]
  /// Empty, `Blocked`, `Up`, `Down`, or `Up` and `Down` in this order.
  pass : Array[Pass]
  link : Link?
  /// Empty if the file does not say it. If there are several, the elevation changes evenly from each place to the next.
  elevations : Array[Elevation]
  /// A rectangle for the name, if the file says where it goes.
  name_place : Path?
  /// Counted from the origin of the floor, like every position in a building.
  at : Point
  /// For a point, the places that it is in or next to. Empty for other rooms.
  between : Array[Place]
  parts : Array[Path]
  cuts : Array[Path]
  rooms : Array[Room]
  doors : Array[Opening]
  windows : Array[Opening]
  /// CSS for this room and everything in it.
  styles : Array[Style]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
/// A floor with everything on it.
pub(all) struct Floor {
  label : String
  /// Orders the floors. A higher floor has a larger number.
  level : Double
  name : String?
  /// The name in other languages, each with its language tag.
  names : Array[(String, String)]
  /// The pieces of the name if the file says where a line of it can end. Together, they are the name.
  wrap : Array[String]
  /// The same for `names`, only with the names that have such places.
  wraps : Array[(String, Array[String])]
  /// The shape of the floor itself. Outlines that overlap form one shape.
  outlines : Array[Outline]
  rooms : Array[Room]
  doors : Array[Opening]
  windows : Array[Opening]
  /// CSS for this floor only.
  styles : Array[Style]
  custom : Array[(String, Custom)]
  /// The path of the file with the contents of the floor, if it has one of its own. The lines of the rooms, doors, and shapes on the floor are lines of this file.
  file : String?
  /// The line of the `floor` statement.
  line : Int32
}

///|
/// A room on a route.
pub(all) struct Stop {
  /// The index of the floor.
  floor : Int32
  /// The way to the room, as in `Place`.
  room : Array[Int32]
}

///|
/// A route that the author recommends, such as a tour. The way between two stops is not part of it.
pub(all) struct Route {
  name : String
  /// The name in other languages, each with its language tag.
  names : Array[(String, String)]
  /// The pieces of the name if the file says where a line of it can end. Together, they are the name.
  wrap : Array[String]
  /// The same for `names`, only with the names that have such places.
  wraps : Array[(String, Array[String])]
  /// At least two.
  stops : Array[Stop]
  kinds : Array[String]
  alt : String?
  /// `alt` in other languages, each with its language tag.
  alts : Array[(String, String)]
  /// The codes of the warnings that are intended.
  allow : Array[String]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
/// CSS for programs that draw the building. The parser does not check it.
pub(all) struct Style {
  source : StyleSource
  line : Int32
}

///|
/// Where the CSS of a `style` is.
pub(all) enum StyleSource {
  /// The text between the braces, in which every line ends with a line feed.
  Css(String)
  /// The path of a CSS file, relative to the file of the building. The parser does not open it, so it may not exist.
  File(String)
}

///|
/// Everything that a file says about a building, with every range and shared plan written out.
pub(all) struct Building {
  /// The language tag of all names and texts without one of their own.
  language : String?
  name : String?
  /// The name in other languages, each with its language tag.
  names : Array[(String, String)]
  /// The length of 1 in meters. Without it, the file only gives proportions.
  unit : Double?
  /// CSS for all floors. Where two of them disagree, the later one counts, as in CSS.
  styles : Array[Style]
  floors : Array[Floor]
  routes : Array[Route]
  custom : Array[(String, Custom)]
}
