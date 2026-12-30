///|
/// Writes the text of a `.layia` file again in the canonical style of the specification. The contents and the comments stay the same.
///
/// The text can be the file of a building or the file of a floor. It only has to consist of statements and blocks, so most mistakes that `parse` finds do not prevent formatting.
///
/// ```mbt check
/// test {
///   let source = "floor 1{ [Lobby]  at 0,0 8x4; }"
///   assert_eq(@layia.format(source), "floor 1 { [Lobby] at 0,0 8x4 }\n")
/// }
/// ```
pub fn format(source : StringView) -> String raise LayiaError {
  let (statements, comments) = read_statements(source)
  if statements.is_empty() && comments.is_empty() {
    return ""
  }
  let text = StringBuilder()
  text.write_contents(statements, comments, depth=0, opened_at=0)
  text.write_char('\n')
  text.to_string()
}

///|
/// Writes what a file or a block contains, without a line break after it.
fn StringBuilder::write_contents(
  self : StringBuilder,
  statements : Array[Statement],
  comments : Array[Comment],
  depth~ : Int32,
  opened_at~ : Int32,
) -> Unit raise LayiaError {
  let mut unread = comments[:]
  // The line where the statement or comment before this one ended.
  let mut previous = None
  let start_line = line => {
    if previous is Some(end) {
      self.write_string(if line - end > 1 { "\n\n" } else { "\n" })
    } else if depth > 0 {
      self.write_char('\n')
    }
    self.write_indent(depth)
  }
  let line_of = index => statements.get(index).map(statement => statement.line)
  if unread is [comment, .. rest] &&
    comment.line == opened_at &&
    line_of(0) != Some(opened_at) {
    self.write_string("  \{comment.text}")
    unread = rest
  }
  for index, statement in statements {
    while unread is [comment, .. rest] && comment.line < statement.line {
      start_line(comment.line)
      self.write_string("\{comment.text}")
      previous = Some(comment.line)
      unread = rest
    }
    start_line(statement.line)
    self.write_statement(statement, depth~)
    previous = Some(statement.end)
    if unread is [comment, .. rest] &&
      comment.line == statement.end &&
      line_of(index + 1) != Some(comment.line) {
      self.write_string("  \{comment.text}")
      unread = rest
    }
  }
  for comment in unread {
    start_line(comment.line)
    self.write_string("\{comment.text}")
    previous = Some(comment.line)
  }
}

///|
fn StringBuilder::write_indent(self : StringBuilder, depth : Int32) -> Unit {
  for _ in 0..<depth {
    self.write_string("  ")
  }
}

///|
fn Statement::has_contents(self : Statement) -> Bool {
  !self.comments.is_empty() || self.block is Some([_, ..])
}

///|
fn StringBuilder::write_statement(
  self : StringBuilder,
  statement : Statement,
  depth~ : Int32,
) -> Unit raise LayiaError {
  statement.reject_misplaced_block()
  self.write_string(statement.header())
  if statement.css is Some(css) {
    // Only a program that understands CSS could write it in another way.
    self.write_string(" {")
    self.write_view(css.replace_all(old="\r\n", new="\n"))
    self.write_char('}')
    return
  }
  if !statement.has_contents() {
    return
  }
  let statements = statement.block.unwrap_or([])
  if statement.comments.is_empty() &&
    statements is [only] &&
    !only.has_contents() {
    self.write_string(" { ")
    self.write_statement(only, depth~)
    self.write_string(" }")
    return
  }
  self.write_string(" {")
  self.write_contents(
    statements,
    statement.comments,
    depth=depth + 1,
    opened_at=statement.line,
  )
  self.write_char('\n')
  self.write_indent(depth)
  self.write_char('}')
}

///|
/// Removing an empty block from these statements would turn a file with a mistake into a valid one.
fn Statement::reject_misplaced_block(self : Statement) -> Unit raise LayiaError {
  guard self.block is Some(_) else { return }
  if self.key_and_value() is Some((key, _)) {
    reject(self.line, "\{key} cannot have a block")
  }
  match self.keyword() {
    "add" | "cut" | "elevation" | "name" | "skip" as keyword =>
      reject(self.line, "\{keyword} cannot have a block")
    "floor" if self.tokens.last() is Some(Quoted(_)) =>
      reject(self.line, "a floor with a file cannot have a block")
    _ => ()
  }
}

