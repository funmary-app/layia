# The LAYIA format

**English** | [日本語](../ja/layia.md)

This is the specification of format version 0. Version 0 is unfinished and may change in incompatible ways. It covers files, floors, rooms, and their shapes so far. [RFC 0002](../../rfcs/en/0002-goals-and-scope.md) lists what the first finished version will include.

If this document and its Japanese version disagree, this document is correct.

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT", and "MAY" are to be interpreted as described in BCP 14 (RFC 2119 and RFC 8174) when, and only when, they appear in all capitals.

## Example

```text
format: 0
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

floor B1 [Basement] {
  [Archive] at 0,0 16x8 .storage
}
```

## Files

- The file name ends with `.layia`.
- A file is encoded in UTF-8. A byte order mark at the start is ignored.
- A line ends with LF or CRLF.
- Control characters other than tab, LF, and the CR of a CRLF are errors. These are U+0000 to U+001F and U+007F.
- One file describes one building.

## Statements and blocks

A file is a list of statements. A statement is a property, a floor, a room, or one of the statements that start with a word such as `outline`, `add`, or `cut`.

- A statement ends at a line break, at `;`, at the `}` of the block it is in, or at the end of the file. A `;` can also be written before a line break or a `}`.
- A `;` with no statement before it is an error, as in `;;` or a line that starts with `;`. After the `}` of a block, another statement on the same line needs a `;` before it.
- A floor, a room, or an outline can have a block, which is a list of statements between `{` and `}`. The `{` is on the same line as the statement it belongs to. The block can be on one line or span several.
- An empty block means the same as no block.
- Blocks can be nested up to 64 deep. The block of a floor counts as the first.
- In the file and in every block, properties come before all other statements.
- Spaces and tabs separate the parts of a statement. Indentation, blank lines, and the number of spaces have no meaning.

These two rooms have the same contents:

```text
[Storage] at 12,0 4x8 { alt: "Staff only"; alias: "Stock room" }

[Storage] at 12,0 4x8 {
  alt: "Staff only"
  alias: "Stock room"
}
```

## Comments

`//` starts a comment that runs to the end of the line. It can follow a statement, a `{`, or a `}`. Inside a name or a string, `//` is ordinary text.

A comment also hides a `}` that comes after it on the same line.

## Names, strings, words, and numbers

| Part | How it is written | Example |
| --- | --- | --- |
| Name | Text between `[` and `]`, on one line. Spaces and tabs at both ends are removed. | `[Reading room]` |
| String | Text between two `"` or two `'`, on one line. Both mean the same. | `"Staff only"` |
| Word | A lowercase ASCII letter followed by lowercase ASCII letters, digits, and `-`. | `guest-room` |
| Number | Up to 9 digits, with an optional `-` before them and an optional fraction of up to 6 digits. There is no `+`, exponent, or extra leading zero. | `-1.5` |

