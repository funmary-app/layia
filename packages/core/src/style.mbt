///|
fn Scope::read_style(
  self : Scope,
  statement : Statement,
) -> Style raise LayiaError {
  let line = statement.line
  let elements = statement.elements("style from \"PATH\"")
  ignore(elements.take_keyword("style"))
  let path = elements.take_path()
  elements.finish()
  let source : StyleSource = match (path, statement.css) {
    (Some(_), None) if self.is_floor_file =>
      reject(
        line, "write style from in the file of the building; the file of a floor can only contain CSS in braces, as in style { .hall { fill: red } }",
      )
    (Some(path), None) => File(self.resolve_path(path, ".css", line))
    (None, Some(css)) => {
      self.count_text(1, css.length(), line)
      Css(css.replace_all(old="\r\n", new="\n").to_owned())
    }
    (Some(_), Some(_)) =>
      reject(line, "write the CSS either in a block or in another file")
    (None, None) =>
      reject(
        line, "write CSS after style, as in style { .hall { fill: red } }, or the path of a file, as in style from \"map.css\"",
      )
  }
  { source, line, }
}
