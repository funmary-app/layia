///|
/// The text of a name or a string still has its `\`, so that `\{` and `{` stay different.
priv enum Token {
  Name(StringView)
  Quoted(StringView)
  Word(StringView)
}

///|
fn Token::show(self : Token) -> String {
  match self {
    Name(text) => "[\{text}]"
    Quoted(text) => "\"\{text}\""
    Word(text) => text.to_owned()
  }
}

///|
fn Token::length(self : Token) -> Int32 {
  match self {
    Name(text) | Quoted(text) | Word(text) => text.length()
  }
}

///|
priv struct Statement {
  line : Int32
  /// Never empty.
  tokens : Array[Token]
  /// The first token that has no space or tab before it, other than the first one.
  mut crowded : Token?
  /// `None` without braces, `Some([])` for `{}`.
  mut block : Array[Statement]?
  /// What is between the braces of a `style`, which has no `block`.
  mut css : StringView?
  /// The comments in the block, without those in the blocks inside it.
  comments : Array[Comment]
  /// The line of the `}`, or the line of the statement if it has no braces.
  mut end : Int32
}

///|
priv struct Comment {
  line : Int32
  /// Starts with `//` and has no space at the end.
  text : StringView
}

///|
/// The word that the statement starts with, or an empty text.
fn Statement::keyword(self : Statement) -> StringView {
  match self.tokens {
    [Word(text), ..] => text
    _ => ""
  }
}

///|
const MAX_DEPTH = 64

///|
/// Finds the statements and blocks of a file, without deciding what each statement means.
fn read_statements(
  source : StringView,
) -> (Array[Statement], Array[Comment]) raise LayiaError {
  reject_lone_surrogates(source)
  let rest = match source {
    ['\u{FEFF}', .. rest] => rest
    _ => source
  }
  reject_unusable_characters(rest)
  let reader = { rest, line: 1, comments: [], }
  let statements = reader.read_block(depth=0, opened_at=None)
  (statements, reader.comments)
}

///|
/// Raises an error for characters that cannot be seen and that programs treat in different ways. For some of them an editor starts a new line, and others cannot be part of an SVG file.
fn reject_unusable_characters(source : StringView) -> Unit raise LayiaError {
  let mut line = 1
  for rest = source {
    match rest {
      [] => break
      ['\n', .. rest] | ['\r', '\n', .. rest] => {
        line += 1
        continue rest
      }
      ['\t', .. rest] => continue rest
      [
        '\u{0}'..<='\u{1F}'
        | '\u{7F}'..<='\u{9F}'
        | '\u{2028}'
        | '\u{2029}'
        | '\u{FEFF}'
        | '\u{FFFE}'
        | '\u{FFFF}' as character,
        ..,
      ] => {
        let code = character.to_int().to_string(radix=16).to_upper()
        reject(
          line,
          "this line contains the invisible character U+\{code.pad_start(4, '0')}, which cannot be used",
        )
      }
      [_, .. rest] => continue rest
    }
  }
}

///|
priv struct Reader {
  mut rest : StringView
  mut line : Int32
  /// The comments in the current block so far.
  mut comments : Array[Comment]
}

///|
priv enum Position {
  /// At the start of a statement.
  Start
  Inside(Statement)
  /// After the `}` of a block, where only a separator can follow.
  AfterBlock
}

///|
fn Reader::read_block(
  self : Reader,
  depth~ : Int32,
  opened_at~ : Int32?,
) -> Array[Statement] raise LayiaError {
  let statements = []
  let mut position = Start
  let mut spaced = false
  for ;; {
    let follows_space = spaced
    spaced = false
    match self.rest {
      [] => {
        if opened_at is Some(line) {
          reject(line, "this { is never closed")
        }
        break statements
      }
      ['}', .. rest] => {
        if opened_at is None {
          reject(self.line, "this } does not close anything")
        }
        self.rest = rest
        break statements
      }
      ['\n', .. rest] => {
        self.rest = rest
        self.line += 1
        position = Start
      }
      [' ' | '\t' | '\r', .. rest] => {
        self.rest = rest
        spaced = true
      }
      ['/', '/', ..] => {
        let end = self.rest
          .find_by(c => c == '\n')
          .unwrap_or(self.rest.length())
        let text = self.rest
          .exact_view(end~)
          .trim_end_by(c => c is (' ' | '\t' | '\r'))
        self.comments.push({ line: self.line, text, })
        self.rest = self.rest.exact_view(start=end)
      }
      [';', .. rest] => {
        if position is Start {
          reject(self.line, "there is nothing before this ;")
        }
        self.rest = rest
        position = Start
      }
      _ if position is AfterBlock =>
        reject(self.line, "write ; or start a new line after }")
      ['{', .. rest] => {
        guard position is Inside(statement) else {
          reject(self.line, "write { on the line of its floor or room")
        }
        if depth == MAX_DEPTH {
          reject(self.line, "blocks can be \{MAX_DEPTH} deep at most")
        }
        self.rest = rest
        if statement.keyword() == "style" {
          statement.css = Some(self.read_css())
          statement.end = self.line
          position = AfterBlock
          continue
        }
        let outer = self.comments
        self.comments = statement.comments
        statement.block = Some(
          self.read_block(depth=depth + 1, opened_at=Some(self.line)),
        )
        statement.end = self.line
        self.comments = outer
        position = AfterBlock
      }
      _ => {
        let token = self.read_token()
        if position is Inside(statement) {
          statement.tokens.push(token)
          if !follows_space && statement.crowded is None {
            statement.crowded = Some(token)
          }
        } else {
          let statement = {
            line: self.line,
            tokens: [token],
            crowded: None,
            block: None,
            css: None,
            comments: [],
            end: self.line,
          }
          statements.push(statement)
          position = Inside(statement)
        }
      }
    }
  }
}

