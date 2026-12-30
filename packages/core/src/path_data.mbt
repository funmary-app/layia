///|
/// Returns the `d` of an SVG path around everything that is in at least one of the areas, with all `add` and `cut` worked out.
///
/// The path needs `fill-rule="evenodd"`. Coordinates are rounded to about 6 digits. The result is empty for areas without `parts`, such as points.
///
/// ```mbt check
/// test {
///   let building = @layia.parse(
///     "floor 1 {\n  outline at 0,0 4x4 { cut at 2,0 2x2 }\n}",
///   )
///   let data = @layia.path_data(building.floors[0].outlines)
///   assert_eq(data, "M0,0L2,0L2,2L4,2L4,4L0,4Z")
/// }
/// ```
pub fn path_data(areas : Array[Outline]) -> String raise LayiaError {
  let areas = areas.filter(area => !area.parts.is_empty())
  guard areas is [first, ..] else { return "" }
  let effort : Effort = {
    spent: 0,
    limit: MAX_DRAWING_EFFORT,
    line: first.line,
  }
  let regions = areas.map(area => {
    effort.line = area.line
    effort.measure_region(area.parts, area.cuts)
  })
  let bounds = Bounds::around(regions.map(region => region.bounds))
  let longer = (bounds.right - bounds.left).max(bounds.bottom - bounds.top)
  effort.path_data(regions, precision_for(longer))
}
