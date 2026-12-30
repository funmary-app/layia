///|
fn is_space(unit : UInt16) -> Bool {
  unit
  is (' '
  | '\t'..<='\r'
  | '\u{A0}'
  | '\u{1680}'
  | '\u{2000}'..<='\u{200A}'
  | '\u{2028}'
  | '\u{2029}'
  | '\u{202F}'
  | '\u{205F}'
  | '\u{3000}'
  | '\u{FEFF}')
}

///|
fn is_lowercase(unit : UInt16) -> Bool {
  unit is ('a'..<='z')
}

///|
/// A character of a kind or an ID after its first one.
fn is_kebab(unit : UInt16) -> Bool {
  unit is ('a'..<='z' | '0'..<='9' | '-')
}

///|
/// A character of the label of a floor.
fn is_label(unit : UInt16) -> Bool {
  unit is ('A'..<='Z') || is_kebab(unit)
}

///|
/// A character of a name in CSS.
fn is_css_name(unit : UInt16) -> Bool {
  unit == '_' || is_label(unit)
}

///|
/// Returns where the characters before `end` start that all match.
fn start_of_run(
  text : StringView,
  end : Int32,
  matches : (UInt16) -> Bool,
) -> Int32 {
  let mut start = end
  while start > 0 && matches(text.code_unit_at(start - 1)) {
    start -= 1
  }
  start
}

///|
/// Returns where the characters from `start` end that all match.
fn end_of_run(
  text : StringView,
  start : Int32,
  matches : (UInt16) -> Bool,
) -> Int32 {
  let mut end = start
  while end < text.length() && matches(text.code_unit_at(end)) {
    end += 1
  }
  end
}

///|
/// Returns whether the text before `end` ends with this word, which is not only the end of a longer one.
fn ends_with_word(text : StringView, end : Int32, word : String) -> Bool {
  let start = end - word.length()
  guard start >= 0 else { false }
  // A view would stop the program if it started or ended in the middle of an emoji.
  for index in 0..<word.length() {
    guard text.code_unit_at(start + index) == word.code_unit_at(index) else {
      return false
    }
  }
  start == 0 ||
  text.code_unit_at(start - 1) == '-' ||
  !is_css_name(text.code_unit_at(start - 1))
}
