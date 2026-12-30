///|
/// A numbered series, such as `A-01..A-12`.
priv struct Range {
  prefix : StringView
  first : Int32
  last : Int32
  /// The number of digits that every number has, or 0 if none of them has an extra zero.
  digits : Int32
}

///|
fn read_range(first : StringView, last : StringView) -> Range? {
  guard split_number(first) is Some((prefix, first)) else { None }
  guard split_number(last) is Some((last_prefix, last)) else { None }
  guard prefix == last_prefix else { None }
  let padded = is_padded(first) || is_padded(last)
  guard !padded || first.length() == last.length() else { None }
  Some({
    prefix,
    first: integer(first),
    last: integer(last),
    digits: if padded {
      first.length()
    } else {
      0
    },
  })
}

///|
fn Range::length(self : Range) -> Int32 {
  (self.last - self.first).abs() + 1
}

///|
fn Range::names(self : Range) -> Array[String] {
  let step = if self.first <= self.last { 1 } else { -1 }
  Array::makei(self.length(), index => {
    "\{self.prefix}\{self.written_number(self.first + index * step)}"
  })
}

///|
fn Range::written_number(self : Range, number : Int32) -> String {
  number.to_string().pad_start(self.digits, '0')
}

///|
/// Adds the names of a range such as `[101..108]` to `names`. Any other name is added as it is.
fn Scope::expand_name(
  self : Scope,
  written : StringView,
  names : Array[WrappedText],
  line : Int32,
) -> Unit raise LayiaError {
  guard find_dots(written) is Some(index) else {
    self.count_further(1, names.is_empty(), line)
    names.push(self.resolve_name(written, line))
    return
  }
  let range = read_range_at(index, written, line)
  self.count_further(range.length(), names.is_empty(), line)
  self.count_text(range.length(), range.prefix.length(), line)
  for name in range.names() {
    names.push(self.resolve_name(name, line))
  }
}

///|
/// Reads a name that has the dots of a range at `index`.
fn read_range_at(
  index : Int32,
  written : StringView,
  line : Int32,
) -> Range raise LayiaError {
  let first = written.exact_view(end=index).trim_start_by(is_blank)
  let last = written.exact_view(start=index + 2).trim_end_by(is_blank)
  guard read_range(first, last) is Some(range) else {
    reject(
      line, "write a range as [101..108] or [A-01..A-12], or write .. as \\.\\.",
    )
  }
  range
}

///|
/// Reads the labels of a floor, such as `1`, `B1`, or `3,5..10`.
fn Scope::read_labels(
  self : Scope,
  written : StringView,
  line : Int32,
) -> Array[String] raise LayiaError {
  let labels = []
  for part in written.split(",") {
    if label(part) is Some(label) {
      self.count_further(1, labels.is_empty(), line)
      labels.push(label)
    } else if find_dots(part) is Some(index) &&
      label(part.exact_view(end=index)) is Some(first) &&
      read_range(first, part.exact_view(start=index + 2)) is Some(range) {
      self.count_further(range.length(), labels.is_empty(), line)
      self.count_text(range.length(), range.prefix.length(), line)
      labels.append(range.names())
    } else {
      reject(
        line, "write a label after floor, such as floor 1, floor B1, or floor 3,5..10",
      )
    }
  }
  labels
}

///|
/// Counts what a statement creates in addition to the first floor or room, which is counted with the statement.
fn Scope::count_further(
  self : Scope,
  amount : Int32,
  is_first : Bool,
  line : Int32,
) -> Unit raise LayiaError {
  self.count(if is_first { amount - 1 } else { amount }, line)
}

///|
/// Finds the first two dots that have no `\`.
fn find_dots(written : StringView) -> Int32? {
  for rest = written {
    match rest {
      [] => break None
      ['.', '.', ..] => break Some(written.length() - rest.length())
      ['\\', _, .. rest] | [_, .. rest] => continue rest
    }
  }
}

///|
/// Splits off the digits at the end, such as `A-` and `01`.
fn split_number(text : StringView) -> (StringView, StringView)? {
  let prefix = text.trim_end_by(is_digit)
  let digits = text.exact_view(start=prefix.length())
  guard digits.length() is (1..<=9) else { None }
  Some((prefix, digits))
}

///|
fn is_padded(digits : StringView) -> Bool {
  digits is ['0', _, ..]
}

///|
fn is_digit(character : Char) -> Bool {
  character is ('0'..<='9')
}

///|
fn integer(digits : StringView) -> Int32 {
  digits
  .iter()
  .fold(init=0, (value, c) => value * 10 + (c.to_int() - '0'.to_int()))
}
