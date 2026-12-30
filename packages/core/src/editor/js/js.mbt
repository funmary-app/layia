///|
/// Replaces every half of a character, which a text of JavaScript can contain and which would stop the program. All positions stay the same.
extern "js" fn well_formed(text : String) -> String =
  #|(text) => text.toWellFormed()

///|
fn range(range : @editor.Range) -> @plain.Plain {
  let { start, end, } = range
  Record([
    ("start", Number(start.to_double())),
    ("end", Number(end.to_double())),
  ])
}

///|
fn suggestions(found : @editor.Suggestions) -> @js_value.JsValue {
  let items = found.items.map(item => {
    let entries : Array[(String, @plain.Plain)] = [
      ("name", Text(item.name)),
      ("type", Text(item.type_.name())),
    ]
    if item.detail is Some(detail) {
      entries.push(("detail", Text(detail)))
    }
    @plain.Record(entries)
  })
  @js_value.convert(
    Record([
      ("length", Number(found.length.to_double())),
      ("items", List(items)),
    ]),
  )
}

///|
/// Finds the parts of a file that can have mistakes.
#export_name("scan")
pub fn scan(text : String) -> @js_value.JsValue {
  let { styles, blocks, words, } = @editor.scan(well_formed(text))
  @js_value.convert(
    Record([
      ("styles", List(styles.map(range))),
      ("blocks", List(blocks.map(range))),
      ("words", Text(words)),
    ]),
  )
}

///|
/// Returns whether a position is in the CSS of a map.
#export_name("isInCss")
pub fn is_in_css(text : String, offset : Int32) -> Bool {
  @editor.is_in_css(well_formed(text), offset)
}

///|
/// Returns the CSS of a map at its original positions.
#export_name("readCss")
pub fn read_css(text : String) -> String {
  @editor.read_css(well_formed(text))
}

///|
/// Suggests what can be at the cursor in a map.
#export_name("completeMap")
pub fn complete_map(text : String, before : String) -> @js_value.JsValue {
  suggestions(@editor.complete_map(well_formed(text), well_formed(before)))
}

///|
/// Suggests what can be at the cursor in the CSS for some maps.
#export_name("completeSelectors")
pub fn complete_selectors(
  maps : FixedArray[String],
  css : String,
  before : String,
) -> @js_value.JsValue {
  suggestions(
    @editor.complete_selectors(
      Array::from_fixed_array(maps.map(well_formed)),
      well_formed(css),
      well_formed(before),
    ),
  )
}

///|
/// Finds the paths of other files in a map.
#export_name("findLinks")
pub fn find_links(text : String) -> @js_value.JsValue {
  let links = @editor.find_links(well_formed(text)).map(link => {
    let { start, end, } = link.range
    @plain.Record([
      ("path", Text(link.path)),
      ("start", Number(start.to_double())),
      ("end", Number(end.to_double())),
    ])
  })
  @js_value.convert(List(links))
}

///|
/// Returns the line of the first floor with a file.
#export_name("lineOfFiles")
pub fn line_of_files(text : String) -> Int32 {
  @editor.line_of_files(well_formed(text))
}
