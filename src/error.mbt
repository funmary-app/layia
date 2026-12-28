///|
/// A mistake in a LAYIA file. `line` is counted from 1. `file` is the path of the file of a floor, or `None` for the file of the building.
pub(all) suberror LayiaError {
  LayiaError(file~ : String?, line~ : Int32, message~ : String)
}

///|
fn[T] reject(line : Int32, message : String) -> T raise LayiaError {
  raise LayiaError(file=None, line~, message~)
}

///|
/// Adds the file to the errors that `read` raises.
fn[T] in_file(
  file : String?,
  read : () -> T raise LayiaError,
) -> T raise LayiaError {
  read() catch {
    LayiaError(line~, message~, ..) => raise LayiaError(file~, line~, message~)
  }
}
