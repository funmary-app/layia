///|
/// A mistake in a LAYIA file. `line` is counted from 1.
pub(all) suberror LayiaError {
  LayiaError(line~ : Int32, message~ : String)
}

///|
fn[T] reject(line : Int32, message : String) -> T raise LayiaError {
  raise LayiaError(line~, message~)
}
