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
/// A door or a window.
pub(all) struct Opening {
  /// Counted from the origin of the floor. One end, if there is a `to`.
  at : Point
  to : Point?
  kinds : Array[String]
  alt : String?
  /// The codes of the warnings that are intended.
  allow : Array[String]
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
/// A room covers everything inside at least one of `parts` and not inside any of `cuts`. Without `parts`, it is a point, such as an entrance.
pub(all) struct Room {
  /// Empty for a room without a name.
  name : String
  id : String?
  kinds : Array[String]
  alt : String?
  alias_ : Array[String]
  /// The codes of the warnings that are intended. They do not apply to `rooms`.
  allow : Array[String]
  /// Counted from the origin of the floor, like every position in a building.
  at : Point
  parts : Array[Path]
  cuts : Array[Path]
  rooms : Array[Room]
  doors : Array[Opening]
  windows : Array[Opening]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
pub(all) struct Floor {
  label : String
  /// Orders the floors. A higher floor has a larger number.
  level : Double
  name : String?
  /// The shape of the floor itself. Outlines that overlap form one shape.
  outlines : Array[Outline]
  rooms : Array[Room]
  doors : Array[Opening]
  windows : Array[Opening]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
pub(all) struct Building {
  name : String?
  /// The length of 1 in meters. Without it, the file only gives proportions.
  unit : Double?
  floors : Array[Floor]
  custom : Array[(String, Custom)]
}
