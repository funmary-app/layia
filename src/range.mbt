///|
/// Turns a range such as `[101..108]` into its names. Any other name stays as it is.
fn Scope::expand_name(
  self : Scope,
  written : StringView,
  line : Int32,
) -> Array[String] raise LayiaError {
  guard find_dots(written) is Some(index) else {
    self.count(1, line)
    return [resolve_name(written, line)]
  }
  guard split_number(written.exact_view(end=index).trim_start_by(is_blank))
    is Some((prefix, first)) &&
    split_number(written.exact_view(start=index + 2).trim_end_by(is_blank))
    is Some((last_prefix, last)) &&
    prefix == last_prefix &&
    (first.length() == last.length() || !(is_padded(first) || is_padded(last))) else {
    reject(
      line, "write a range as [101..108] or [A-01..A-12], or write .. as \\.\\.",
    )
  }
  let (from, to) = (integer(first), integer(last))
  self.count((to - from).abs() + 1, line)
  let step = if from <= to { 1 } else { -1 }
  Array::makei((to - from).abs() + 1, index => {
    let number = (from + index * step).to_string()
    let digits = if is_padded(first) || is_padded(last) {
      number.pad_start(first.length(), '0')
    } else {
      number
    }
    resolve_name("\{prefix}\{digits}", line)
  })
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
  let prefix = text.trim_end_by(c => c is ('0'..<='9'))
  let digits = text.exact_view(start=prefix.length())
  guard digits.length() is (1..<=9) else { None }
  Some((prefix, digits))
}

///|
fn is_padded(digits : StringView) -> Bool {
  digits is ['0', _, ..]
}

///|
fn integer(digits : StringView) -> Int32 {
  digits
  .iter()
  .fold(init=0, (value, c) => value * 10 + (c.to_int() - '0'.to_int()))
}
