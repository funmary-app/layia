///|
/// The files that belong to the file of a building, by the paths in it.
priv struct FloorFiles {
  texts : Map[String, String]
  /// Floors can share a file, so each one is only read once.
  read : Map[String, Array[Statement]]
}

///|
/// Lists the paths of all files that belong to the file of a building, each of them once. These are the files of floors and the CSS files.
///
/// The paths are relative to that file.
///
/// ```mbt check
/// test {
///   let source = "floor 1..2 from \"{floor}.layia\""
///   assert_eq(@layia.list_files(source), ["1.layia", "2.layia"])
/// }
/// ```
pub fn list_files(source : StringView) -> Array[String] raise LayiaError {
  let scope = Scope::new(Map([]))
  let paths = []
  let seen = Map([])
  for statement in read_statements(source).0 {
    if statement.keyword() == "style" {
      if scope.read_style(statement).source is File(path) && is_new(seen, path) {
        paths.push(path)
      }
      continue
    }
    if statement.keyword() != "floor" {
      continue
    }
    let { labels, path, .. } = scope.read_floor_header(statement)
    guard path is Some(path) else {
      let named = []
      collect_css_files(statement, named)
      if !named.is_empty() {
        for label in labels {
          let scope = scope.on_floor(label)
          for style in named {
            scope.enter(style)
            if scope.read_style(style).source is File(path) &&
              is_new(seen, path) {
              paths.push(path)
            }
          }
        }
      }
      continue
    }
    for label in labels {
      let path = scope
        .on_floor(label)
        .resolve_path(path, ".layia", statement.line)
      if is_new(seen, path) {
        paths.push(path)
      }
    }
  }
  paths
}

///|
/// Collects the `style` statements with a path that are anywhere in the block of a statement.
fn collect_css_files(statement : Statement, found : Array[Statement]) -> Unit {
  for inner in statement.block.unwrap_or([]) {
    if inner.keyword() == "style" {
      if inner.css is None {
        found.push(inner)
      }
    } else {
      collect_css_files(inner, found)
    }
  }
}

///|
fn FloorFiles::contents(
  self : FloorFiles,
  path : String,
  line : Int32,
) -> Array[Statement] raise LayiaError {
  if self.read.get(path) is Some(statements) {
    return statements
  }
  guard self.texts.get(path) is Some(text) else {
    reject(line, missing_text(path))
  }
  let statements = in_file(Some(path), () => read_statements(text).0)
  self.read[path] = statements
  statements
}

///|
fn missing_text(path : String) -> String {
  "the text of \"\{path}\" is missing; pass it together with the text of this file"
}

///|
fn Scope::resolve_path(
  self : Scope,
  written : StringView,
  extension : String,
  line : Int32,
) -> String raise LayiaError {
  let path = self.resolve_text(written, line)
  if !is_path(path, extension) {
    reject(
      line,
      "\"\{path}\" is not the path of a \{extension} file, such as \"main\{extension}\" or \"../north/main\{extension}\"",
    )
  }
  path
}
