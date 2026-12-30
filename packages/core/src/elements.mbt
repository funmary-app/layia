///|
/// Takes the parts of a statement from left to right, in their fixed order.
priv struct Elements {
  line : Int32
  order : String
  mut unread : ArrayView[Token]
}

///|
fn Statement::elements(
  self : Statement,
  order : String,
) -> Elements raise LayiaError {
  self.reject_crowded()
  { line: self.line, order, unread: self.tokens, }
}

///|
fn Statement::reject_crowded(self : Statement) -> Unit raise LayiaError {
  if self.crowded is Some(token) {
    reject(self.line, "put a space before \{token.show()}")
  }
}

///|
/// Takes the next part if `read` accepts it.
fn[T] Elements::take(self : Elements, read : (StringView) -> T?) -> T? {
  guard self.unread is [Word(text), .. rest] else { None }
  let value = read(text)
  if value is Some(_) {
    self.unread = rest
  }
  value
}

///|
fn[T] Elements::require(
  self : Elements,
  read : (StringView) -> T?,
  expected : String,
) -> T raise LayiaError {
  match self.take(read) {
    Some(value) => value
    None => reject(self.line, "write \{expected}")
  }
}

///|
fn Elements::take_keyword(self : Elements, keyword : StringView) -> Bool {
  self.take(text => if text == keyword { Some(()) } else { None }) is Some(_)
}

///|
fn Elements::take_name(self : Elements) -> StringView? {
  guard self.unread is [Name(written), .. rest] else { None }
  self.unread = rest
  Some(written)
}

///|
/// Takes `from` and the string after it.
fn Elements::take_path(self : Elements) -> StringView? raise LayiaError {
  guard self.take_keyword("from") else { None }
  guard self.unread is [Quoted(path), .. rest] else {
    reject(self.line, "write the path of a file in quotation marks after from")
  }
  self.unread = rest
  Some(path)
}

///|
fn Elements::take_kinds(self : Elements) -> Array[String] raise LayiaError {
  let kinds = []
  let seen = Map([])
  while self.take(text => prefixed_word(text, '.')) is Some(kind) {
    if !is_new(seen, kind) {
      reject(self.line, ".\{kind} appears twice")
    }
    if kind is ("layia" | [.. "layia-", ..]) {
      reject(
        self.line,
        ".\{kind} cannot be used, because drawings have classes that start with layia",
      )
    }
    kinds.push(kind)
  }
  kinds
}

///|
/// Raises an error that shows the right order if anything is left. Call it before a message about something missing, which may only be in the wrong place.
fn Elements::finish(self : Elements) -> Unit raise LayiaError {
  if self.unread is [token, ..] {
    reject(
      self.line,
      "cannot read \{token.show()} here; the order is \{self.order}",
    )
  }
}
