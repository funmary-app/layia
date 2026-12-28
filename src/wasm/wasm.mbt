// Only integers cross the boundary, so that a program in any language can call these functions.

///|
let source : Ref[FixedArray[Byte]] = { val: [], }

///|
let outcome : Ref[Bytes] = { val: b"", }

///|
#borrow(bytes)
extern "wasm" fn address_of_source(bytes : FixedArray[Byte]) -> Int32 =
  #|(func (param i32) (result i32) (local.get 0))

///|
#borrow(bytes)
extern "wasm" fn address_of_outcome(bytes : Bytes) -> Int32 =
  #|(func (param i32) (result i32) (local.get 0))

///|
/// Makes room for the UTF-8 text of a file and returns the address to write it to.
#export_name("source")
pub fn allocate_source(length : Int32) -> Int32 {
  source.val = FixedArray::make(length, b'\x00')
  address_of_source(source.val)
}

///|
/// Parses the text at `source` and returns the length of the outcome in bytes.
#export_name("parse")
pub fn parse() -> Int32 {
  keep_outcome(@plain.parse)
}

///|
/// Checks the text at `source` and returns the length of the outcome in bytes.
#export_name("check")
pub fn check() -> Int32 {
  keep_outcome(@plain.check)
}

///|
fn keep_outcome(read : (StringView) -> @plain.Plain) -> Int32 {
  let bytes = Bytes::from_array(source.val)
  let plain = read(@utf8.decode(bytes)) catch {
    _ =>
      @plain.error(first_malformed_line(bytes), "this line is not valid UTF-8")
  }
  outcome.val = @utf8.encode(to_json(plain).stringify())
  outcome.val.length()
}

///|
/// Returns the address of the outcome, which is JSON in UTF-8. The next call of another function may overwrite it.
#export_name("outcome")
pub fn outcome_address() -> Int32 {
  address_of_outcome(outcome.val)
}

///|
fn first_malformed_line(bytes : BytesView) -> Int32 {
  let mut line = 1
  let mut start = 0
  for index, byte in bytes {
    guard byte == b'\n' else { continue }
    ignore(@utf8.decode(bytes.exact_view(start~, end=index))) catch {
      _ => break
    }
    line += 1
    start = index + 1
  }
  line
}

///|
fn to_json(value : @plain.Plain) -> Json {
  match value {
    Text(text) => Json::string(text)
    Number(number) => Json::number(number)
    Flag(flag) => Json::boolean(flag)
    List(items) => Json::array(items.map(to_json))
    Record(entries) | Dictionary(entries) =>
      Json::object(
        Map::from_array(entries.map(entry => (entry.0, to_json(entry.1)))),
      )
  }
}
