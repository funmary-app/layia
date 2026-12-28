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
#export_name("parse")
pub fn parse(source : String) -> JsValue {
  convert(@plain.parse(source))
}

///|
#export_name("check")
pub fn check(source : String) -> JsValue {
  convert(@plain.check(source))
}
