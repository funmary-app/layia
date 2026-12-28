# LAYIA RFC 0007: Warnings and conformance

**English** | [日本語](../ja/0007-warnings-and-conformance.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/12
- Supersedes: none
- Superseded by: none

## Summary

This RFC defines five warnings for files that are valid but probably contain a mistake, such as two rooms that overlap. It also says what a parser, a checker, and a formatter have to do to conform to the specification.

## Motivation

A wrong number in a position is still a number. The file is valid, and the mistake only shows when someone looks at the map. An AI model that writes a file may not look at it at all.

One mistake is especially easy to make: the position in an inner room, an `add`, or a `cut` counts from the room around it, but the author counts from the floor. Then the `cut` removes nothing, and no error says so.

If each tool chose its own warnings, a file could pass in one editor and fail in another. The same is true for errors: the specification says what an error is, but so far it does not say what a program has to do to support LAYIA.

## Guide

A checker reads a file and lists what looks wrong:

```text
floor 1 {
  [Hall] at 20,10 12x8 .hall {
    cut at 24,12 2x2
  }
  [Office] at 31,10 6x8 .office
}
```

- Line 3, `cut-misses`: the `cut` is at 44,22 of the floor, far away from the hall. `cut at 4,2 2x2` was meant.
- Line 5, `rooms-overlap`: the hall ends at X 32, but the office starts at 31.

The file is still valid, and a program can show it. If the overlap is intended, the author can leave it.

A room that lies inside another on purpose, such as a counter in a hall, belongs in the block of the hall. It then causes no warning.

## Specification

This RFC adds the sections "Warnings" and "Conformance" to the [specification](../../spec/en/layia.md). It does not change which files are valid.

### Test cases

The files are in [`tests/warnings/`](../../tests/warnings). Their expected outcome lists the warnings instead of the contents.

## Design goals

- **Writing by people and AI models.** The warnings find typical slips in numbers without anyone looking at the map. Every warning has a line, so a model can correct the file by itself.
- **No dialects.** All checkers use the same conditions and codes. Their own warnings are recognizable by `x-`, like the keys that authors define.
- **Any building.** Nothing that is unusual in a building becomes an error. The warnings can be ignored one by one.

## Compatibility

All files keep their meaning, and no valid file becomes an error. Parsers do not have to change.

## Drawbacks

- A file cannot say that something is intended, so its warning comes back at every check. This also affects a room that consists of two separate places on purpose, which the specification allows.
- A checker needs to calculate with areas and arcs, which is more work than the parser itself.
- Two programs can disagree about an area that is almost exactly 0.1%.
- A wrong width in a run moves the rooms after it. If they still fit, there is no warning.

## Alternatives

- **Make these conditions errors.** Then a file could not describe a sign that is drawn over a hallway, or a stage that extends into the hall.
- **Leave warnings to each tool.** The specification would be shorter, but the result of a check would depend on the tool.
- **Report every overlap, however small.** Coordinates that are rounded to two decimals leave narrow overlaps between turned rooms. Warnings about them would hide the important ones.
- **Use a fixed distance as the limit instead of a share of the area.** The right distance depends on `unit`, and a file can leave it out.
- **Warn about rooms outside the outline of the floor.** Balconies, outdoor stairs, and entrances often lie there, and an outline is optional anyway.
- **Do not warn about an `add` that is apart.** It can be intended. However, an `add` whose position counts from the floor looks exactly the same, and this is the more likely reason.
- **Measure the exact distance for `add-apart`.** Whether an arc touches another shape depends on tiny rounding errors. Rectangles give the same answer in every program, but they miss an `add` that is only slightly apart next to a slanted side.
- **Let a file turn off a warning.** It needs new syntax, and it is not clear yet how often authors would use it.
- **Define levels of conformance.** Programs could then support only a part of the format, which leads to files that only some of them can read.

## Prior art

- CommonMark publishes its examples as test cases that every implementation can run.
- SVG paths and CSS compare `nonzero` and `evenodd` filling. A polygon causes `sides-cross` when the two would fill it differently, or when a part of it runs in the other direction.

## Unresolved questions

None.

## Future possibilities

- A way to mark an overlap or a separate `add` as intended.
- Warnings for doors without a room and for rooms that cannot be reached, once the format has doors.
