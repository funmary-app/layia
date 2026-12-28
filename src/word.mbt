///|
/// Reads what the specification calls a word, such as `guest-room`.
fn word(text : StringView) -> String? {
  guard text is ['a'..<='z', ..] else { None }
  guard text.iter().all(c => c is ('a'..<='z' | '0'..<='9' | '-')) else { None }
  Some(text.to_owned())
}

///|
fn prefixed_word(text : StringView, prefix : Char) -> String? {
  guard text is [first, .. rest] && first == prefix else { None }
  word(rest)
}

///|
fn label(text : StringView) -> String? {
  guard !text.is_empty() else { None }
  guard text.iter().all(c => c is ('A'..<='Z' | 'a'..<='z' | '0'..<='9' | '-')) else {
    None
  }
  Some(text.to_owned())
}

///|
/// The core library can read numbers too, but it accepts other forms and makes the JavaScript build five times as large.
fn number(text : StringView) -> Double? {
  let (sign, digits) = match text {
    ['-', .. rest] => (-1.0, rest)
    _ => (1.0, text)
  }
  let (whole, fraction) = split(digits, '.').unwrap_or((digits, "0"))
  guard whole == "0" || whole is ['1'..<='9', ..] else { None }
  guard whole.length() <= 9 && fraction.length() is (1..<=6) else { None }
  let mut value = 0.0
  let mut scale = 1.0
  for digits in [whole, fraction] {
    for c in digits {
      guard c is ('0'..<='9') else { return None }
      value = value * 10.0 + (c.to_int() - '0'.to_int()).to_double()
    }
  }
  for _ in 0..<fraction.length() {
    scale *= 10.0
  }
  // 15 digits and a power of ten are both exact, so only the division rounds.
  // Adding 0 turns -0 into 0.
  Some(sign * (value / scale) + 0.0)
}

///|
fn numbers(text : StringView, separator : UInt16) -> (Double, Double)? {
  guard split(text, separator) is Some((first, second)) else { None }
  guard (number(first), number(second)) is (Some(first), Some(second)) else {
    None
  }
  Some((first, second))
}

///|
fn split(text : StringView, separator : UInt16) -> (StringView, StringView)? {
  guard text.find_code_unit(separator) is Some(index) else { None }
  Some((text.exact_view(end=index), text.exact_view(start=index + 1)))
}
