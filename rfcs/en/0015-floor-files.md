# Layia RFC 0015: One file for each floor

**English** | [日本語](../ja/0015-floor-files.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/26
- Supersedes: none
- Superseded by: none

## Summary

A floor can have its contents in a file of its own: `floor 1 from "1.layia"`. A building can still be written as one file.

## Motivation

The file of a large building gets long. A hospital with twelve floors and a hundred rooms on each of them needs well over a thousand lines. To compare two floors, the reader scrolls back and forth, and when several people work on different floors, all of them change the same file.

One file for each floor solves this. Splitting must stay a choice, because a small building is easier to read in one file.

## Guide

The file of the building says which floors there are and where their contents are. This is `museum.layia`:

```text
format: 0
building: "Museum"

floor 1 [Entrance] from "1.layia"
floor 2 [Paintings] from "2.layia"

route [Tour] 1#lobby 2#hall
```

A floor file starts with `format: 0` like every other file. After that comes what would be between the braces of the floor. This is `1.layia`, in the same folder:

```text
format: 0
[Lobby] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

If the files are named after the floors, one line is enough for all of them:

```text
format: 0
floor 1..12 from "floors/{floor}.layia"
```

To move a floor to a file of its own, cut everything between its braces and paste it below `format: 0` in a new file.

### For programs

A parser that only takes text cannot open files. The package has `listFiles` for this. It returns the paths, the program reads the files in its own way, and `parse` gets their texts:

```ts
const files = new Map(listFiles(source).map((path) => [path, read(path)]))
const building = parse(source, files)
```

A floor file cannot refer to other floor files, so one round is always enough. A program that loads the files over a network can load all of them at the same time.

## Specification

This RFC adds the section "One file for each floor" to the [specification](../../spec/en/layia.md). Errors and warnings on a line of a floor file also say which file it is.

It also adds this item to the list in [RFC 0002](0002-goals-and-scope.md) of what the first version includes.

### Test cases

The files are in [`tests/floor-files/`](../../tests/floor-files), with a folder for each test. `main.layia` is the file of the building.

## Design goals

- **Small diffs.** A change to a floor only touches the file of this floor.
- **Readable as text.** The file of the building becomes an overview of its floors.
- **Little effort to write.** One line can cover every floor.
- **One format.** A floor means the same in a block and in a file. There is only one way to refer to a file.

## Compatibility

All files keep their meaning. `from` after a floor was an error before.

Programs have to call `listFiles` and pass the texts before they can read a building with floor files. Until they do, they get an error that names the missing file.

## Drawbacks

- A building with floor files can only be passed on as a folder.
- Programs have more to do than with one file, and web pages have more to load.
- A floor file does not say to which building or floor it belongs.
- Stairs and elevators on several floors are in several files, so their IDs are harder to compare.

## Alternatives

- **Allow a file at any place, as in `include "rooms.layia"`.** This is more general. Files could include each other in a circle, a program would need several rounds to load them, and a reader would have to look for the parts of a floor. Floors are the parts that a building already has.
- **Let the floor files name the building, as in `building: "main.layia"`.** The file of the building would then not say which floors there are, and a program would have to search the folder.
- **Find the files by their names, without `from`.** Nothing would have to be written, but a file with a wrong name would be ignored without a message.
- **Leave out `format: 0` in floor files.** This saves a line. A program that opens the file alone could not tell which version it has, and the rule that every file starts with `format` would have an exception.
- **Put the `floor` statement with its braces into the floor file.** The file would say which floor it is. The label would then be written twice, and everything in the file would be indented without need.
- **Let the parser open the files itself.** The parser would no longer work the same way in browsers and in other languages.
- **Do nothing.** Large buildings would stay in one file, or programs would join pieces of text in ways of their own.

## Prior art

- In [IMDF](https://docs.ogc.org/cs/20-094/), a venue is always an archive with one file for each kind of thing, such as units and openings. All floors are in the same files.
- HTML and CSS refer to other files with paths relative to the current one.

## Unresolved questions

None.

## Future possibilities

- A tool that splits a file into floor files, or joins them.
