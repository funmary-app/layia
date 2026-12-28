# Layia RFC 0004: Shapes

**English** | [日本語](../ja/0004-shapes.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/7
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds shapes other than rectangles: circles, ellipses, polygons, and arcs. It also defines how to turn a room, how to add a shape to a room or cut one out of it, how to give the shape of the floor itself, and how to state the real length of 1.

## Motivation

With RFC 0003, every room is a rectangle with horizontal and vertical sides. That is enough for most of a school, but not for a round hall, a wing at an angle to the main building, an L-shaped apartment, or a courtyard in the middle of a gallery. RFC 0002 promises that no type of building is left out.

Without shapes, the author has to draw a round hall as a square, or approximate it with many small rooms.

## Guide

Write `round` after the size to get the circle or ellipse that fits in the rectangle:

```text
[Hall] at 1,1 8x8 round .hall
```

For other shapes, list the corners after `shape`. They count from the position of the room:

```text
[Living room] at 6,2 shape 0,0 6,0 6,6 2,6 2,3 0,3 .living
```

A `~` in front of a point means that the wall curves through it. This room has a bay window on its right side:

```text
[Bay window] at 1,18 shape 0,0 6,0 ~8,2.5 6,5 0,5 .office
```

`turn` turns a room and everything in it clockwise around its position:

```text
[East wing] at 44,2 turn 30deg 16x8 .wing {
  [Office] at 0,0 4x4 .office
}
```

A simple L or a room with a pillar is easier to write by adding or cutting a shape:

```text
[Reception] at 11,1 3x2 .counter { add at 0,2 1x2 }
[Gallery] at 28,13 10x9 .hall { cut at 4,3 2x2 round }
```

`outline` gives the shape of the floor, and `unit` says how long 1 is:

```text
format: 0
unit: "1m"

floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
}
```

## Specification

This RFC adds the sections "Shapes", "Adding and cutting", and "Outlines" to the [specification](../../spec/en/layia.md), and the key `unit`. The order of the parts of a room becomes `[NAME] #ID at X,Y turn ANGLE SHAPE .KIND`.

### Test cases

The files are in [`tests/shapes/`](../../tests/shapes).

## Design goals

- **Diffs.** Corners count from the position of the room, so moving a room of any shape changes one line. Turning a wing changes one line, no matter how many rooms it has.
- **Learning.** A circle is written like a rectangle, plus one word. An arc needs one point that the wall passes, not a radius, a center, or a direction.
- **Reading.** `8x8 round` and `cut at 4,3 2x2` can be read without a drawing. A long `shape` cannot. It is meant for rooms that nothing simpler can describe.
- **One format.** An L can be written as a polygon or with `add`. RFC 0002 accepts this, because each way suits a different kind of room.

## Compatibility

Files that follow RFC 0003 keep their meaning. A parser that only supports RFC 0003 reports an error for the new statements.

## Drawbacks

- A parser needs geometry: rotation, and the circle through three points.
- Positions inside a turned room follow the turned axes. This is convenient for a wing, but the numbers no longer match what the map shows.
- The position in an `add` or `cut` counts from the room and not from the floor, which is easy to get wrong. A later RFC on warnings covers the case where a cut misses its room.

## Alternatives

- **Give the center and the radius of a circle.** This is common in geometry, but `at` would mean the center for one shape and the corner for the others.
- **Write arcs with a radius and a direction, as SVG paths do.** The author would have to choose between up to four arcs by flags. A point on the wall leaves no choice to make.
- **Write the angle without `deg`.** `turn 30` is shorter. However, the unit makes the number readable without knowing the format, and it leaves one way to write an angle everywhere.
- **Turn a room around its center.** The room would stay in place when it turns, but the center of a wing is rarely a known number, while a corner usually is.
- **Count the corners of a `shape` from the origin of the floor.** The numbers would match the map, but moving the room would change all of them.
- **Allow several `cut` and `add` to depend on their order.** This allows more shapes, such as an island in a courtyard. However, moving a line would change the map. An island can be a room of its own.
- **Make a shape that crosses itself an error.** Every parser would need to find crossings of arcs in exactly the same way. A later RFC can make it a warning.
- **Let `unit` be a number of meters.** `unit: 0.3048` would need no list of units, but nobody writes feet that way.

## Prior art

- SVG and CSS turn elements with angles in degrees, clockwise when Y grows downward. CSS also requires a unit, as in `rotate(30deg)`.
- SVG draws an ellipse arc with the `A` command. The results in the conformance tests use the same values.

## Unresolved questions

None.

## Future possibilities

- Walls that follow free-form curves, which RFC 0002 includes in the first version.
- Warnings for shapes that cross themselves, cuts that miss, and rooms that overlap.
