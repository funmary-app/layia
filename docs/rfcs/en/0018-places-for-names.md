# Layia RFC 0018: Places for names

**English** | [日本語](../ja/0018-places-for-names.md)

- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/75
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds the statement `name` to rooms. It gives a rectangle in which programs write the name of the room.

## Motivation

A program can find a place for a name by itself, and in a rectangular room this works well. In other rooms, it is a matter of taste. A room that is narrow at the top and wide at the bottom has enough height for a name that is turned by 90 degrees, but the author may prefer two lines in the wide part. The file cannot say so.

Programs that only use the center of a room have a larger problem. In an L-shaped or ring-shaped room, the center can be outside of the room.

## Guide

This room is 2 wide at the top and 4 wide at the bottom. Its name goes into the lower part:

```text
[Delta vista] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

The position is counted from the position of the room, and the size is written as for a room. Most rooms do not need this.

## Specification

This RFC adds the section "Places for names" to the [specification](../../spec/en/layia.md).

### Test cases

The files are in [`tests/name-places/`](../../../tests/name-places).

## Design goals

- **Readable as text.** `name at 0.5,6 2.5x4` uses the same `at` and the same size as a room.
- **Little effort to write.** There is nothing to write unless the place that the program chooses is a bad one.
- **Any building.** The place belongs to one room, so it also works in turned rooms and in rooms inside other rooms.
- **Small diffs.** The place moves and turns with its room.

## Compatibility

All files keep their meaning. `name` as the first word of a statement was an error before. `name-en: "..."` is still a property, because it has a colon.

## Drawbacks

- When the size of a room changes, its place for the name may have to change too.
- `check` does not report a place that is outside of the room, because this can be intended.
- A place that suits a long name in one language can be too small in another.

## Alternatives

- **Only a point, as in `name at 1,7`.** It says where the name is, but not how much space it has. A program would still have to work out the size of the text and the number of lines from the shape around the point.
- **A key such as `name-place: "1,7 3x4"`.** Numbers inside a string are not checked with the rest of the syntax, and no other key contains a position.
- **Any shape instead of a rectangle.** Text is written in rectangles.
- **An angle for the text.** A place that is high and narrow already leads to a turned name. Other angles are hard to read.
- **Return the place that `draw` chooses from `parse`.** It depends on the font and on the names of the other languages, and it would make `parse` slower for everyone. The drawing contains the place.
- **Do nothing.** An author can only change the shape of the room or use a key that other programs do not understand.

## Prior art

- In [Indoor Mapping Data Format](https://docs.ogc.org/cs/20-094/index.html), a unit can have a `display_point`, which is a point for its label.
- In SVG, `<text>` has a point and a font size, and does not say how much space there is.

## Unresolved questions

None.

## Future possibilities

- A place for the name of a point.
- A warning for a place that does not touch its room.
