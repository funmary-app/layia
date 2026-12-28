///|
/// Turns the written text of a string into what it stands for.
fn Scope::resolve_text(
  self : Scope,
  written : StringView,
  line : Int32,
) -> String raise LayiaError {
  let text = StringBuilder()
  for rest = written {
    match rest {
      [] => break text.to_string()
      [.. "{floor}", .. rest] => {
        guard self.floor is Some(floor) else {
          reject(line, "{floor} only has a meaning inside a floor")
        }
        self.count_text(1, floor.length(), line)
        text.write_string(floor)
        continue rest
      }
      ['{', ..] =>
        reject(line, "write { as \\{; {floor} is the only placeholder")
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
) -> String raise LayiaError {
  if find_dots(written) is Some(_) {
    reject(
      line, "a range such as [101..108] can only be used in a row, a column, or a ring; otherwise write .. as \\.\\.",
    )
  }
  self.resolve_text(written.trim_by(is_blank), line)
}

///|
fn is_blank(character : Char) -> Bool {
  character is (' ' | '\t')
}