///|
fn Reader::read_token(self : Reader) -> Token raise LayiaError {
  match self.rest {
    ['[', .. rest] => {
      self.rest = rest
      Name(self.read_until(']', "name"))
    }
    ['"' | '\'' as quote, .. rest] => {
      self.rest = rest
      Quoted(self.read_until(quote, "string"))
    }
    _ => Word(self.read_word())
  }
}

///|
fn Reader::read_until(
  self : Reader,
  close : Char,
  kind : String,
) -> StringView raise LayiaError {
  let start = self.rest
  for ;; {
    match self.rest {
      [] | ['\r' | '\n', ..] =>
        reject(self.line, "the \{kind} is not closed on this line")
      ['\\', escaped, .. rest] if escaped.is_ascii_punctuation() =>
        self.rest = rest
      ['\\', ..] =>
        reject(self.line, "only a punctuation character can follow \\")
      [character, .. rest] => {
        let end = start.length() - self.rest.length()
        self.rest = rest
        if character == close {
          break start.exact_view(end~)
        }
      }
    }
  }
}

///|
/// Reads CSS up to the `}` of its block. A `}` in a string, in a comment, or after a `\` closes nothing.
fn Reader::read_css(self : Reader) -> StringView raise LayiaError {
  let start = self.rest
  let opened_at = self.line
  let mut depth = 0
  let mut unclosed = None
  for ;; {
    match (unclosed, self.rest) {
      (Some(line), []) => reject(line, "this comment is never closed")
      (None, []) => reject(opened_at, "this { is never closed")
      (Some(_), ['*', '/', .. rest]) => {
        self.rest = rest
        unclosed = None
      }
      (None, ['/', '*', .. rest]) => {
        self.rest = rest
        unclosed = Some(self.line)
      }
      (None, ['"' | '\'' as quote, .. rest]) => {
        self.rest = rest
        self.skip_css_string(quote)
      }
      (None, ['\\', escaped, .. rest]) if !(escaped is ('\r' | '\n')) =>
        self.rest = rest
      (None, ['}', .. rest]) => {
        let end = start.length() - self.rest.length()
        self.rest = rest
        if depth == 0 {
          break start.exact_view(end~)
        }
        depth -= 1
      }
      (_, [character, .. rest]) => {
        self.rest = rest
        if character == '\n' {
          self.line += 1
        } else if character == '{' && unclosed is None {
          depth += 1
        }
      }
    }
  }
}

///|
/// Skips the rest of a string in CSS, where a `\` at the end of a line continues the string on the next one.
fn Reader::skip_css_string(
  self : Reader,
  quote : Char,
) -> Unit raise LayiaError {
  for ;; {
    match self.rest {
      ['\\', '\r', '\n', .. rest] | ['\\', '\n', .. rest] => {
        self.rest = rest
        self.line += 1
      }
      ['\\', escaped, .. rest] if escaped != '\r' => self.rest = rest
      [character, .. rest] if !(character is ('\r' | '\n')) => {
        self.rest = rest
        if character == quote {
          break
        }
      }
      _ => reject(self.line, "the string is not closed on this line")
    }
  }
}

///|
fn Reader::read_word(self : Reader) -> StringView {
  let start = self.rest
  for ;; {
    match self.rest {
      []
      | [' ' | '\t' | '\r' | '\n' | '{' | '}' | ';' | '[' | '"' | '\'', ..]
      | ['/', '/', ..] =>
        break start.exact_view(end=start.length() - self.rest.length())
      [_, .. rest] => self.rest = rest
    }
  }
}
