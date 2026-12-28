# Layia RFC 0006: Floors

**English** | [日本語](../ja/0006-floors.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/11
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds `level`, which gives the floors of a building their vertical order. It also lets one block describe several floors with the same plan, in which `{floor}` stands for the label of each floor.

## Motivation

RFC 0003 gives floors a label but no order. A program that shows buttons for `B1`, `G`, `M2`, and `3` cannot know which floor is on top.

A hotel with ten equal floors needs ten copies of the same block. The room numbers in every copy differ, and a change to the plan has to be repeated ten times.

## Guide

A floor whose label is a number needs nothing else. `B1` is below `1`, and `3` is above it. For any other label, `level` says where the floor is:

```text
floor 1 [Lobby]
floor M2 [Mezzanine] { level: 1.5 }
floor 2 [Offices]
```

Floors with the same plan are written together. This building has no floor 4:

```text
floor 3,5..10 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Hallway] at 0,5 24x2 .corridor
  [Stairs] #stairs at 24,0 2x5 .stairs
}
```

`{floor}` becomes the label, so the rooms on floor 5 are 501 to 508, and the map shows the floor as "5F". The stairs have the same ID on every floor, which means that they are one staircase.

## Specification

This RFC adds the key `level`, the sections "Order of the floors" and "Several floors with the same plan", and the section "Limits" to the [specification](../../spec/en/layia.md).

Labels that differ only in uppercase and lowercase, such as `G` and `g`, are now errors. In the name of a file, `{floor}` would turn both into the same name on Windows and macOS.

It changes the limit of RFC 0005. That RFC counts properties, floors, rooms, and shapes. Now every statement counts, including runs and `skip to`, because a block that is repeated can contain many of those too.

### Test cases

The files are in [`tests/floors/`](../../tests/floors). All results in `tests/` now contain the `level` of each floor.

## Design goals

- **Reading.** Most floors need no `level`, because their label already says it. Where the label does not, the file has to say it, so nobody has to guess whether `G` is above or below `1`.
- **Diffs.** A change to a shared plan is one change in the file, and it cannot be forgotten on one of the floors.
- **Learning.** `{floor}` is the only placeholder. Labels use the same ranges as room names.
- **Any building.** Mezzanines, skipped floor numbers, and wings with different floors at the same height can all be written.

## Compatibility

These files were valid with RFC 0005 and are now errors:

- A floor whose label is not a number, such as `G`, and that has no `level`. No earlier version could give it one.
- A file with more than 100,000 statements that stays within the limit of RFC 0005.

All other files keep their meaning. A parser that only supports RFC 0005 reports an error for `level`, for a list of labels, and for `{floor}`.

## Drawbacks

- If one of the shared floors changes, it has to be taken out of the list and written in full.
- An ID in a shared plan always stands for one thing on all of these floors. Rooms that only have the same place on each floor have to go without an ID.
- Labels such as `1F` need a `level`, although people can see the number in them. Writing the label `1` and the name `[1F]` avoids this.
- In a building where the ground floor is `G` and the floor above it is `1`, the author has to know that `G` is level 0.

## Alternatives

- **Use the order of the file.** It needs no key. However, moving a floor in the file would change the building, and authors disagree on whether to start at the top or at the bottom.
- **Require `level` on every floor.** The rule is simpler, but `floor 3 { level: 3 }` says the same thing twice in almost every file.
- **Allow a label without a known level.** The parser would accept more files, and each program would then have to guess the place of the floor.
- **Give floors a height in meters.** Few authors know it, and a map does not need it to put the floors in order.
- **Read a level from more labels, such as `1F`, `G`, or `M2`.** `G` and `M2` do not have the same meaning everywhere, and a longer list of rules is harder to remember.
- **Copy a floor and change some of its rooms.** It would cover floors that differ in one room. It also needs rules for replacing and removing rooms, and the reader would have to combine two places in the file.
- **Write the floors in a separate statement, such as `repeat 3..10`.** It would look like a loop in a programming language, which RFC 0002 rules out.
- **Replace `{floor}` before reading a range.** Then `[{floor}1..{floor}12]` on floor 3 would mean 31 to 312, which is 282 rooms instead of 12.
- **Allow `{floor}` in IDs.** Rooms at the same place could then have different IDs. IDs would no longer be plain words, and it would be harder to find one by searching the file.

## Prior art

- GTFS has a `level_index` for the floors of a station. It is also a number that only gives the order, with 0 for the ground floor.
- OpenStreetMap separates `level`, a number that gives the order, from `level:ref`, the label that the building uses.

## Unresolved questions

None.

## Future possibilities

- A short way to write a floor that differs from a shared plan in a few rooms.
- One file for each floor of a large building.
- Connections between floors, so that a program can tell a staircase from an opening in the floor.
