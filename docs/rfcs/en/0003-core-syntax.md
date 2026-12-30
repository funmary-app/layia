# Layia RFC 0003: Core syntax

**English** | [日本語](../ja/0003-core-syntax.md)

- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/5
- Supersedes: none
- Superseded by: none

## Summary

This RFC defines how a Layia file is written: statements, blocks in braces, comments, text in quotation marks, properties, floors, and rooms that are rectangles or points. It also creates [`spec/`](../../spec/en/layia.md) and [`tests/`](../../../tests). Other shapes, runs of rooms, floors that share a plan, warnings, and the rules for changes to the format each get an RFC of their own.

## Motivation

RFC 0002 says what Layia is for, but nothing can be written yet. Someone who wants to describe a small library needs to name its floors and rooms, say where they are, and add a description for people who cannot see the map. Every later RFC adds to this base, so it has to settle the questions that affect all of them: how a statement ends, how contents are grouped, and what happens to a mistake.

## Guide

```text
building: "Example Library"

floor 1 [Ground floor] {
  // North side
  [Reading room] #reading at 0,0 12x8 .hall {
    alt: "A large room with windows along the north wall"
    alias: "Study room", "Quiet room"
    [Printer corner] at 9,5 3x3 .facility
  }
  [Storage] at 12,0 4x8 .storage { alt: "Staff only" }
  [Main entrance] at 6,8 .entrance  // a point, because it has no size
}
```

A file starts with what is true for the whole building, such as its name. A floor and a room each take one line, and what belongs to them goes between `{` and `}`.

A room is its name in brackets, followed by where it is, how big it is, and what kind of room it is. The reading room starts at the top left corner of the floor, is 12 wide and 8 deep, and is a hall. The printer corner is inside it, so its position is counted from the corner of the reading room. `#reading` is an ID, which tells rooms with the same name apart.

Text that is not a name goes in quotation marks, either `"` or `'`. Numbers do not. Everything after `//` is a comment.

A short block fits on one line. Put `;` between statements that share a line:

```text
[Storage] at 12,0 4x8 { alt: "Staff only"; alias: "Stock room" }
```

## Specification

The full rules are in the [specification](../../spec/en/layia.md), which this RFC creates. The main ones are:

- A statement ends at a line break or `;`. Blocks are written in braces, on one line or several. Indentation has no meaning.
- Nothing is required. An empty file is a building about which nothing is known.
- The parts of a room are always in the order `[NAME] #ID at X,Y WIDTHxHEIGHT .KIND`. Later RFCs add parts to this order without changing it.
- Every mistake is an error with a line number. This includes keys that the specification does not define. Keys that start with `x-` are free for authors to use.
- In names and strings, `{` is reserved for placeholders. In names, `..` is reserved for ranges. RFCs 0005 and 0006 define them. Until then, both are errors unless they are written with `\`.
- Characters that cannot be seen and that programs treat in different ways are errors, such as control characters and the line separator U+2028. The number of a line is then the same in every editor.
- Numbers have at most 9 digits before the decimal point and 6 after it, and blocks are at most 64 deep. With fixed limits, a file that one parser accepts is not too large or too deep for another.

### Test cases

The files are in [`tests/core/`](../../../tests/core). They cover each rule above with valid files and with files that have one mistake each.

## Design goals

- **Diffs.** Renaming, moving, or resizing a room changes one line. Adding a second property to a one-line block turns one line into four.
- **Learning.** The parts of a room look like CSS (`#id`, `.kind`), and the braces and `//` are familiar from many programming languages. New to everyone are `[NAME]` and `WIDTHxHEIGHT`.
- **Reading.** Names stand out because only names are in brackets. The nesting of blocks shows which room is inside which.
- **Mistakes.** The fixed order and the unknown-key rule catch typing errors such as `alais: "Study room"`, which would otherwise be lost without notice.

The braces favor clear structure over the second goal, little effort to write. Ten test maps grew from 338 lines with indentation to 368 lines with braces, mainly because of the closing braces. See "Alternatives" for the reason.

## Compatibility

There are no earlier Layia files. Until the first version is final, files may stop working when later RFCs change the format, as RFC 0002 says.

## Drawbacks

- Closing braces take up lines, and a missing one is reported at the opening brace, which can be far from where it was forgotten.
- Two kinds of quotation marks, optional semicolons, and free line breaks allow the same map to look different in two files. Only a formatter makes them the same.
- A parser cannot skip what it does not know, so a file that uses a newer key does not open at all in an older parser.
- A name with an ellipsis has to use `…` or `\.\.\.`, because `..` is reserved.

## Alternatives

- **Show structure by indentation, as YAML and Python do.** It needs fewer lines. The maintainer decided against it because they do not like structure that depends on white space. Copying part of a file into another place would also mean fixing the indentation by hand.
- **Fix where braces go, such as always on several lines.** Files would look alike without a formatter. However, a room with a single description would take three lines.
- **Allow text without quotation marks.** It is shorter, but on one line it is not clear whether a `}` or a `//` belongs to the text.
- **Allow only `"`.** There would be one way to write a string. However, text that contains `"` would need `\"`. A formatter can unify the marks instead.
- **Write comments with `#`.** `#` already starts an ID, and it appears in names such as `Studio #3`.
- **Let the parts of a room be in any order.** This is easier to write, but the same room would look different from file to file.
- **Ignore unknown keys, or make them warnings.** Newer files would open in older parsers, but a misspelled key would be lost.
- **Read a lone `{` or `..` as ordinary text.** Fewer characters would need `\`. However, adding meaning to them later would change what existing files say.
- **Mark a point with a word such as `mark`.** A room without a size already says the same thing, and there is one word less to learn.

## Prior art

- [KDL](https://kdl.dev/) also uses statements that end at a line break or `;`, children in braces, and `//` comments. Layia has a fixed set of statements instead of general nodes.
- CSS writes IDs as `#id` and classes as `.class`. Layia uses both in the same way, so a program that draws the map can use kinds as CSS classes.
- SVG and CSS count X to the right and Y downward. Layia does the same.
- JSON has no comments, and variants such as JSONC and JSON5 add them. Layia includes comments from the start.

## Unresolved questions

None.

## Future possibilities

- Writing one building as several files, one for each floor.
- Syntax highlighting for editors.
