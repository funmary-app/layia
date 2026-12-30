///|
/// The path of another file, and its place without the quotation marks.
pub(all) struct Link {
  path : String
  range : Range
}

///|
/// Finds the paths of other files.
///
/// ```mbt check
/// test {
///   let links = @editor.find_links("floor 1 from \"1.layia\"")
///   assert_eq(links.map(link => link.path), ["1.layia"])
///   assert_eq(links[0].range.start, 14)
/// }
/// ```
pub fn find_links(text : String) -> Array[Link] {
  let links = []
  let mut index = 0
  while index < text.length() {
    let quote = text.code_unit_at(index)
    index += 1
    guard quote is ('"' | '\'') && takes_path(text, index - 1) else { continue }
    let start = index
    let end = end_of_run(text, start, unit => {
      !(unit is ('"' | '\'' | '{' | '}' | '\\' | '\n'))
    })
    if end > start && end < text.length() && text.code_unit_at(end) == quote {
      let path = text.exact_view(start~, end~).to_owned()
      links.push({ path, range: { start, end, }, })
      index = end + 1
    }
  }
  links
}

///|
/// Returns whether a string at this position is the path of a file.
fn takes_path(text : String, position : Int32) -> Bool {
  let end = start_of_run(text, position, is_space)
  if end > 0 && text.code_unit_at(end - 1) == ':' {
    ends_with_word(text, end - 1, "link")
  } else {
    end < position && ends_with_word(text, end, "from")
  }
}

///|
/// Returns the line of the first floor with a file, or the first line. A problem in another file is shown there.
///
/// ```mbt check
/// test {
///   let source = "building: \"A\"\nfloor 1 from \"1.layia\""
///   assert_eq(@editor.line_of_files(source), 2)
/// }
/// ```
pub fn line_of_files(text : String) -> Int32 {
  let mut number = 0
  for line in text.split("\n") {
    number += 1
    if names_floor_file(line) {
      return number
    }
  }
  1
}

///|
fn names_floor_file(line : StringView) -> Bool {
  let start = end_of_run(line, 0, unit => unit is (' ' | '\t'))
  let keyword = start + "floor".length()
  guard line.exact_view(start~).has_prefix("floor") &&
    is_end_of_word(line, keyword) else {
    false
  }
  for end in (keyword + "from".length())..<=line.length() {
    if ends_with_word(line, end, "from") && is_end_of_word(line, end) {
      return true
    }
  }
  false
}

///|
fn is_end_of_word(text : StringView, end : Int32) -> Bool {
  end == text.length() ||
  text.code_unit_at(end) == '-' ||
  !is_css_name(text.code_unit_at(end))
}
