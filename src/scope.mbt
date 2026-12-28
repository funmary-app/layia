///|
/// A range is short to write, so the number of things that it creates needs a limit.
const MAX_ELEMENTS = 100_000

///|
/// What the statements of one floor share.
priv struct Scope {
  ids : Map[String, Unit]
  /// The properties, floors, rooms, and shapes in the file so far.
  total : Ref[Int32]
}

///|
fn Scope::count(
  self : Scope,
  amount : Int32,
  line : Int32,
) -> Unit raise LayiaError {
  self.total.val += amount
  if self.total.val > MAX_ELEMENTS {
    reject(
      line,
      "a file can contain \{MAX_ELEMENTS} properties, floors, rooms, and shapes at most",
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
