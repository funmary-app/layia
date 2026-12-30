///|
/// A range or a shared plan is short to write, so what it creates needs a limit.
const MAX_STATEMENTS = 100_000

///|
const MAX_CHARACTERS = 10_000_000.0

///|
/// What the statements of one floor share.
priv struct Scope {
  /// The label of the floor, which `{floor}` stands for. `None` outside floors.
  floor : String?
  /// Whether the statements are in the file of a floor.
  is_floor_file : Bool
  /// The language of the file, if its header says it.
  language : String?
  ids : Map[String, Unit]
  files : FloorFiles
  total : Total
  effort : Effort
}

///|
fn Scope::new(files : Map[String, String]) -> Scope {
  {
    floor: None,
    is_floor_file: false,
    language: None,
    ids: Map([]),
    files: { texts: files, read: Map([]), },
    total: { statements: 0, characters: 0.0, },
    effort: { spent: 0, limit: MAX_EFFORT, line: 1, },
  }
}

///|
fn Scope::on_floor(self : Scope, label : String) -> Scope {
  { ..self, floor: Some(label), ids: Map([]), }
}

///|
/// How much a file contains so far, with every range and shared plan written out.
priv struct Total {
  mut statements : Int32
  mut characters : Double
}

///|
/// Counts a statement each time it is read, before anything else happens with it.
fn Scope::enter(self : Scope, statement : Statement) -> Unit raise LayiaError {
  self.count(1, statement.line)
  for token in statement.tokens {
    self.count_text(1, token.length(), statement.line)
  }
}

///|
/// Counts the characters of `copies` texts of the same length.
fn Scope::count_text(
  self : Scope,
  copies : Int32,
  length : Int32,
  line : Int32,
) -> Unit raise LayiaError {
  self.total.characters += copies.to_double() * length.to_double()
  if self.total.characters > MAX_CHARACTERS {
    reject(
      line,
      "a file can contain \{MAX_CHARACTERS} characters at most, with every range written out",
    )
  }
}

///|
fn Scope::count(
  self : Scope,
  amount : Int32,
  line : Int32,
) -> Unit raise LayiaError {
  self.total.statements += amount
  if self.total.statements > MAX_STATEMENTS {
    reject(
      line,
      "a file can contain \{MAX_STATEMENTS} statements at most, with every range written out",
    )
  }
}

///|
/// Remembers the key and returns whether it is new.
fn is_new(seen : Map[String, Unit], key : String) -> Bool {
  guard !seen.contains(key) else { false }
  seen[key] = ()
  true
}
