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
#export_name("parse")
pub fn parse(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.parse(source, files(paths, texts)))
}

///|
#export_name("check")
pub fn check(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.check(source, files(paths, texts)))
}

///|
#export_name("draw")
pub fn draw(
  source : String,
  paths : FixedArray[String],
  texts : FixedArray[String],
) -> JsValue {
  convert(@plain.draw(source, files(paths, texts)))
}

///|
#export_name("listFiles")
pub fn list_files(source : String) -> JsValue {
  convert(@plain.list_files(source))
}

///|
#export_name("format")
pub fn format(source : String) -> JsValue {
  convert(@plain.format(source))
}
