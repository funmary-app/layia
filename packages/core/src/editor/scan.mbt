///|
/// A part of the text in UTF-16 code units, from `start` to before `end`.
pub(all) struct Range {
  start : Int32
  end : Int32
}

///|
/// The parts of a file.
pub(all) struct Scan {
  /// The CSS between the braces of each `style`.
  styles : Array[Range]
  /// Every other block, with its braces.
  blocks : Array[Range]
  /// The text with everything but words replaced by spaces: names, strings, comments, and CSS.
  words : String
}

///|
/// Finds the parts of a file without reading its statements, so that it also works while someone is typing. The parser stops at the first mistake instead.
///
/// ```mbt check
/// test {
///   let { styles, blocks, words, } = @editor.scan("[A] #a {}; style { b")
///   assert_eq(styles.map(range => (range.start, range.end)), [(18, 20)])
///   assert_eq(blocks.map(range => (range.start, range.end)), [(7, 9)])
///   assert_eq(words, "    #a {}; style {  ")
/// }
/// ```
pub fn scan(text : String) -> Scan {
  let styles = []
  let blocks = []
  let open = []
  let words = StringBuilder()
  // Whether the next word starts a statement, and whether the current statement starts with `style`.
  let mut is_start = true
  let mut is_style = false
  let mut index = 0
  while index < text.length() {
    let start = index
    match text.code_unit_at(index) {
      '\n' | ';' => {
        index += 1
        is_start = true
        is_style = false
        write_words(words, text, start, index)
        continue
      }
      '{' if is_style => {
        index += 1
        write_words(words, text, start, index)
        let end = end_of_css(text, index)
        styles.push({ start: index, end, })
        write_blank(words, text, index, end)
        index = end
        is_style = false
        continue
      }
      '{' => {
        index += 1
        open.push(start)
        is_start = true
        write_words(words, text, start, index)
        continue
      }
      '}' => {
        index += 1
        if open.pop() is Some(opened) {
          blocks.push({ start: opened, end: index, })
        }
        is_style = false
        write_words(words, text, start, index)
      }
      '/' if index + 1 < text.length() && text.code_unit_at(index + 1) == '/' => {
        while index < text.length() && text.code_unit_at(index) != '\n' {
          index += 1
        }
        write_blank(words, text, start, index)
      }
      '[' => {
        index = end_of_quoted(text, index + 1, ']')
        write_blank(words, text, start, index)
      }
      '"' | '\'' as quote => {
        index = end_of_quoted(text, index + 1, quote)
        write_blank(words, text, start, index)
      }
      '/' => {
        index += 1
        write_words(words, text, start, index)
      }
      unit if unit == ']' || is_space(unit) => {
        index += 1
        write_blank(words, text, start, index)
        continue
      }
      _ => {
        index = end_of_word(text, index)
        write_words(words, text, start, index)
        is_style = is_style ||
          (is_start && text.exact_view(start~, end=index) == "style")
      }
    }
    is_start = false
  }
  { styles, blocks, words: words.to_string(), }
}

///|
fn write_words(
  words : StringBuilder,
  text : String,
  start : Int32,
  end : Int32,
) -> Unit {
  words.write_view(text.exact_view(start~, end~))
}

///|
/// Writes a space for each code unit, so that everything after it keeps its position.
fn write_blank(
  words : StringBuilder,
  text : String,
  start : Int32,
  end : Int32,
) -> Unit {
  for index in start..<end {
    words.write_char(if text.code_unit_at(index) == '\n' { '\n' } else { ' ' })
  }
}

///|
fn end_of_word(text : String, start : Int32) -> Int32 {
  let mut index = start
  while index < text.length() {
    let unit = text.code_unit_at(index)
    if unit is ('[' | ']' | '{' | '}' | ';' | '"' | '\'' | '/') ||
      is_space(unit) {
      break
    }
    index += 1
  }
  index
}

///|
/// Returns the position after a name or a string, which ends with its line if nothing closes it.
fn end_of_quoted(text : String, start : Int32, close : UInt16) -> Int32 {
  let mut index = start
  while index < text.length() {
    match text.code_unit_at(index) {
      '\n' => break
      '\\' => {
        if index + 1 == text.length() ||
          text.code_unit_at(index + 1) is ('\r' | '\n') {
          break
        }
        index += 2
      }
      unit => {
        index += 1
        if unit == close {
          break
        }
      }
    }
  }
  index
}

///|
/// Returns the position of the brace that closes CSS, or the end of the text.
fn end_of_css(text : String, start : Int32) -> Int32 {
  let mut depth = 0
  let mut index = start
  while index < text.length() {
    match text.code_unit_at(index) {
      '\\' => index += 2
      '"' | '\'' as quote => index = end_of_css_string(text, index + 1, quote)
      '/' if index + 1 < text.length() && text.code_unit_at(index + 1) == '*' => {
        let rest = text.exact_view(start=index + 2)
        guard rest.find("*/") is Some(length) else { return text.length() }
        index += length + 4
      }
      '{' => {
        depth += 1
        index += 1
      }
      '}' => {
        if depth == 0 {
          return index
        }
        depth -= 1
        index += 1
      }
      _ => index += 1
    }
  }
  text.length()
}

///|
/// Returns the position after a string in CSS. Other than in a map, a `\` can continue it on the next line.
fn end_of_css_string(text : String, start : Int32, quote : UInt16) -> Int32 {
  let mut index = start
  while index < text.length() {
    match text.code_unit_at(index) {
      '\n' => break
      '\\' => index += 2
      unit => {
        index += 1
        if unit == quote {
          break
        }
      }
    }
  }
  index.min(text.length())
}

///|
/// Returns whether a position is between the braces of a `style`, or directly at one of them.
pub fn is_in_css(text : String, offset : Int32) -> Bool {
  scan(text).styles.any(css => css.start <= offset && offset <= css.end)
}

///|
/// Returns the CSS of a map at its original positions, with spaces for everything else.
pub fn read_css(text : String) -> String {
  let css = StringBuilder()
  let mut written = 0
  for style in scan(text).styles {
    write_blank(css, text, written, style.start)
    write_words(css, text, style.start, style.end)
    written = style.end
  }
  css.to_string()
}
