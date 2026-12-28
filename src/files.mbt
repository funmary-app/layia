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
///   let source = "format: 0\nfloor 1..2 from \"{floor}.layia\""
///   assert_eq(@layia.list_files(source), ["1.layia", "2.layia"])
/// }
/// ```
pub fn list_files(source : StringView) -> Array[String] raise LayiaError {
  let scope = Scope::new(Map([]))
  let paths = []
  let seen = Map([])
  for statement in read_file(source) {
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
    guard path is Some(path) else { continue }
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
/// Reads the statements of a file. The first one is always `format: 0`.
fn read_file(source : StringView) -> Array[Statement] raise LayiaError {
  read_file_with_comments(source).0
}

///|
fn read_file_with_comments(
  source : StringView,
) -> (Array[Statement], Array[Comment]) raise LayiaError {
  reject_lone_surrogates(source)
  check_format(source)
  let (statements, comments) = read_statements(source)
  guard statements is [first, ..] else {
    reject(1, "start the file with format: 0")
  }
  guard first.property(Scope::new(Map([])))
    is Some({ key: "format", .. } as format) else {
    reject(first.line, "start the file with format: 0")
  }
  if !(format.value is [Word("0")]) {
    reject(first.line, "write format: 0")
  }
  if first.block is Some(_) {
    reject(first.line, "format cannot have a block")
  }
  (statements, comments)
}

///|
/// Returns what the file contains after `format: 0`.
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
  let statements = in_file(Some(path), () => read_file(text))[1:].to_owned()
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