In a name or a string, `\` followed by an ASCII punctuation character stands for that character. `\` followed by anything else is an error.

- In a name, `]` and `\` are written as `\]` and `\\`.
- In a string, the quotation mark that surrounds it and `\` are written with a `\` before them.
- In both, `{` is written as `\{`. A `{` without a `\` is reserved for placeholders and is an error.
- In a name, two dots in a row are written as `\.\.`. Two dots without a `\` are reserved for ranges and are an error.

`//`, `;`, and `}` need no `\` inside a name or a string.

Names, strings, and words are case-sensitive and are compared character by character, without Unicode normalization.

## Properties

A property is a key, a `:`, and a value. The key is a word. Numbers are written without quotation marks, and text is always a string.

| Key | Where | Value | Meaning |
| --- | --- | --- | --- |
| `format` | File | `0` | The format version. Required, and the first statement of the file. |
| `building` | File | String | The name of the building. |
| `unit` | File | String | The length of 1, as a number greater than 0 followed by `mm`, `cm`, `m`, `in`, or `ft`, such as `"1m"`. Without it, the file only gives proportions. |
| `alt` | Room | String | A description for people who cannot see the map. |
| `alias` | Room | One or more strings, separated by `,` | Other names to search for. |
| Starts with `x-` | File, floor, room | String or number | Information that the author defines. At least one character follows `x-`. |

- Any other key is an error, and so is a key in a place that the table does not list.
- The same key twice in one file header or one block is an error.
- A parser gives keys that start with `x-` to the program that uses it. This specification will never define such a key.
- A parser MUST report an error for a `format` that it does not support. It SHOULD NOT report other errors for that file, because the rules of the other version may differ.

## Floors

```text
floor LABEL [NAME] { ... }
```

- The label is what the building uses to tell its floors apart, such as `1`, `B1`, `M2`, or `G`. It consists of ASCII letters, digits, and `-`.
- Two floors in one file cannot have the same label.
- The name is what the map shows. Without a name, the map shows the label. An empty name is an error.
- Floors are written in the file, not inside other floors or rooms. A file can have no floors.

## Rooms

```text
[NAME] #ID at X,Y turn ANGLE SHAPE .KIND { ... }
```

The parts are always in this order. Another order is an error, and the message SHOULD show the right one.

| Part | Required | Meaning |
| --- | --- | --- |
| `[NAME]` | Yes | The name of the room. `[]` is a room without a name. Several rooms can have the same name. |
| `#ID` | No | A word that identifies the room. |
| `at X,Y` | Yes | The position of the room. X grows to the right, and Y grows downward. |
| `turn ANGLE` | No | Turns the room clockwise around its position. The angle is a number followed by `deg`, such as `30deg`. |
| `SHAPE` | No | One of the shapes below. Without a shape, the room is a point, such as an entrance. A point cannot have `turn`. |
| `.KIND` | No | A word for the kind of room. A room can have several different kinds, each with its own `.`. |

- There is no space around the `,` or the `x`, or after the `#` or the `.`.
- Rooms are written in the block of a floor or of another room. The block of a point can only contain properties.
- X and Y count from the origin of the floor. In the block of a room, they count from the position of that room. If the room is turned, everything in its block turns with it.
- The same ID cannot be used twice on one floor, including the rooms inside other rooms. The same ID on several floors stands for one thing that continues across them, such as a staircase.
- Any word can be a kind. An unknown kind is not an error.

## Shapes

| Shape | Meaning |
| --- | --- |
| `8x6` | A rectangle, 8 wide and 6 high. Both numbers are greater than 0. |
| `8x6 round` | The circle or ellipse that fits in that rectangle. |
| `shape 0,0 6,0 6,4 0,4` | A polygon with these points. A straight line joins the last point to the first. |
| `shape 0,0 6,0 ~8,2 6,4 0,4` | The same, with an arc. A point with `~` is not a corner. The points before and after it are joined by an arc that passes through it. |

The position of a rectangle is its top left corner. A circle and an ellipse have the position of the rectangle that they fit in. The points of a polygon count from the position, so moving a room does not change them.

For a polygon:

- There are at least three points, counting those with `~`. They are not all on one line.
- Two neighboring points are different. The first and the last point are neighbors too, so the first point is not repeated at the end.
- The first point has no `~`, and two points with `~` are not neighbors.
- The last point can have `~`. The arc then ends at the first point.
- A point with `~` is not on the straight line through the points before and after it.
- The arc is the part of the circle through the three points that contains the point with `~`.
- If sides cross each other, a place is inside when a line from it to the outside crosses the sides an odd number of times.

Distances smaller than 0.000001 count as zero in these rules.

## Adding and cutting

```text
[Reception] at 11,1 3x2 .counter {
  add at 0,2 1x2
}
[Gallery] at 28,13 10x9 .hall {
  cut at 4,3 2x2 round  // a pillar
}
```

In the block of a room, `add` joins a shape to the room and `cut` removes one. Both are followed by `at X,Y`, an optional `turn ANGLE`, and a shape, in this order. The position counts from the position of the room.

- The room is everything inside its own shape or an `add`, and not inside a `cut`. The order of the statements does not matter.
- An `add` does not have to touch the room. One room can consist of two separate places.
- `add` and `cut` have no name, ID, kind, or block.
- A point has no `add` or `cut`.

## Outlines

```text
floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
  outline at 40,4 10x16
}
```

An `outline` in the block of a floor gives the shape of the floor itself. It is optional. It is written like an `add`, and its block can contain `add` and `cut` but nothing else. The floor is everything inside at least one of its outlines. A `cut` only removes a shape from the outline that it is in.

## Errors

Anything that does not follow this specification is an error. A parser MUST report an error with the number of the line it is on, counted from 1, and MUST NOT present the file as valid. It MAY report more than one error.

| Mistake | Line to report |
| --- | --- |
| Missing `format` | The first statement, or line 1 if there is none |
| A block that is never closed | The line of its `{`. If there are several, the innermost one |
| A name or string that is not closed on its line | The line where it starts |
| A key, label, ID, or kind that is used twice | The line of the second one |
| Anything else | The line where the mistake is |

The wording of messages is not specified.

## Canonical style

A file can be written in any style that the rules above allow. A formatter SHOULD produce this one, so that files look the same everywhere:

- Each statement is on its own line, indented by two spaces for each block around it.
- A block that contains one statement is on one line: `{ alt: "Staff only" }`. If the block contains more statements or a comment, or if its only statement has a block of its own, it takes several lines. The length of the line makes no difference. An empty block is removed.
- The `;` at the end of a line is removed.
- Strings use `"`. A string that contains `"` but not `'` uses `'` instead, so that it needs no `\`.
- A `\` that is not needed is removed.
- Parts of a statement are separated by one space. There is one space after `:` and after the `,` between strings, and two spaces before a comment that follows something else on the line.
- Comments and single blank lines stay. Several blank lines in a row become one.

## Conformance tests

[`tests/`](../../tests) contains pairs of files with the same name. The `.layia` file is the input, and the `.json` file is the expected outcome. Each input that has an error has only one.

- `{ "error": { "line": 4 } }` means that the parser reports an error on that line.
- `{ "result": ... }` means that the file is valid and has these contents. The shape of this JSON is only for the tests. A parser can offer its results in any form.

In a result, a key that is missing means that the file does not say anything about it.

| Key | Where | Value |
| --- | --- | --- |
| `building` | File | The name of the building |
| `unit` | File | The length of 1, in meters |
| `floors` | File | The floors, in the order of the file |
| `label`, `name` | Floor | The label, and the name if there is one |
| `outlines` | Floor | The outlines, in the order of the file. Each has `parts` and `cuts` |
| `rooms` | Floor, room | The rooms, in the order of the file |
| `name` | Room | The name. It is `""` for a room without a name |
| `id`, `kinds`, `alt`, `alias` | Room | A string, a list, a string, and a list |
| `at` | Room | The position, counted from the origin of the floor |
| `parts` | Room, outline | The paths of its own shape and of each `add`, in the order of the file. A point has no `parts` |
| `cuts` | Room, outline | The paths of each `cut`, in the order of the file |
| `custom` | File, floor, room | The keys that start with `x-`, and their values |

A path is a list that starts with a point. Each item after it is the end of the next side: a point for a straight line, or an object for an arc. Positions count from the origin of the floor, after every `turn`.

- The path of a rectangle starts at the top left corner and goes clockwise, as seen before any `turn`.
- The path of a circle or an ellipse starts at the top, as seen before any `turn`, and consists of two arcs clockwise.
- The path of a polygon has the points in the order of the file. If the last side is a straight line, it is left out.
- An arc is `{ "arc": [RX, RY], "turn": ANGLE, "clockwise": BOOLEAN, "to": [X, Y] }`. RX and RY are the radii of its ellipse, and ANGLE is how far the ellipse is turned, in degrees, by all the turns around it. An arc longer than half of its circle is split into two equal arcs, so that every arc in a result is at most half a circle or ellipse.

Numbers in a result are correct if they differ from the expected ones by less than 0.000001.

## Grammar

This grammar uses ABNF (RFC 5234, with the case-sensitive strings of RFC 7405). The characters are Unicode code points. The rules above add conditions that the grammar does not express, such as where a key can be used.

```abnf
file       = [%xFEFF] statements [comment]
statements = gap [statement *(separator gap statement) [*WSP ";"] gap]
separator  = *WSP (";" / [comment] newline)
gap        = *(WSP / [comment] newline)
comment    = "//" *(WSP / %x21-7E / non-ascii)
newline    = LF / CRLF

statement  = property / floor / outline / room / piece
property   = word ":" *WSP (number / string *(*WSP "," *WSP string))
floor      = %s"floor" 1*WSP label [1*WSP name] [*WSP block]
outline    = %s"outline" 1*WSP place 1*WSP shape [*WSP block]
piece      = (%s"add" / %s"cut") 1*WSP place 1*WSP shape
room       = name [1*WSP "#" word] 1*WSP place [1*WSP shape]
             *(1*WSP "." word) [*WSP block]
place      = %s"at" 1*WSP point [1*WSP %s"turn" 1*WSP angle]
shape      = number %s"x" number [1*WSP %s"round"]
           / %s"shape" 1*WSP point 2*(1*WSP ["~"] point)
point      = number "," number
angle      = number %s"deg"
block      = "{" statements "}"

name       = "[" *(name-char / escape) "]"
name-char  = WSP / %x21-5B / %x5E-7A / %x7C-7E / non-ascii
string     = DQUOTE *("'" / text-char / escape) DQUOTE
           / "'" *(DQUOTE / text-char / escape) "'"
text-char  = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C-7E / non-ascii
escape     = "\" (%x21-2F / %x3A-40 / %x5B-60 / %x7B-7E)

word       = lower *(lower / DIGIT / "-")
lower      = %x61-7A
label      = 1*(ALPHA / DIGIT / "-")
number     = ["-"] ("0" / %x31-39 *8DIGIT) ["." 1*6DIGIT]
non-ascii  = %x80-D7FF / %xE000-10FFFF
```
