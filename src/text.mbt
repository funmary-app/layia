///|
/// Turns the written text of a string into what it stands for.
fn resolve_text(written : StringView, line : Int32) -> String raise LayiaError {
  let text = StringBuilder()
  for rest = written {
    match rest {
      [] => break text.to_string()
      ['{', ..] => reject(line, "write { as \\{ in a name or a string")
      ['\\', character, .. rest] | [character, .. rest] => {
        text.write_char(character)
        continue rest
      }
    }
  }
}

///|
fn resolve_name(written : StringView, line : Int32) -> String raise LayiaError {
  for rest = written {
    match rest {
      [] => break
      ['.', '.', ..] =>
        reject(
          line, "a range such as [101..108] can only be used in a row, a column, or a ring; otherwise write .. as \\.\\.",
        )
      ['\\', _, .. rest] | [_, .. rest] => continue rest
    }
  }
  resolve_text(written.trim_by(is_blank), line)
}

///|
fn is_blank(character : Char) -> Bool {
  character is (' ' | '\t')
}
