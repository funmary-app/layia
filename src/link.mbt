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
  let file = self.scope.resolve_text(written, self.line)
  if !is_layia_path(file) {
    reject(
      self.line,
      "\"\{file}\" is not the path of a .layia file, such as \"main.layia\" or \"../north/main.layia\"",
    )
  }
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
fn is_layia_path(path : StringView) -> Bool {
  guard path is [.. "../", .. rest] else { return is_path_downward(path) }
  is_layia_path(rest)
}

///|
fn is_path_downward(path : StringView) -> Bool {
  if path.iter().any(c => c is ('\\' | ':' | '?' | '#' | '%')) {
    return false
  }
  for rest = path {
    match split(rest, '/') {
      Some((folder, rest)) => {
        if folder is ("" | "." | "..") {
          break false
        }
        continue rest
      }
      None => break rest is [_, .., '.', 'l', 'a', 'y', 'i', 'a']
    }
  }
}
