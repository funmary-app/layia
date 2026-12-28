///|
/// X grows to the right and Y grows downward.
pub(all) struct Point {
  x : Double
  y : Double
}

///|
/// A closed outline. A straight line closes it if the last side does not end at `start`.
pub(all) struct Path {
  start : Point
  sides : Array[Side]
}

///|
pub(all) struct Side {
  to : Point
}

///|
/// The value of a key that starts with `x-`. The keys of one `custom` are all different.
pub(all) enum Custom {
  Text(String)
  Number(Double)
}

///|
/// A room without `parts` is a point, such as an entrance.
pub(all) struct Room {
  /// Empty for a room without a name.
  name : String
  id : String?
  kinds : Array[String]
  alt : String?
  alias_ : Array[String]
  /// Counted from the origin of the floor, like every position in a building.
  at : Point
  parts : Array[Path]
  rooms : Array[Room]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
pub(all) struct Floor {
  label : String
  name : String?
  rooms : Array[Room]
  custom : Array[(String, Custom)]
  line : Int32
}

///|
pub(all) struct Building {
  name : String?
  floors : Array[Floor]
  custom : Array[(String, Custom)]
}
