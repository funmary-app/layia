///|
const UNKNOWN_PLACEHOLDER = "write { as \\{; only {floor} and {wrap} have a meaning"

///|
/// Turns the written text of a string into what it stands for.
fn Scope::resolve_text(
  self : Scope,
  written : StringView,
  line : Int32,
) -> String raise LayiaError {
  guard self.resolve_pieces(written, line) is [text] else {
    reject(
      line, "{wrap} only has a meaning in the name of a floor, a room, or a route",
    )
  }
  text
}

///|
/// A name with the places where a line of it can end.
priv struct WrappedText {
  text : String
  /// What is between the places, or empty if the file names none.
  pieces : Array[String]
}

///|
fn Scope::resolve_wrapped_text(
  self : Scope,
  written : StringView,
  line : Int32,
) -> WrappedText raise LayiaError {
  let pieces = self.resolve_pieces(written, line)
  if pieces is [text] {
    return { text, pieces: [], }
  }
  if pieces.iter().any(piece => piece.trim_by(is_blank).is_empty()) {
    reject(line, "write a part of the name before and after every {wrap}")
  }
  { text: pieces.join(""), pieces, }
}

///|
/// Splits the text at every `{wrap}`, and replaces everything else that stands for something.
fn Scope::resolve_pieces(
  self : Scope,
  written : StringView,
  line : Int32,
) -> Array[String] raise LayiaError {
  let pieces = []
  let mut text = StringBuilder()
  for rest = written {
    match rest {
      [] => {
        pieces.push(text.to_string())
        break pieces
      }
      [.. "{wrap}", .. rest] => {
        pieces.push(text.to_string())
        text = StringBuilder()
        continue rest
      }
      [.. "{floor}", .. rest] => {
        guard self.floor is Some(floor) else {
          reject(line, "{floor} only has a meaning inside a floor")
        }
        self.count_text(1, floor.length(), line)
        text.write_string(floor)
        continue rest
      }
      ['{', ..] => reject(line, UNKNOWN_PLACEHOLDER)
      ['\\', character, .. rest] | [character, .. rest] => {
        text.write_char(character)
        continue rest
      }
    }
  }
}

///|
fn Scope::resolve_name(
  self : Scope,
  written : StringView,
  line : Int32,
) -> WrappedText raise LayiaError {
  if find_dots(written) is Some(_) {
    reject(
      line, "a range such as [101..108] can only be used in a row, a column, or a ring; otherwise write .. as \\.\\.",
    )
  }
  self.resolve_wrapped_text(written.trim_by(is_blank), line)
}

///|
/// A JavaScript string can contain half of a character. Text from a file cannot, and reading it as characters would stop the program.
fn reject_lone_surrogates(source : StringView) -> Unit raise LayiaError {
  let mut line = 1
  let mut index = 0
  while index < source.length() {
    match source.code_unit_at(index) {
      '\n' => line += 1
      0xD800..<=0xDBFF if index + 1 < source.length() &&
        source.code_unit_at(index + 1) is (0xDC00..<=0xDFFF) => index += 1
      0xD800..<=0xDFFF => reject(line, "this line contains half of a character")
      _ => ()
    }
    index += 1
  }
}

///|
fn is_blank(character : Char) -> Bool {
  character is (' ' | '\t')
}
