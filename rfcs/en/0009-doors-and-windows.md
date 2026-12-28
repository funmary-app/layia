# Layia RFC 0009: Doors and windows

**English** | [日本語](../ja/0009-doors-and-windows.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/20
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds the statements `door` and `window`. Both only need a position. Which rooms a door connects follows from that position, so the author does not write it down. Two new warnings find doors and windows that are not on a wall and doors where more than two places meet.

## Motivation

A map without doors shows where a room is, but not how to get into it. On a long corridor, a visitor wants to know on which side the entrance is. A program cannot find a way through the building either, because two rooms that share a wall may have no door between them.

Today a door can only be written as a point with a kind, such as `[] at 4,2 .door`. No program knows what such a point connects, and a parser cannot tell whether it is on a wall at all.

## Guide

Write a door where it is on the map:

```text
[Office] at 0,0 4x4
[Hall] at 4,0 8x4
door at 4,2
```

The position 4,2 is on the wall that both rooms share, so the door connects the office with the hall. `door at 4,1 to 4,3` says how wide it is.

A door can also be written in the block of a room. Its position then counts from that room, and the door moves with it. In a run, one door is enough for all rooms with the same block:

```text
row at 0,0 each 3x4 .guest-room {
  [101..108] { door at 1,4 }
}
[Corridor] at 0,4 24x2 .corridor
```

An opening without a door in it is written as a `door` as well, because people can go through it. A kind tells them apart, such as `.automatic`, `.emergency`, or `.open`. The words are up to the author, like the kinds of rooms.

Windows work in the same way, but nobody can go through them:

```text
[Reading room] at 0,0 12x8 { window at 2,0 to 10,0 }
```

If a corridor is not written as a room, a door leads to "the floor", which is everything on the floor that is in no room. If the floor has an outline, a door on it leads outside.

## Specification

This RFC adds the section "Doors and windows" to the [specification](../../spec/en/layia.md). It also adds the warnings `wall-missing` and `door-unclear`, and lets the keys `alt`, `allow`, and those that start with `x-` be used in the new blocks.

### Test cases

The files are in [`tests/openings/`](../../tests/openings), and those for the warnings are in [`tests/warnings/`](../../tests/warnings).

## Design goals

- **Small diffs.** A door is one line. When a room is renamed or gets an ID, its doors stay the same. When a room moves, the doors in its block move with it, but those written on the floor have to be changed too.
- **Little effort to write.** Only a position is required. The connection does not repeat what the positions already say.
- **Readable as text.** A door in the block of a room clearly belongs to that room. The other side is not visible in the text.
- **Any building.** An opening without a door, a gate, and a door on a round wall are all written in the same way.
- **No dialects.** The specification says exactly how to find the rooms on both sides, so programs do not have to guess.

## Compatibility

All files keep their meaning. `door` and `window` were errors before, so parsers for the earlier rules report an error for a file that uses them.

## Drawbacks

- A parser has to calculate with shapes to say what a door connects. So far only a checker had to.
- Rooms that are drawn with a gap between them, for example for a thick wall, are not connected by one door. The door is then between a room and the floor, or on no wall.
- Next to a very large room, a door can be a little away from the wall without a warning. For a hall that is 50 wide and high, this is 0.5.
- All parts of a floor that are in no room count as one place. Two courtyards that are not written as rooms look as if one could walk from one to the other.
- The rooms of a `ring` share one position, so one door cannot be written for all of them.

## Alternatives

- **Name the rooms, as in `door #office #hall`.** The text would say what the door connects. However, both rooms would need an ID, the position would still be needed to draw the door, and the two could contradict each other. The rooms of a run cannot have IDs with one statement.
- **Name a wall and a distance along it, as in `door south at 1`.** This works well for rectangles. Round rooms, polygons, and turned rooms have no south wall.
- **Give a width instead of a second position.** It is shorter, but every program that draws the map would have to find the direction of the wall. A turned room turns both positions with it.
- **Require a door to be exactly on the wall.** Positions on a round wall usually have endless decimals, so such a door could not be written.
- **Use the nearest wall, however far away it is.** Then a mistake in a position connects two rooms that have no door.
- **Use one tolerance for the whole file.** The right distance depends on `unit`, which can be left out, and on the size of the rooms.
- **Give doors names and IDs.** A sign with a name can already be written as a point next to the door. An ID can be added later, when something refers to a door.
- **Add a statement for openings without a door.** The two would follow the same rules, and a kind says the same.
- **Make a door that is not on a wall an error.** Like other wrong positions, it is still a readable map, and a program can show it.
- **Do nothing.** Points with a kind stay the only way, and no program can find a route.

## Prior art

- [IMDF](https://docs.ogc.org/cs/20-094/Opening/index.html) has a feature called `opening`, which is a line. Its category says who uses it, such as pedestrians or cars, and a separate property describes the door. Layia uses kinds for both.
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) tags doors in OpenStreetMap, and entrances to the building differently from doors inside it. In Layia, the outline of the floor shows the difference.
- [ArchLang](https://github.com/ChanMeng666/archlang) places a door at a position, on a side of a room, or between two rooms, and has a statement `opening` for one without a door. It also covers hinges and the direction in which a door swings, which Layia leaves out.

## Unresolved questions

None.

## Future possibilities

- Routes from one place to another, which use the connections.
- Doors that lead to another building.
- A door that people can only go through in one direction, or that is closed to visitors.
