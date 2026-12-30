///|
priv struct Property {
  scope : Scope
  key : String
  line : Int32
  value : Array[Token]
}

///|
fn Property::number(self : Property) -> Double raise LayiaError {
  guard self.value is [Word(text)] && number(text) is Some(value) else {
    reject(self.line, "\{self.key} takes a number without quotation marks")
  }
  value
}

///|
fn Property::text(self : Property) -> String raise LayiaError {
  guard self.value is [Quoted(written)] else {
    reject(self.line, "\{self.key} takes one string in quotation marks")
  }
  self.scope.resolve_text(written, self.line)
}

///|
fn Property::wrapped_text(self : Property) -> WrappedText raise LayiaError {
  guard self.value is [Quoted(written)] else {
    reject(self.line, "\{self.key} takes one string in quotation marks")
  }
  let wrapped = self.scope.resolve_wrapped_text(written, self.line)
  self.reject_empty(wrapped.text)
  wrapped
}

///|
fn Property::filled_text(self : Property) -> String raise LayiaError {
  let text = self.text()
  self.reject_empty(text)
  text
}

///|
fn Property::reject_empty(
  self : Property,
  text : String,
) -> Unit raise LayiaError {
  if text.trim_by(is_blank).is_empty() {
    reject(self.line, "\{self.key} cannot be empty")
  }
}

///|
fn Property::texts(self : Property) -> Array[String] raise LayiaError {
  let texts = []
  let seen = Map([])
  for unread = self.value[:] {
    guard unread is [Quoted(written), .. rest] &&
      rest is ([] | [Word(","), _, ..]) else {
      reject(
        self.line,
        "\{self.key} takes strings in quotation marks, separated by ,",
      )
    }
    let text = self.scope.resolve_text(written, self.line)
    self.reject_empty(text)
    if !is_new(seen, text) {
      reject(self.line, "\"\{text}\" appears twice in \{self.key}")
    }
    texts.push(text)
    guard rest is [_, .. rest] else { break texts }
    continue rest
  }
}

///|
fn Property::pass(
  self : Property,
  text : String,
  known : Array[Pass],
) -> Pass raise LayiaError {
  match known.search_by(pass => pass.name() == text) {
    Some(index) => known[index]
    None => {
      let names = known.map(pass => "\"\{pass.name()}\"").join(", ")
      reject(self.line, "\{self.key} takes one of \{names} here")
    }
  }
}

///|
/// Returns `Up` before `Down`, although a file can have them in any order.
fn Property::pass_of_room(self : Property) -> Array[Pass] raise LayiaError {
  let written = self.texts().map(text => self.pass(text, [Blocked, Up, Down]))
  if written.length() > 1 && written.contains(Blocked) {
    reject(self.line, "\"none\" has to be the only value of \{self.key}")
  }
  [Blocked, Up, Down].filter(pass => written.contains(pass))
}

///|
/// Accepts unknown codes, because a checker can have its own and a later one can have more.
fn Property::warning_codes(self : Property) -> Array[String] raise LayiaError {
  let codes = self.texts()
  if codes.iter().any(code => word(code) is None) {
    reject(
      self.line,
      "\{self.key} takes the codes of warnings, such as \"rooms-overlap\"",
    )
  }
  codes
}

///|
/// Returns the length in meters.
fn Property::length(self : Property) -> Double raise LayiaError {
  let (digits, meters) = match self.text() {
    [.. digits, .. "mm"] => (digits, 0.001)
    [.. digits, .. "cm"] => (digits, 0.01)
    [.. digits, .. "in"] => (digits, 0.0254)
    [.. digits, .. "ft"] => (digits, 0.3048)
    [.. digits, 'm'] => (digits, 1.0)
    _ => ("", 0.0)
  }
  guard number(digits) is Some(length) && length > 0 else {
    reject(
      self.line,
      "\{self.key} takes a length in mm, cm, m, in, or ft, such as \"1m\"",
    )
  }
  length * meters
}

///|
fn Statement::property(self : Statement, scope : Scope) -> Property? {
  guard self.key_and_value() is Some((key, value)) else { None }
  Some({ scope, key, line: self.line, value, })
}

///|
fn Statement::key_and_value(self : Statement) -> (String, Array[Token])? {
  guard self.tokens is [Word(text), .. rest] else { None }
  guard split(text, ':') is Some((key, value)) else { None }
  guard word(key) is Some(key) else { None }
  let tokens = if value.is_empty() { [] } else { [Word(value)] }
  tokens.append(rest)
  Some((key, tokens))
}

///|
priv struct Contents {
  custom : Array[(String, Custom)]
  others : Array[Statement]
}

///|
/// Separates the properties at the start of a block from the statements after them.
///
/// `read` returns whether it knows the key.
fn Scope::read_contents(
  self : Scope,
  statements : Array[Statement],
  place : String,
  read : (Property) -> Bool raise LayiaError,
) -> Contents raise LayiaError {
  let custom = []
  let others = []
  let seen = Map([])
  for statement in statements {
    self.enter(statement)
    guard statement.property(self) is Some(property) else {
      others.push(statement)
      continue
    }
    let { key, line, value, .. } = property
    if !is_new(seen, key) {
      reject(line, "\{key} appears twice")
    }
    if statement.block is Some(_) {
      reject(line, "\{key} cannot have a block")
    }
    if read(property) {
      // The caller keeps the value.
    } else if key is [.. "x-", _, ..] {
      let value : Custom = if value is [Quoted(_), ..] {
        Text(property.text())
      } else {
        Number(property.number())
      }
      custom.push((key, value))
    } else {
      reject(
        line,
        "\{key} is not a key of a \{place}; keys of your own start with x-",
      )
    }
    if !others.is_empty() {
      reject(line, "write \{key} before everything else in this \{place}")
    }
  }
  { custom, others, }
}
