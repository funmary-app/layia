///|
#external
type JsValue

///|
fn[T] JsValue::from(value : T) -> JsValue = "%identity"

///|
extern "js" fn JsValue::record(
  keys : FixedArray[String],
  values : FixedArray[JsValue],
) -> JsValue =
  #|(keys, values) => Object.fromEntries(keys.map((key, index) => [key, values[index]]))

///|
/// A key from the file could be `__proto__`, so these entries never become the members of an object.
extern "js" fn JsValue::map(
  keys : FixedArray[String],
  values : FixedArray[JsValue],
) -> JsValue =
  #|(keys, values) => new Map(keys.map((key, index) => [key, values[index]]))

///|
fn convert(value : @plain.Plain) -> JsValue {
  match value {
    Text(text) => JsValue::from(text)
    Number(number) => JsValue::from(number)
    Flag(flag) => JsValue::from(flag)
    List(items) => JsValue::from(FixedArray::from_array(items.map(convert)))
    Record(entries) => JsValue::record(keys(entries), values(entries))
    Dictionary(entries) => JsValue::map(keys(entries), values(entries))
  }
}

///|
fn keys(entries : Array[(String, @plain.Plain)]) -> FixedArray[String] {
  FixedArray::from_array(entries.map(entry => entry.0))
}

///|
fn values(entries : Array[(String, @plain.Plain)]) -> FixedArray[JsValue] {
  FixedArray::from_array(entries.map(entry => convert(entry.1)))
}

///|
/// A `Map` of JavaScript cannot cross the boundary, so it comes as two lists of the same length.
fn files(
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> Map[String, String] {
  let files = Map([])
  for index, path in paths {
    files[path] = texts[index]
  }
  files
}

///|
/// Reads the file of a building.
#export_name("parse")
pub fn parse(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.parse(source, files(paths, texts)))
}

///|
/// Finds what is probably a mistake.
#export_name("check")
pub fn check(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.check(source, files(paths, texts)))
}

///|
/// Draws a map of each floor.
#export_name("draw")
pub fn draw(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.draw(source, files(paths, texts)))
}

///|
/// Lists the files of floors and the CSS files that belong to a building.
#export_name("listFiles")
pub fn list_files(source : String) -> JsValue {
  convert(@plain.list_files(source))
}

///|
/// Writes a file again in the canonical style.
#export_name("format")
pub fn format(source : String) -> JsValue {
  convert(@plain.format(source))
}

///|
/// Takes one number after the other from a list.
priv struct Numbers {
  all : FixedArray[Double]
  mut index : Int32
}

///|
fn Numbers::next(self : Numbers) -> Double {
  let number = self.all[self.index]
  self.index += 1
  number
}

///|
fn Numbers::point(self : Numbers) -> @layia.Point {
  let x = self.next()
  let y = self.next()
  { x, y, }
}

///|
/// Reads a list that starts with its length.
fn[T] Numbers::list(self : Numbers, read : () -> T) -> Array[T] {
  let count = self.next().to_int()
  let list = []
  for _ in 0..<count {
    list.push(read())
  }
  list
}

///|
fn Numbers::path(self : Numbers) -> @layia.Path {
  let line = self.next().to_int()
  let start = self.point()
  let sides = self.list(() => {
    let to = self.point()
    let arc : @layia.Arc? = if self.next() == 0 {
      None
    } else {
      let radii = self.point()
      let turn = self.next()
      Some({ radii, turn, clockwise: self.next() == 1, })
    }
    ({ to, arc, } : @layia.Side)
  })
  { line, start, sides, }
}

///|
/// Returns the `d` of an SVG path around some areas. An object of JavaScript cannot cross the boundary, so they come as one list of numbers.
#export_name("pathData")
pub fn path_data(numbers : FixedArray[Double]) -> JsValue {
  let numbers = { all: numbers, index: 0, }
  let areas = numbers.list(() => {
    let parts = numbers.list(() => numbers.path())
    let cuts = numbers.list(() => numbers.path())
    let line = if parts is [part, ..] { part.line } else { 1 }
    ({ parts, cuts, allow: [], line, } : @layia.Outline)
  })
  convert(@plain.path_data(areas))
}
