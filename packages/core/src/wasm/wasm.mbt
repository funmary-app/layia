// Only integers cross the boundary, so that a program in any language can call these functions.

///|
let source : Ref[FixedArray[Byte]] = { val: [], }

///|
/// The path of each file, directly followed by its text, and the length of the path.
let files : Ref[Array[(FixedArray[Byte], Int32)]] = { val: [], }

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
/// Makes room for the UTF-8 text of the file of a building and returns the address to write it to. Forgets all other files.
#export_name("source")
pub fn allocate_source(length : Int32) -> Int32 {
  source.val = FixedArray::make(length, b'\x00')
  files.val = []
  address_of_source(source.val)
}

///|
/// Makes room for the path and the text of the file of a floor or of a CSS file, both in UTF-8. Returns the address to write them to, one directly after the other.
#export_name("add_file")
pub fn allocate_file(path_length : Int32, text_length : Int32) -> Int32 {
  let bytes = FixedArray::make(path_length + text_length, b'\x00')
  files.val.push((bytes, path_length))
  address_of_source(bytes)
}

///|
/// Parses the text at `source` and returns the length of the outcome in bytes.
#export_name("parse")
pub fn parse() -> Int32 {
  keep_outcome(source => @plain.parse(source, decode_files()))
}

///|
/// Checks the text at `source` and returns the length of the outcome in bytes.
#export_name("check")
pub fn check() -> Int32 {
  keep_outcome(source => @plain.check(source, decode_files()))
}

///|
/// Draws a map of each floor of the text at `source` and returns the length of the outcome in bytes.
#export_name("draw")
pub fn draw() -> Int32 {
  keep_outcome(source => @plain.draw(source, decode_files()))
}

///|
/// Lists the paths of the files that belong to the text at `source`, and returns the length of the outcome in bytes.
#export_name("list_files")
pub fn list_files() -> Int32 {
  keep_outcome(source => @plain.list_files(source))
}

///|
/// Writes the text at `source` in the canonical style and returns the length of the outcome in bytes.
#export_name("format")
pub fn format() -> Int32 {
  keep_outcome(source => @plain.format(source))
}

///|
priv suberror Malformed {
  Malformed(file~ : String?, line~ : Int32)
}

///|
fn decode(bytes : BytesView, file : String?) -> String raise Malformed {
  @utf8.decode(bytes) catch {
    _ => raise Malformed(file~, line=first_malformed_line(bytes))
  }
}

///|
fn decode_files() -> Map[String, String] raise Malformed {
  let decoded = Map([])
  for file in files.val {
    let bytes = Bytes::from_array(file.0)
    let path = decode(bytes.exact_view(end=file.1), None)
    decoded[path] = decode(bytes.exact_view(start=file.1), Some(path))
  }
  decoded
}

///|
fn keep_outcome(read : (StringView) -> @plain.Plain raise Malformed) -> Int32 {
  let plain = read(decode(Bytes::from_array(source.val), None)) catch {
    Malformed(file~, line~) =>
      @plain.error(file, line, "this line is not valid UTF-8")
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
