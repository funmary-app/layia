///|
fn write_attribute(svg : StringBuilder, name : String, value : String) -> Unit {
  svg.write_string(" \{name}=\"")
  write_escaped(svg, value)
  svg.write_string("\"")
}

///|
fn write_element(svg : StringBuilder, name : String, text : String) -> Unit {
  svg.write_string("<\{name}>")
  write_escaped(svg, text)
  svg.write_string("</\{name}>")
}

///|
fn write_escaped(svg : StringBuilder, text : String) -> Unit {
  for character in text {
    match character {
      '&' => svg.write_string("&amp;")
      '<' => svg.write_string("&lt;")
      '>' => svg.write_string("&gt;")
      '"' => svg.write_string("&quot;")
      // XML cannot contain these characters, not even escaped. A form feed is white space in CSS, and the others have no use.
      '\u{0}'..<='\u{8}'
      | '\u{B}'
      | '\u{C}'
      | '\u{E}'..<='\u{1F}'
      | '\u{FFFE}'
      | '\u{FFFF}' => svg.write_char(' ')
      _ => svg.write_char(character)
    }
  }
}
