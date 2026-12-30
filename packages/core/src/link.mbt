///|
/// Reads `"main.layia"` or `"main.layia" 3#bridge`. Without a label, the floor is the one with the same label as the current floor.
fn Property::link(self : Property) -> Link raise LayiaError {
  let (written, stop) = match self.value {
    [Quoted(written)] => (written, None)
    [Quoted(written), Word(text)] if written_stop(text) is Some(stop) =>
      (written, Some(stop))
    _ =>
      reject(
        self.line,
        "\{self.key} takes the file of another building, and optionally a room in it, such as \"main.layia\" 3#bridge",
      )
  }
  let file = self.scope.resolve_path(written, ".layia", self.line)
  match stop {
    Some((label, id)) =>
      {
        file,
        floor: match label {
          Some(_) => label
          None => self.scope.floor
        },
        id: Some(id),
      }
    None => { file, floor: None, id: None, }
  }
}

///|
/// Accepts paths that mean the same on every system, relative to the file that they are written in.
fn is_path(path : StringView, extension : String) -> Bool {
  guard path is [.. "../", .. rest] else {
    return is_path_downward(path, extension)
  }
  is_path(rest, extension)
}

///|
fn is_path_downward(path : StringView, extension : String) -> Bool {
  if path
    .iter()
    .any(c => {
      c is ('\\' | ':' | '?' | '#' | '%' | '*' | '<' | '>' | '|' | '"' | '\t')
    }) {
    return false
  }
  for rest = path {
    match split(rest, '/') {
      Some((folder, rest)) => {
        // Windows removes a space or a dot at the end. This also covers `.` and `..`.
        if folder is ("" | [.., ' ' | '.']) {
          break false
        }
        continue rest
      }
      None =>
        break rest.has_suffix(extension) && rest.length() > extension.length()
    }
  }
}