///|
/// Returns the statement without its block.
fn Statement::header(self : Statement) -> String raise LayiaError {
  guard self.key_and_value() is Some((key, value)) else {
    self.reject_crowded()
    return self.tokens.map(token => token.canonical(self.line)).join(" ")
  }
  let value = match value.map(token => token.canonical(self.line)) {
    ["\"down\"", ",", "\"up\""] if key == "pass" => ["\"up\"", ",", "\"down\""]
    value => value
  }
  let text = StringBuilder()
  text.write_string("\{key}:")
  for part in value {
    if part is [',', ..] {
      text.write_string(part)
    } else {
      text.write_string(" \{part}")
    }
  }
  text.to_string()
}

///|
fn Token::canonical(self : Token, line : Int32) -> String raise LayiaError {
  match self {
    Word(text) => text.to_owned()
    Name(written) => "[\{canonical_name(written.trim_by(is_blank), line)}]"
    Quoted(written) => {
      let characters = unescape(written, line).map(character => character.value)
      let quote = if characters.contains('"') && !characters.contains('\'') {
        '\''
      } else {
        '"'
      }
      let text = StringBuilder()
      text.write_char(quote)
      for character in unescape(written, line) {
        text.write_written(
          character,
          escaped=character.value == quote || character.must_stay_escaped(),
        )
      }
      text.write_char(quote)
      text.to_string()
    }
  }
}

///|
fn canonical_name(
  written : StringView,
  line : Int32,
) -> String raise LayiaError {
  if find_dots(written) is Some(index) {
    let range = read_range_at(index, written, line)
    // Both ends need the same prefix, so it is written as it has to be after the dots.
    let prefix = canonical_text(range.prefix, line, follows_dot=true)
    let first = range.written_number(range.first)
    let last = range.written_number(range.last)
    return "\{prefix}\{first}..\{prefix}\{last}"
  }
  canonical_text(written, line, follows_dot=false)
}

///|
fn canonical_text(
  written : StringView,
  line : Int32,
  follows_dot~ : Bool,
) -> String raise LayiaError {
  let characters = unescape(written, line)
  let is_dot = index => {
    (index < 0 && follows_dot) ||
    characters.get(index) is Some({ value: '.', .. })
  }
  let text = StringBuilder()
  for index, character in characters {
    // Two dots without `\` would be a range.
    let is_beside_dot = is_dot(index) &&
      (is_dot(index - 1) || is_dot(index + 1))
    text.write_written(
      character,
      escaped=character.value == ']' ||
        character.must_stay_escaped() ||
        (character.is_escaped && is_beside_dot),
    )
  }
  text.to_string()
}

///|
priv struct Written {
  value : Char
  is_escaped : Bool
}

///|
fn unescape(
  written : StringView,
  line : Int32,
) -> Array[Written] raise LayiaError {
  let characters = []
  for rest = written {
    match rest {
      [] => break characters
      ['\\', value, .. rest] => {
        characters.push({ value, is_escaped: true, })
        continue rest
      }
      ['{', .. rest] if !(rest is ([.. "floor}", ..] | [.. "wrap}", ..])) =>
        reject(line, UNKNOWN_PLACEHOLDER)
      [value, .. rest] => {
        characters.push({ value, is_escaped: false, })
        continue rest
      }
    }
  }
}

///|
/// A `{` without `\` starts `{floor}` or `{wrap}`.
fn Written::must_stay_escaped(self : Written) -> Bool {
  self.is_escaped && self.value is ('\\' | '{')
}

///|
fn StringBuilder::write_written(
  self : StringBuilder,
  character : Written,
  escaped~ : Bool,
) -> Unit {
  if escaped {
    self.write_char('\\')
  }
  self.write_char(character.value)
}
