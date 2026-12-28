# LAYIA RFC 0013: Elevations

**English** | [日本語](../ja/0013-elevations.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/24
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds the statement `elevation` to rooms. It says how high the floor of a room is, either everywhere, as for a stage, or at certain places with an even slope between them, as for a ramp.

## Motivation

A plan shows a ramp, a stage, and the sloped floor of a lecture hall as plain rectangles. Whether there is a step at a door, and how steep a ramp is, matters most to people who use a wheelchair, push a stroller, or carry heavy things. A program that draws a building in three dimensions needs the same information. RFC 0002 includes the height of ramps and sloped floors in the first version.

## Guide

A stage that is 60 cm higher than the floor around it, in a building with `unit: "m"`:

```text
[Stage] at 3,1 6x4 { elevation 0.6 }
```

For a ramp, write the elevation at both ends. The room is 2 wide, so the places are in the middle of its short sides:

```text
[Ramp] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

It climbs 0.5 over a distance of 10, which is a slope of 5 percent.

In a lecture hall, the floor falls toward the front, and the stage at the front is flat again:

```text
[Lecture hall] at 12,0 20x20 {
  elevation 0 at 10,4 to 2 at 10,20
  [Stage] at 6,0 8x4 { elevation 0.5 }
}
```

A ramp around a round courtyard needs several places, one after another along its middle.

## Specification

This RFC adds the section "Elevations" to the [specification](../../spec/en/layia.md).

### Test cases

The files are in [`tests/elevations/`](../../tests/elevations).

## Design goals

- **Readable as text.** `elevation 0 at 1,0 to 0.5 at 1,10` can be read aloud as it is.
- **Little effort to write.** One line describes a ramp. The slope follows from it.
- **Any building.** Stages, ramps with landings, sloped halls, and spiral ramps use the same statement.
- **Small diffs.** The elevation moves and turns with its room.

## Compatibility

All files keep their meaning. `elevation` was an error before.

## Drawbacks

- The distance between two floors cannot be written, so a program does not know how high a whole building is.
- Where the lines of a ramp turn, the elevation jumps a little at the inner side of the bend. A landing with two places of the same elevation makes this jump smaller.
- The steps of a staircase are not described, only its slope.
- `check` does not report steps at doors.

## Alternatives

- **Call it `height`.** This is the more common word. It could also mean how high the ceiling is, or the second number of `4x3`.
- **Use a key, as in `elevation: 0.6`.** A key fits for a stage, but its value cannot hold the places of a ramp. Two ways to write an elevation would be harder to remember than one.
- **Write the slope in percent or degrees.** This is what road signs show. The direction would have to be written as well, and the elevation at the other end would have to be calculated to see whether it fits.
- **Give every corner of a room an elevation.** Four corners are rarely on one plane, so another rule would have to say what lies between them. Round rooms have no corners.
- **Write the elevation of a place in meters above sea level.** Maps of the outdoors do this. Few people know it for the rooms of a building.
- **Add the height of each floor as well.** It is useful for drawing buildings in three dimensions, but ramps and stages can be described without it. A later RFC can add it.
- **Do nothing.** A kind such as `.ramp` says that there is a slope, but not how steep it is.

## Prior art

- OpenStreetMap describes the slope of a way with [`incline`](https://wiki.openstreetmap.org/wiki/Key\:incline), as a percentage or an angle. The sign says whether it goes up or down in the direction of the way.

## Unresolved questions

None.

## Future possibilities

- The height of each floor and of its ceiling.
- A warning for a door between two rooms with different elevations.
