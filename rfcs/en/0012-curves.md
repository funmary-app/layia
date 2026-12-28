# LAYIA RFC 0012: Curved walls

**English** | [日本語](../ja/0012-curves.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/23
- Supersedes: none
- Superseded by: none

## Summary

Several points with `~` in a row make a smooth curve that passes through all of them. Before, only a single `~` between two corners was allowed. If every point of a shape has `~`, the shape has no corners.

## Motivation

Some buildings have walls that are neither straight nor part of one circle, such as a wavy facade, a freely shaped lobby, or a pond in a courtyard. With arcs alone, the author has to find the places where one arc ends and the next begins, and has to calculate points there so that no corner is left. RFC 0002 includes free-form curves in the first version.

## Guide

Put points along the wall, about as many as you need to describe it to someone, and write `~` in front of each point that is not a corner:

```text
[Lobby] at 0,2 shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6
```

The wall at the top is a wave from the corner `0,0` to the corner `8,0`. The other three walls are straight.

A pond has no corners, so every point has `~`:

```text
[Pond] at 12,2 shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7 .water
```

If the parser says that the curve turns too sharply at a point, the points around it are too far apart for the bend. Add one, or remove the `~` if the wall has a corner there.

## Specification

This RFC adds the section "Curves" to the [specification](../../spec/en/layia.md). It replaces two rules of [RFC 0004](0004-shapes.md): that two points with `~` cannot be neighbors, and that the first point never has `~`.

A curve with one `~` would be the same arc as before, so the rules for a single `~` stay. They also allow an arc that is longer than half a circle.

### Test cases

The files are in [`tests/shapes/`](../../tests/shapes). Their names contain `curve`.

## Design goals

- **Little effort to write.** The author only writes points on the wall. Nothing has to be calculated.
- **Readable as text.** Every number is a place where the wall really is.
- **Small diffs.** Moving one point changes the curve near it. The rest stays as it is.
- **Any building.** Walls no longer have to be straight or part of a circle.

## Compatibility

All valid files keep their meaning. Files with two neighboring `~` points, or with `~` at every point, were errors before. Someone who writes `~` twice by mistake no longer gets an error.

Results do not get a new kind of side. A curve consists of arcs, so programs that draw arcs can already draw it.

## Drawbacks

- The author cannot say how strongly the curve bends between two points, except by adding a point.
- Points at very different distances from each other are refused where the curve turns.
- The curve is smooth, but its bend changes suddenly where two arcs meet. This can be measured, but is hard to see on a map.
- An implementation has to follow four steps of geometry.

## Alternatives

- **Bézier curves with control points, as in SVG.** Drawing programs use them, and they can describe more shapes. The control points are not on the wall, though. Nobody can read them off a floor plan, and the text no longer shows where the wall is.
- **A spline made of cubic curves, such as Catmull-Rom.** It also passes through all points. Results would need a second kind of curved side, and every program that draws a map or looks for overlaps would have to handle it.
- **A keyword such as `curve` for the whole shape.** Shapes with both corners and curves would need another sign for one of them.
- **Accept sharp turns.** With arcs, the curve would then leave its points in the wrong direction and make a loop. An error with the name of the point is easier to understand than a strange shape.
- **Only allow chains of single arcs.** This works today, but the author has to find a corner between two arcs that does not look like one.
- **Do nothing.** Curves would be written as polygons with many points.

## Prior art

- In AutoCAD, the Fit option of the [`PEDIT`](https://help.autodesk.com/cloudhelp/2024/ENU/AutoCAD-MAC-Core/files/GUID-648BDC21-E835-478F-A318-9D201479998D.htm) command turns a line with corners into a smooth curve through all of its points, made of pairs of arcs. LAYIA also joins each pair of points with two arcs.
- SVG describes curves with Bézier control points, in the commands `C` and `Q` of a path.

## Unresolved questions

None.

## Future possibilities

- Curved rows of rooms that follow a line of points.
