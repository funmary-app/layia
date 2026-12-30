# The Layia format

**English** | [日本語](../ja/layia.md)

This is the specification of Layia. Until version 1.0.0 of the `layia` package, it may change in incompatible ways. [Changes to the format](#changes-to-the-format) says how it changes after that.

If this document and its Japanese version disagree, this document is correct.

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT", and "MAY" are to be interpreted as described in BCP 14 (RFC 2119 and RFC 8174) when, and only when, they appear in all capitals.

## Example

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

floor B1 [Basement] { [Archive] at 0,0 16x8 .storage }
```

## Files

- The file name ends with `.layia`.
- A file is encoded in UTF-8. A byte order mark at the start is ignored. Bytes that are not valid UTF-8 are an error on the line of the first one.
- A line ends with LF or CRLF.
- Control characters other than tab, LF, and the CR of a CRLF are errors. These are U+0000 to U+001F and U+007F to U+009F.
- U+2028, U+2029, U+FFFE, U+FFFF, and a U+FEFF that is not at the start of the file are errors too. Some editors start a new line at the first two, and the others cannot be seen.
- One file describes one building. The contents of its floors can be in [files of their own](#one-file-for-each-floor).

## Statements and blocks

A file is a list of statements. A statement is a property, a floor, a room, or one of the statements that start with a word such as `outline`, `cut`, `row`, `route`, or `style`.

- A statement ends at a line break, at `;`, at the `}` of the block it is in, or at the end of the file. A `;` can also be written before a line break or a `}`.
- A `;` with no statement before it is an error, as in `;;` or a line that starts with `;`. After the `}` of a block, another statement on the same line needs a `;` before it.
- A floor, a room, an outline, a door, a window, a run, or a route can have a block, which is a list of statements between `{` and `}`. The `{` is on the same line as the statement it belongs to. The block can be on one line or span several.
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

The CSS of a [`style`](#styles) has its own comments, strings, and braces.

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
- In both, `{` is written as `\{`. A `{` without a `\` can only be part of [`{floor}`](#several-floors-with-the-same-plan) or [`{wrap}`](#places-where-a-name-can-wrap), and is an error anywhere else.
- In a name, two dots in a row are written as `\.\.`. Two dots without a `\` form a [range](#ranges), and are an error anywhere else.

`//`, `;`, and `}` need no `\` inside a name or a string.

Programs can calculate with 64-bit floating-point numbers (IEEE 754). `-0` means the same as `0`.

Names, strings, and words are case-sensitive and are compared character by character, without Unicode normalization.

### Places where a name can wrap

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

`{wrap}` marks a place where a line of the name can end. It is not a part of the name, so this room is called 心理学実験室.

- It can be written in the name of a floor, a room, or a route, and in its translations with `name-LANGUAGE`. Anywhere else, it is an error.
- There has to be something other than spaces and tabs before the first `{wrap}`, after the last one, and between two of them.
- A name can stay on one line. If a program breaks a name that has a `{wrap}` into lines, it SHOULD only do so at these places, and it leaves out the spaces at both ends of each line.
- Without a `{wrap}`, the program decides where a line ends.
- In a [range](#ranges), `{wrap}` is ordinary text, so it has to be in both ends.

## Properties

A property is a key, a `:`, and a value. The key is a word. Numbers are written without quotation marks, and text is always a string.

| Key | Where | Value | Meaning |
| --- | --- | --- | --- |
| `building` | File | String | The name of the building. |
| `language` | File | String | The language of the names and descriptions, such as `"en"`. See [Languages](#languages). |
| `building-LANGUAGE` | File | String | The name of the building in another language. |
| `name-LANGUAGE` | Floor, room, route | String | The name in another language. |
| `alt-LANGUAGE` | Room, door, window, route | String | The `alt` in another language. |
| `unit` | File | String | The length of 1, as a number greater than 0 followed by `mm`, `cm`, `m`, `in`, or `ft`, such as `"1m"`. Without it, the file only gives proportions. |
| `level` | Floor | Number | The place of the floor in the vertical order. See [Floors](#floors). |
| `alt` | Room, door, window, route | String | A description for people who cannot see the map. |
| `alias` | Room | One or more strings, separated by `,` | Other names to search for. |
| `allow` | Room, outline, door, window, route | One or more strings, separated by `,` | The codes of warnings that are intended. See [Intended warnings](#intended-warnings). |
| `pass` | Room, door | `"none"`, `"up"`, `"down"`, `"in"`, or `"out"`. A room can have both `"up"` and `"down"`, separated by `,` | Where people can and cannot go. See [Where people can go](#where-people-can-go). |
| `link` | Room | A path and an optional stop | Where the room continues in another building. See [Links to other buildings](#links-to-other-buildings). |
| Starts with `x-` | File, floor, room, door, window, route | String or number | Information that the author defines. At least one character follows `x-`. |

- Any other key is an error, and so is a key in a place that the table does not list.
- `building`, `alt`, `alias`, and translations cannot be empty or contain only spaces and tabs.
- The same key twice in one file header or one block is an error.
- The same string twice in one `alias` or one `allow` is an error. The strings are compared after every `\` and [`{floor}`](#several-floors-with-the-same-plan) is replaced.
- [Extensions](#extensions) explains the keys that start with `x-`.

## Floors

```text
floor LABEL [NAME] { ... }

floor M2 [Mezzanine] { level: 1.5 }
```

- The label is what the building uses to tell its floors apart, such as `1`, `B1`, `M2`, or `G`. It consists of ASCII letters, digits, and `-`.
- Two floors in one file cannot have the same label, or labels that differ only in uppercase and lowercase, such as `G` and `g`. On many computers, the names of their files would be the same. Everywhere else, the label is written exactly as in the `floor` statement.
- The name is what the map shows. Without a name, the map shows the label. An empty name is an error.
- Floors are written in the file, not inside other floors or rooms. A file can have no floors.
- All floors have the same origin. A place with the same X and Y on two floors is at the same spot of the building.

### Order of the floors

`level` says where a floor is between the others. A higher floor has a larger number. The number is not a height in meters, and it can be a fraction.

- A label that consists of 1 to 9 digits needs no `level`. Its level is that number. With a `B` or `-` before the digits, the number is negative: `3` is 3, and `B1` is -1.
- Any other label, such as `G` or `M2`, needs a `level`.
- A `level` that is written always replaces the one from the label.
- Two floors can have the same level, for example in two wings.
- The order of the floors in the file has no meaning.

### Several floors with the same plan

```text
floor 3,5..7 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Stairs] #stairs at 24,0 2x5 .stairs { pass: "up", "down" }
}
```

A list of labels stands for several floors with the same name and block. This example creates the floors 3, 5, 6, and 7.

- The labels are separated by `,` without spaces. `5..7` is a [range](#ranges).
- In a name or a string, `{floor}` stands for the label of the floor. It also works in the name of the floor itself, and in a floor that is written alone. Outside a floor it is an error.
- `\{floor}` is the text `{floor}`.
- `{floor}` is ordinary text for a range. The example creates `[301]` to `[308]` on floor 3, because both ends start with the same text `{floor}`.
- The block of several floors cannot have a `level`, so each of their labels has to be one that needs none.
- An ID in the block is on every one of the floors, so it stands for one thing that continues across them.

### One file for each floor

```text
building: "Museum"

floor 1 [Entrance] from "1.layia"
floor 2 from "2.layia"
```

With `from`, the contents of a floor are in a file of their own, the **floor file**. This one is `1.layia`:

```text
[Lobby] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

- After `from` comes a [path](#paths) as a string. A floor with `from` has no block.
- The floor file means the same as the block of a `floor` statement with these contents. It can start with `level` or `name-en`, but contains no `building`, `floor`, `route`, or [`style from`](#styles). An empty file is an empty block.
- The label and the name of the floor are in the file of the building.
- If one statement lists several floors, they share the plan in the file. With [`{floor}`](#several-floors-with-the-same-plan) in the path, each of them has a file of its own: `floor 1..5 from "{floor}.layia"`.
- Some floors of a building can have a file while others have a block. Several `floor` statements can use the same file.

A parser reads the file of the building first and then the floor files. It MUST have a way to read them, or to be given their contents by the program that uses it. If a floor file is missing, the `floor` statement is an error.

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
- Rooms are written in the block of a floor or of another room, either one by one or in a [run](#runs-of-rooms). The block of a point can only contain properties.
- X and Y count from the origin of the floor. In the block of a room, they count from the position of that room. If the room is turned, everything in its block turns with it.
- The same ID cannot be used twice on one floor, including the rooms inside other rooms. The same ID on several floors stands for one thing that continues across them, such as a staircase.
- Any word can be a kind. An unknown kind is not an error. The exceptions are `layia` and words that start with `layia-`, which are the [classes of a drawing](#what-the-css-applies-to).

## Shapes

| Shape | Meaning |
| --- | --- |
| `8x6` | A rectangle, 8 wide and 6 high. Both numbers are greater than 0. |
| `8x6 round` | The circle or ellipse that fits in that rectangle. |
| `shape 0,0 6,0 6,4 0,4` | A polygon with these points. A straight line joins the last point to the first. |
| `shape 0,0 6,0 ~8,2 6,4 0,4` | The same, with an arc. A point with `~` is not a corner. The points before and after it are joined by an arc that passes through it. |
| `shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6` | The same, with a [curve](#curves). Several points with `~` in a row make a smooth curve that passes through all of them. |
| `shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7` | A curve around the whole shape. No point is a corner. |

The position of a rectangle is its top left corner. A circle and an ellipse have the position of the rectangle that they fit in. The points of a polygon count from the position, so moving a room does not change them.

For a polygon:

- There are at least three points, counting those with `~`. They are not all on one line.
- Two neighboring points are different. The first and the last point are neighbors too, so the first point is not repeated at the end.
- If the shape has a corner, the first point is one. It has no `~`.
- The last point can have `~`. The arc or curve then ends at the first point.
- A single point with `~` between two corners is not on the straight line through them.
- The arc is the part of the circle through the three points that contains the point with `~`.
- If sides cross each other, a place is inside when a line from it to the outside crosses the sides an odd number of times.

Distances smaller than 0.000001 count as zero in these rules.

### Curves

Two or more points with `~` in a row make a curve, together with the corner before them and the corner after them. If all points of a shape have `~`, the curve is closed, and the first point follows the last.

- The points of a curve are not all on one line.
- Each point with `~` lies between its neighbors: in the triangle of the three points, the angles at both neighbors are less than 90 degrees. Otherwise the curve turns too sharply, which is an error. The message SHOULD say at which point.

A program that draws a shape can take the curve from the results, where it consists of arcs. The arcs are found like this:

1. At a point with `~`, the curve has the direction of the circle through this point and its neighbors, or of the line if they are on one.
2. At a corner, the curve has the direction of the circle through the corner and the two nearest points of the curve, or of the line if they are on one.
3. Between two neighboring points P and Q, the curve consists of two arcs that meet at `M = (P + Q + D * (p - q)) / 2`. Here p and q are the directions at P and Q as vectors of length 1, and D is the positive number for which the distance between `P + D * p` and `Q - D * q` is `2 * D`.
4. The first arc leaves P in the direction p and ends at M. The second arc starts at M and reaches Q in the direction q. If the direction is that of the line to M, the arc is a straight side.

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

An `outline` in the block of a floor gives the shape of the floor itself. It is optional. It is written like an `add`, and its block can contain `allow`, `add`, and `cut` but nothing else. The floor is everything inside at least one of its outlines. A `cut` only removes a shape from the outline that it is in.

## Elevations

```text
[Stage] at 3,1 6x4 { elevation 0.6 }
[Ramp] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

`elevation` in the block of a room says how high the floor of the room is, compared with the floor of the building that it is on. It has the same unit as positions. A negative number is below that floor.

- With only a number, the whole room has this elevation.
- With places, the elevation changes evenly from each place to the next, along a straight line. After the second place, more can follow with `to`, for example for a ramp with a landing: `elevation 0 at 1,7 to 0.5 at 1,1 to 0.5 at 3,1 to 1 at 3,7`.
- Every other place in the room has the elevation of the nearest place on these lines. So a ramp with two places is level from side to side, and level before its first and after its last place. If several places on the lines are equally near, the first one counts.
- The places count from the position of the room and turn with it. They can be outside the room. Two neighboring places are different.
- A room has at most one `elevation`. A point and a floor have none.
- A room without `elevation` has the elevation of the room whose block it is in, at the same place. If it is not in the block of a room, its elevation is 0.

The distance between two floors is not part of a file. If a ramp is on several floors, its elevation on each of them counts from that floor.

## Places for names

```text
[Delta vista] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

`name` in the block of a room gives a rectangle for the name of the room. The position is counted from the position of the room, and the rectangle turns with the room.

- A program that writes the name on the map SHOULD keep it inside this rectangle. It chooses the size of the text and the number of lines.
- Without `name`, the program chooses the place.
- The rectangle can be partly or completely outside of the room. It does not change the shape of the room.
- A room has at most one `name`. A room without a name, a point, and a floor have none.
- `name` has no `turn`, `round`, kind, or block.

## Doors and windows

```text
floor 1 {
  outline at 0,0 12x8
  row at 0,0 each 3x4 .guest-room {
    [101..104] { door at 1,4 }
  }
  [Lounge] at 8,4 4x4 .hall {
    door at 0,2 to 0,3 .wide { alt: "Opens by itself" }
    window at 1,4 to 3,4
  }
  door at 0,6 .entrance
}
```

```text
door at X,Y to X,Y .KIND { ... }
window at X,Y to X,Y .KIND { ... }
```

A `door` is a place in a wall where people can go through, with or without a door in it. A `window` is one where they can only look through. Both are written in the block of a floor or a room.

- The parts are always in this order. Only `at` is required.
- `at` is the position of the door or window. With `to`, it extends from the first position to the second in a straight line. Both count from the same place, like the position of a room in that block. They are different.
- A door or window can have several different kinds, like a room. Its block contains only properties.
- A door or window has no name, ID, `turn`, or shape.

### What a door connects

A door connects the places on its two sides. The file does not name them, because they follow from the positions. The same rules say what is on the sides of a window.

There are three sorts of places: a room that is not a point, the part of the floor that is in no room, and the outside. A place inside several rooms, one in the block of the other, belongs to the innermost one.

Positions on slanted and round walls are rounded, so a door does not have to be exactly on the wall. Each room is compared with a small square around the middle of the door. The sides of the square are horizontal and vertical. They are 2% as long as the shorter side of the smallest rectangle around the whole shape of that room, including every `add`, with horizontal and vertical sides. A part of the square only counts if it is more than 0.1% of the square.

1. A room is on a side of the door if a part of its square is inside the room, but not inside any of the rooms directly in its block.
2. If there are two such rooms or more, the door connects them.
3. If there is one, and a part of its square is not inside it, the door connects this room with the floor around it. If the floor has outlines and no such part is inside any of them, it connects the room with the outside instead.
4. If there is none, the door can be on the edge of the floor. The square then belongs to the smallest rectangle around all outlines. If a part of it is inside an outline and another part is not inside any, the door connects the floor with the outside.
5. In all other cases, the door is not on a wall and connects nothing.

- The outside only exists on a floor with an outline.
- Everything on a floor that is in no room counts as one place, even if it consists of separate parts. A corridor that has to be told apart from others is written as a room.

Close to the limits of 2% and 0.1%, programs can disagree, because they may calculate arcs in different ways.

## Runs of rooms

```text
row at 0,0 each 3x5 .guest-room {
  [101..108]
  skip to 30
  [109] 4x5 .suite { alt: "Corner suite" }
}
```

A run places rooms one after another, so that they need no positions of their own. There are three kinds. All of them are written in the block of a floor or a room, but not in another run.

| Run | Places the rooms |
| --- | --- |
| `row at X,Y each SIZE .KIND { ... }` | From left to right. The top left corner of the first room is at X,Y. |
| `column at X,Y each SIZE .KIND { ... }` | From top to bottom. The top left corner of the first room is at X,Y. |
| `ring at X,Y WIDTHxHEIGHT inner WIDTHxHEIGHT each ANGLE .KIND { ... }` | Clockwise in a ring, starting at the top |

The parts are always in this order. Only `at` is required, and the size of a `ring`. The block contains only rooms and `skip`.

A room in a run is written as `[NAME] #ID SIZE .KIND { ... }`:

- SIZE is `3x5` or `3x5 round`, as in [Shapes](#shapes). In a ring, it is an angle greater than 0 instead, such as `30deg`.
- Without a size, the room has the size after `each`. One of the two is required.
- Without a kind, the room has the kinds of the run. If the room has any kind, it does not get the ones of the run.
- Several names can be written before the other parts, as in `[A] [B] 3x4 .office`. Each of them is a room, and all of them have the same size, kinds, and block. An ID can only be written after a single name.
- The position of a room is the top left corner of its rectangle, and the position of the ring for a room in a ring. Positions in its block count from there.

The rooms of a run belong to the floor or room whose block contains the run, in the order of the file. The run itself is not part of the result.

### Leaving a space

`skip to` moves the place where the next room starts.

- In a `row` it is followed by an X, and in a `column` by a Y. Both count like the position of the run itself, not from the start of the run.
- In a `ring` it is followed by an angle, counted clockwise from the top and at most `360deg`.
- It cannot go back to a place before the start of the run or before the end of the last room.
- It has no block.

### Rings

```text
ring at 0,0 40x40 inner 20x20 each 30deg .shop {
  [Tickets]
  skip to 90deg
  [Books] [Coffee] 45deg
}
```

- The first size is the rectangle that the outer circle or ellipse fits in. `at` is the top left corner of this rectangle.
- `inner` is the size of the hole, which has the same center. It is greater than 0 and smaller than the first size in both directions. Without `inner`, the rooms reach the center.
- The rooms together, including the spaces between them, cover at most `360deg`.
- In an ellipse, angles are measured on a circle that is then stretched to the size of the ring. The point at an angle A is `X = CX + RX * sin A`, `Y = CY - RY * cos A`, where CX,CY is the center and RX and RY are half of the width and the height.

### Ranges

In a run, `[101..108]` stands for the eight names `[101]` to `[108]`. In the labels of a floor, `5..7` stands for `5,6,7`.

- Both ends consist of the same text followed by 1 to 9 digits, as in `[Room A-1..Room A-12]`. The text can be empty. It is compared as it is written, before any `\` is removed.
- If the first number is larger, the names count down.
- If a number has extra zeros at the start, as in `[E01..E12]`, both ends need the same number of digits, and every number in the range gets that many.
- There is no space next to the `..`.

## Routes

```text
floor 1 {
  [Lobby] #lobby at 0,0 8x6 {
    door at 8,3
  }
  [Escalator] #escalator at 8,0 2x6 { pass: "up" }
}
floor 2 {
  [Escalator] #escalator at 8,0 2x6 {
    pass: "up"
    door at 0,3
  }
  [Room A] #room-a at 0,0 8x6
}

route [Highlights] 1#lobby 2#escalator #room-a .tour { alt: "Takes about 40 minutes" }
```

Which ways lead from one place to another follows from the rooms, the doors, and `pass`. A program can find a way by itself, for example from the entrance to a room that a visitor is looking for. With `route`, the author can also recommend one, such as the order in which to see an exhibition.

### Ways through the building

A way goes from place to place. The places are the ones in [What a door connects](#what-a-door-connects), and also points. A way can go

- through a door, between the places that it connects;
- between a room that no door is on a side of and the place around it, which is the room or the floor whose block it is written in;
- between a point and each place that it is in or next to;
- between two rooms or points with the same ID on different floors, in the directions that both have in [`pass`](#where-people-can-go). A way goes to the nearest floor in that direction where the ID has `"up"` or `"down"`. If two floors have the same level, the one that comes first in the file counts as the lower one.

The same ID alone does not connect two floors. A corridor that has one ID on every floor does not lead through the ceiling.

A way that comes to a point from a place on the same floor cannot go on to another place on that floor.

The place that a point is in or next to is found in the same way as [the sides of a door](#what-a-door-connects), with two differences. If its square is completely inside one room, it is in that room. If no room is on a side of it and it is not on the edge of the floor, it is in the floor, or outside if the floor has outlines and it is inside none of them.

This specification does not say which way is the best one.

### Where people can go

`pass` in the block of a door limits where a way can go. In the block of a room, it also says that the room leads to other floors.

| Value | Where | Meaning |
| --- | --- | --- |
| `"none"` | Door | No way goes through the door. |
| `"in"` | Door | A way only goes through the door into the room whose block it is in. In the block of a floor, it only goes from the outside to other places. |
| `"out"` | Door | The same in the other direction. |
| `"none"` | Room | A way can start or end in the room, but not go through it. |
| `"up"` | Room | The room leads up to the room with the same ID on a higher floor, as an escalator does. That room needs `"up"` too. |
| `"down"` | Room | The same in the other direction. |

- Stairs and elevators lead in both directions, so they have `pass: "up", "down"`. The order does not matter.
- Any other value is an error, and so is a value in a place that the table does not list. Only `"up"` and `"down"` can be written together, and writing one of them twice is an error.
- A door with `pass: "none"` still counts as a door of its room, so the room is not open to the place around it.
- On a floor where an elevator does not stop, leave out its `pass`. A way then goes past that floor.
- An open space above a hall can have the same ID as the hall. Without `pass`, no way leads through the air to the floor above.

### Recommended routes

```text
route [NAME] FLOOR#ID FLOOR#ID ... .KIND { ... }
```

A `route` is written in the file, not inside a floor. It can come before the floors that it mentions.

- The parts are always in this order. The name and at least two stops are required. An empty name is an error, but several routes can have the same name.
- A stop is the label of a floor, `#`, and the ID of a room or a point on that floor, without spaces. Without the label, as in `#cafe`, the stop is on the same floor as the one before it. The first stop needs a label.
- A stop that does not exist is an error. The same stop twice in a row is an error too, but a route can come back to a stop later.
- A route can have several different kinds. Its block contains only properties.
- A route does not say how to get from one stop to the next. That follows from the [ways through the building](#ways-through-the-building).

## Languages

```text
language: "ja"
building: "本部棟"
building-en: "Main Building"
floor 1 [1階] {
  name-en: "First floor"
  [図書館] at 0,0 4x3 {
    name-en: "Library"
    name-zh-hant: "圖書館"
  }
}
```

`language` in the file header says in which language the names and descriptions in the file are. Names and descriptions in other languages have keys that end with a language tag:

- `building-en` in the file header is the name of the building in English.
- `name-en` in the block of a floor, a room, or a route is its name in English.
- `alt-en` is its `alt` in English. It can be used wherever `alt` can.

These rules apply:

- A language tag has the form of [BCP 47](https://www.rfc-editor.org/info/bcp47), such as `en`, `zh-hant`, or `pt-br`, and is written in lowercase: two or three letters, then any number of parts that start with `-` and have one to eight letters and digits. A parser does not check whether the language exists.
- A translation needs the text that it translates, so `name-en` is an error for a room with an empty name or a floor without one, and `alt-en` is an error without `alt`.
- A translation into the language of the file is an error. It is also an error if a translation is empty or contains only spaces and tabs.
- `{floor}` works as in other strings, and [`{wrap}`](#places-where-a-name-can-wrap) in `name-en` as in the name itself.
- If a text is not available in the language that a person wants, a program SHOULD look for a translation with a shorter tag, such as `pt` for `pt-br`, and otherwise use the text without a tag.

`alias` has no translations. It can contain words in any language.

## Links to other buildings

```text
floor 2 {
  [Bridge to the main building] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

A file describes one building, but a bridge or a tunnel can lead to another one. `link` in the block of a room says that the room continues there. A point can have a `link` too, for example where two buildings touch.

- The string is the path of the `.layia` file of the other building, even if its floors have files of their own.
- After it, a stop as in a [route](#recommended-routes) can say which room it is. Without the label, as in `#bridge`, the room is on the floor with the same label as this one.
- A program that has both files can continue a [way](#ways-through-the-building) from this room to that one. The other direction needs a `link` in the other file, which SHOULD be there unless people cannot go back.
- A parser does not open the other file. A `link` to a file or a room that does not exist is not an error.
- The two files have nothing else in common. Their positions, floor labels, levels, and units can differ.

### Paths

A path is relative to the file that it is written in. It consists of the names of folders and the name of the file, separated by `/`, as in `"north/main.layia"`.

- The name of the file ends with `.layia`, or with `.css` in a [`style`](#styles), and has at least one character before that.
- `..` stands for the folder above. It can only be used at the start, as in `"../../main.layia"`. `.` cannot be used as a folder.
- A path has no empty part, so it does not start with `/`. It does not contain a tab or any of `\ : ? # % * < > | "`, and the name of a folder does not end with a space or `.`. This rules out addresses of websites, the names of drives, and characters that Windows does not allow in names.
- Uppercase and lowercase letters are written as in the names of the folders and the file. A different case only works on some computers.
- A program that opens files SHOULD NOT follow a path out of the folder that its user chose.

## Styles

```text
building: "Example Library"

floor 1 { [Lobby] #lobby at 0,0 12x8 .hall }

style from "library.css"
style {
  .hall { fill: #cfe3f5 }
  #lobby { stroke: crimson }
}
```

A `style` contains CSS for programs that draw the map, or names a file with it. It only changes how the map looks. Without it, everything else in the file means the same.

- A `style` is written in the file, in the block of a floor, or in the block of a room. This decides [what it applies to](#styles-in-blocks). It can come before or after the other statements there, but not before a property.
- After `from` comes the [path](#paths) of a CSS file as a string. A program MUST NOT use a CSS file that no `style` names, even if it is in the same folder.
- The text between `{` and `}` is CSS, not Layia. A comment is written as `/* ... */`, and `;` and `//` mean what they mean in CSS. A `style` has either `from` or braces.
- The `{` is closed by the first `}` that is not escaped with a `\` and is not in a string, a comment, or another pair of braces of the CSS.
- A string or a comment in the CSS that is not closed is an error, and a string can only continue on the next line after a `\`. A parser does not look for other mistakes in the CSS.
- An address in `url()` that contains a quotation mark, a brace, or `/*` is written in quotation marks. Without them, these characters mean the same as everywhere else in the CSS.
- A file or a block can have several `style` statements. Each of them is a style sheet of its own, like several `<style>` elements of a web page. They apply in the order of the file, so a later one can replace what an earlier one says.
- A parser does not need the CSS files. A `style` with a file that does not exist is not an error, but a program that draws the map SHOULD report it.

### What the CSS applies to

A program that uses the CSS SHOULD draw SVG, or something with the same CSS properties, and give its elements these classes and IDs:

| Selector | Element |
| --- | --- |
| `.KIND`, such as `.hall` | Every room, door, and window of this kind |
| `#ID`, such as `#lobby` | The room with this ID |
| `.layia` | The whole drawing |
| `.layia-outline` | The shape of the floor |
| `.layia-room` | Every room that is not a point |
| `.layia-point` | Every point |
| `.layia-door`, `.layia-window` | Every door, every window |
| `.layia-name` | The name of a room or a point |

The program's own style sheet SHOULD take its colors from these variables on `.layia`, so that `.layia { --layia-room: white }` changes all rooms at once:

| Variable | Color |
| --- | --- |
| `--layia-background` | Behind the map |
| `--layia-floor` | The floor, inside its outline |
| `--layia-room` | The rooms |
| `--layia-wall` | The lines around the floor and the rooms |
| `--layia-door`, `--layia-window` | The doors, the windows |
| `--layia-point` | The points |
| `--layia-text` | The names |

The CSS comes after the program's own style sheet, so that it wins with the same specificity. A program can let its user replace the CSS or turn it off.

### Styles in blocks

```text
floor 1 {
  [Hall] at 0,0 10x9 .hall {
    door at 10,4
    style { .layia-room { fill: #fbe6cd } }  // only this room
  }
  [Garden] at 10,0 6x9 .garden
  style { .garden { fill: #dfeed8 } }  // only this floor
}
```

- A `style` in the block of a floor only applies to the drawing of this floor. If several floors share the block, it applies to each of them.
- A `style` in the block of a room only applies to this room and everything in its block: its shape and name, its doors and windows, and the rooms inside, with everything in theirs. If several rooms share the block, it applies to each of them. A point can have a `style` too.
- With the same specificity, a `style` of a floor wins over one of the file, and a `style` of a room wins over both. Among rooms, the one of the inner room wins. In the same block, the later one wins.
- The selectors in the block of a room mean the same as in a rule `@scope` of CSS whose root contains the room. So `.layia-room` stands for the room itself and for the rooms inside, and rules that CSS does not allow in `@scope`, such as `@import`, have no effect.
- In the block of a floor, `style from "{floor}.css"` names a file for [each of the floors](#several-floors-with-the-same-plan) that share it.
- A floor file can contain CSS in braces, but no `style from`. This way, the file of the building is enough to know all other files.

### CSS from other people

CSS can load images and other files from the network, and CSS inside a web page also changes the rest of the page. A program that draws maps from people it does not trust SHOULD prevent both.

## Limits

A file can contain 100,000 statements, counted as if every room of a run and every floor had its own statement with its own block. The contents of floor files count as well. A file with more is an error on the line where the number is exceeded.

A parser MAY also report an error for a file that would need too much time or memory for another reason, such as a very long name that is repeated by a range.

## Errors

Anything that does not follow this specification is an error. A parser MUST report an error with the number of the line it is on, counted from 1, and MUST NOT present the file as valid. If the line is in a floor file, it MUST also say in which one. It MAY report more than one error.

| Mistake | Line to report |
| --- | --- |
| A block or the CSS of a `style` that is never closed | The line of its `{`. If there are several, the innermost one |
| A name or string that is not closed on its line | The line where it starts. For a string in CSS that continues with a `\`, the last line of the string |
| A comment in CSS that is never closed | The line where it starts |
| A key, label, ID, or kind that is used twice | The line of the second one |
| A floor file that is missing, or a floor file without a `level` that the floor needs | The `floor` statement |
| Anything else | The line where the mistake is |

The wording of messages is not specified.

## Warnings

A warning is about something that is valid but probably a mistake. It has one of these codes, and the number of a line, with the floor file if the line is in one:

| Code | Condition | Line |
| --- | --- | --- |
| `rooms-overlap` | Two rooms in the same block share a place. | The room that comes later |
| `room-outside` | A room is not completely inside the room whose block it is in. | The inner room |
| `cut-misses` | A `cut` has nothing in common with the shape and the `add` statements of its room or outline. | The `cut` |
| `add-apart` | An `add` touches no other part of its room or outline. | The `add` |
| `sides-cross` | The sides of a polygon cross, so that they surround some place more than once or in both directions. | The statement with the polygon |
| `shape-empty` | A polygon has no inside, because its sides go back the same way. Or the `cut` statements of a room or an outline leave nothing of it. | The statement with the polygon, or the room or outline |
| `wall-missing` | A door or a window is not on a wall. In the block of a room, none of the places on its sides is that room or a room inside it. | The door or window |
| `door-unclear` | A door connects more than two places, or its `pass` is `"in"` or `"out"` and gives no direction. This is so if the room whose block it is in is not on a side of the door. In the block of a floor, it is so if the outside is not on a side of it. | The door |
| `route-broken` | There is no way from one stop of a `route` to the next. | The `route` |

- Rooms that only share a wall do not overlap. The rooms of a run count as rooms of the block that contains the run.
- An area only counts if it is more than 0.1% of the smaller room, the inner room, the `cut`, everything that the sides of the polygon surround, or the shape before the `cut` statements. Close to this limit, programs can disagree, because they may calculate arcs in different ways.
- For `add-apart`, a part stands for the smallest rectangle around it with horizontal and vertical sides. Two parts touch if their rectangles have at least one point in common.
- A point does not overlap anything. It is outside a room if it is outside the smallest rectangle around the whole shape of that room, including every `add`, with horizontal and vertical sides.
- Being outside the outline of a floor causes no warning.
- One warning for each line and code is enough.

### Intended warnings

```text
floor 1 {
  [Shop] at 0,0 4x4 .shop {
    allow: "add-apart"
    add at 10,0 4x4
  }
  [Hall] at 0,5 12x8 .hall
  [Sign] at 5,6 2x1 { allow: "rooms-overlap" }
}
```

`allow` in the block of a room, an outline, a door, a window, or a route gives the codes of warnings that are intended. A checker MUST NOT report these warnings for the statement with the block itself or for an `add` or a `cut` in the block.

- Rooms, doors, and windows in the block of the room are not included. Each of them can have its own `allow`.
- For `rooms-overlap`, it is enough if one of the two rooms has the `allow`. If the room also overlaps others, those overlaps are allowed too.
- Each string is written like a word. Anything else is an error.
- A code that a program does not know is not an error and has no effect, because other checkers can have their own codes.

## Conformance

A file is valid if nothing in it is an error. Warnings make no difference.

- A **parser** reads files. It MUST report an error for a file that is not valid, and MUST NOT report one for a valid file, except as described in [Limits](#limits). What it says about the contents of a file MUST agree with this specification. It does not have to offer all of the contents.
- A **checker** is a parser that also reports warnings. It MUST report the warnings of this specification, except [intended ones](#intended-warnings), and no others, unless their code starts with `x-`. If it gives up on a file that would take too much time, it MUST say so.
- A **formatter** writes the file again. The new file MUST have the same contents and the same comments, and SHOULD follow the [canonical style](#canonical-style). A formatter can work on one file at a time, such as a floor file without its building. It MUST report an error if it cannot split the file into statements and blocks. It does not have to report other errors, but a file that is not valid MUST NOT become valid.

Each of them gives the expected outcome for all [conformance tests](#conformance-tests) that apply to it. The tests cannot cover everything, so passing them is not enough. If a test and this document disagree, this document is correct.

## Canonical style

A file can be written in any style that the rules above allow. A formatter SHOULD produce this one, so that files look the same everywhere:

- Each statement is on its own line, indented by two spaces for each block around it.
- A block that contains one statement is on one line: `{ alt: "Staff only" }`. If the block contains more statements or a comment, or if its only statement has a block of its own, it takes several lines. The length of the line makes no difference. An empty block is removed.
- The `;` at the end of a line is removed.
- Strings use `"`. A string that contains `"` but not `'` uses `'` instead, so that it needs no `\`.
- A `\` that is not needed is removed. In a name, `\.` beside another `.` stays, so that it does not look like a range. Both ends of a range keep the same ones.
- Spaces at the start and the end of a name are removed.
- `"up"` comes before `"down"` in `pass`.
- Parts of a statement are separated by one space. There is one space after `:` and after the `,` between strings, and two spaces before a comment that follows something else on the line.
- Comments and single blank lines stay. Several blank lines in a row become one. Blank lines at the start and the end of a file or a block are removed.
- Each line ends with a line feed, without spaces before it, and the file does not start with a byte order mark.
- The CSS between the braces of a `style` stays as it is, except that its lines end with a line feed. The braces stay even if there is no CSS.

## Changes to the format

A file does not say which version of this specification it follows, and does not need to. From version 1.0.0 of the `layia` package on, the format only changes in these ways:

- A release can add keys, words, and other syntax. Such an addition only uses what was an error before, so every valid file stays valid and means the same.
- A part of the format is only removed, or replaced with another way to write it, if there is no other way to solve a problem. Two releases are needed:
  1. The first one deprecates it. It still works, but a checker reports the warning `deprecated` and says what to write instead. The release contains a command that rewrites files.
  2. A later release with a new major version removes it. It is an error from then on, and the message SHOULD name the command.
- What a valid file means never changes. Syntax that was removed is not used again for something else, so an old file can become an error but not a different map.

Corrections that make this document clearer can come with any release, and so can new warnings.

An older program reports an error for an addition that it does not know. The program has to be updated then, not the file.

## Extensions

Keys that start with `x-` are the only place for information that this specification does not cover. It will never define such a key.

- A name such as `x-library-shelf`, with the program or organization before the rest, is less likely to mean something else to another program. This is only a recommendation.
- The rest of the file MUST NOT depend on these keys. A program that ignores all of them still has a correct map.
- A parser MUST accept any key of this kind where the [table](#properties) allows it. It SHOULD give the keys and their values to the program that uses it.
- A program SHOULD ignore the ones that it does not know.

A parser MUST NOT accept any other addition to the format, not even as an option.

## Conformance tests

[`tests/`](../../../tests) contains pairs of files with the same name. The `.layia` file is the input, and the `.json` file is the expected outcome. Each input that has an error has only one. A `.layia` file without a `.json` file is a floor file of a test, which refers to it with a path.

- `{ "error": { "line": 4 } }` means that the parser reports an error on that line. If the line is in a floor file, there is also a `file` with its path, as in `{ "file": "1.layia", "line": 4 }`. Warnings have it in the same way.
- `{ "result": ... }` means that the file is valid and has these contents. The shape of this JSON is only for the tests. A parser can offer its results in any form.
- `{ "warnings": [{ "line": 4, "code": "rooms-overlap" }] }` means that the file is valid and causes exactly these warnings. They are in the order of their lines and, on the same line, in the alphabetical order of their codes. The other tests do not say whether a file causes warnings.

In a result, a key that is missing means that the file does not say anything about it.

| Key | Where | Value |
| --- | --- | --- |
| `language` | File | The language tag of the file |
| `building` | File | The name of the building |
| `names`, `alts` | File, floor, room, door, window, route | The translations of the name and of `alt`, with the language tags as keys: `{ "en": "Library" }`. Doors and windows only have `alts`, and files and floors only `names` |
| `unit` | File | The length of 1, in meters |
| `styles` | File, floor, room | The `style` statements written there, in the order of the file: `{ "css": "..." }` with the text between the braces, in which every line ends with a line feed, or `{ "file": "library.css" }` |
| `floors` | File | The floors, in the order of the file. Floors that share a plan are in the order of their labels in the list |
| `label`, `level`, `name` | Floor | The label, the level, and the name if there is one. The level is always present, even if it comes from the label |
| `file` | Floor | The path of its floor file, if it has one, with `{floor}` replaced |
| `outlines` | Floor | The outlines, in the order of the file. Each has `parts` and `cuts`, and can have `allow` |
| `routes` | File | The routes, in the order of the file |
| `rooms` | Floor, room | The rooms, in the order of the file |
| `elevations` | Room | A list with the places in its `elevation`, such as `{ "at": [5, 2], "elevation": 0.6 }`. If the elevation is only a number, `at` is the position of the room |
| `namePlace` | Room | The rectangle in its `name`, as a shape like those in `parts`. Only present if there is a `name` |
| `doors`, `windows` | Floor, room | The doors and the windows in its block, in the order of the file |
| `name` | Room, route | The name. It is `""` for a room without a name |
| `wrap` | Floor, room, route | The pieces of the name before, between, and after the places marked with `{wrap}`, such as `["心理学", "実験室"]`. Together, they are `name`. Only present if the name has such a place |
| `wraps` | Floor, room, route | The same for the translations in `names` that have such a place: `{ "en": ["Psychology ", "laboratory"] }` |
| `id`, `alias` | Room | A string and a list |
| `kinds`, `alt` | Room, door, window, route | A list and a string |
| `pass` | Room, door | For a room, a list of the values, with `"up"` before `"down"`. For a door, a string |
| `link` | Room | `{ "file": "main.layia", "floor": "3", "id": "bridge" }`. The label of the floor is there even if the file leaves it out. Without a stop, only `file` is there |
| `stops` | Route | The stops. `{ "floor": 1, "room": [2, 0] }` stands for the first room in the block of the third room of the second floor in `floors`, counted from 0 |
| `allow` | Room, outline, door, window, route | A list of codes, in the order of the file |
| `at` | Room, door, window | The position, counted from the origin of the floor |
| `to` | Door, window | The second position, counted in the same way |
| `between` | Door, window, point | The [places on its sides](#what-a-door-connects), or the places that a point is [in or next to](#ways-through-the-building), first the rooms in the order of the file. A room is `{ "room": [2, 0] }`, which stands for the first room in the block of the third room of the floor, counted from 0. The rest is `"floor"` and `"outside"`, in this order |
| `parts` | Room, outline | The paths of its own shape and of each `add`, in the order of the file. A point has no `parts` |
| `cuts` | Room, outline | The paths of each `cut`, in the order of the file |
| `custom` | File, floor, room, door, window, route | The keys that start with `x-`, and their values |

A path is a list that starts with a point. Each item after it is the end of the next side: a point for a straight line, or an object for an arc. Positions count from the origin of the floor, after every `turn`.

- The path of a rectangle starts at the top left corner and goes clockwise, as seen before any `turn`.
- The path of a circle or an ellipse starts at the top, as seen before any `turn`, and consists of two arcs clockwise.
- The path of a polygon has the points in the order of the file. If the last side is a straight line, it is left out.
- The path of a room in a ring starts at the outer end of the side where the room begins, follows the outer arc clockwise, goes to the inner arc or the center, and follows the inner arc back.
- An arc is `{ "arc": [RX, RY], "turn": ANGLE, "clockwise": BOOLEAN, "to": [X, Y] }`. RX and RY are the radii of its ellipse, and ANGLE is how far the ellipse is turned, in degrees, by all the turns around it. An arc longer than half of its circle or ellipse is split into two equal arcs, so that every arc in a result is at most half a circle or ellipse.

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

statement  = property / floor / outline / room / piece / opening / elevation
           / run / ring / run-room / skip / route / style / name-place
property   = word ":" *WSP (number / string *(*WSP "," *WSP string)
           / string 1*WSP [label] "#" word)
floor      = %s"floor" 1*WSP labels [1*WSP name]
             ([*WSP block] / 1*WSP %s"from" 1*WSP string)
outline    = %s"outline" 1*WSP place 1*WSP shape [*WSP block]
piece      = (%s"add" / %s"cut") 1*WSP place 1*WSP shape
room       = name [1*WSP "#" word] 1*WSP place [1*WSP shape]
             *(1*WSP "." word) [*WSP block]
opening    = (%s"door" / %s"window") 1*WSP %s"at" 1*WSP point
             [1*WSP %s"to" 1*WSP point] *(1*WSP "." word) [*WSP block]
elevation  = %s"elevation" 1*WSP number
             [1*WSP %s"at" 1*WSP point
             1*(1*WSP %s"to" 1*WSP number 1*WSP %s"at" 1*WSP point)]
name-place = %s"name" 1*WSP %s"at" 1*WSP point 1*WSP extent
run        = (%s"row" / %s"column") 1*WSP %s"at" 1*WSP point
             [1*WSP %s"each" 1*WSP size] *(1*WSP "." word) [*WSP block]
ring       = %s"ring" 1*WSP %s"at" 1*WSP point 1*WSP extent
             [1*WSP %s"inner" 1*WSP extent] [1*WSP %s"each" 1*WSP angle]
             *(1*WSP "." word) [*WSP block]
run-room   = name *(1*WSP name) [1*WSP "#" word] [1*WSP (size / angle)]
             *(1*WSP "." word) [*WSP block]
route      = %s"route" 1*WSP name 1*WSP label "#" word
             1*(1*WSP [label] "#" word) *(1*WSP "." word) [*WSP block]
style      = %s"style" (1*WSP %s"from" 1*WSP string / *WSP "{" css "}")
skip       = %s"skip" 1*WSP %s"to" 1*WSP (number / angle)
place      = %s"at" 1*WSP point [1*WSP %s"turn" 1*WSP angle]
shape      = size / %s"shape" 3*(1*WSP ["~"] point)
size       = extent [1*WSP %s"round"]
extent     = number %s"x" number
point      = number "," number
angle      = number %s"deg"
block      = "{" statements "}"

css        = *(css-char / css-string / css-comment / css-escape
           / "{" css "}")
css-char   = WSP / newline / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C / %x7E
           / non-ascii                    ; no "/" directly before "*"
css-string = DQUOTE *("'" / css-text) DQUOTE / "'" *(DQUOTE / css-text) "'"
css-text   = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7E / non-ascii
           / "\" (newline / WSP / %x21-7E / non-ascii)
css-comment = "/*" *(WSP / newline / %x21-7E / non-ascii) "*/"
                                          ; ends at the first "*/"
css-escape = "\" (newline / WSP / %x21-7E / non-ascii)

name       = "[" *(name-char / escape / placeholder) "]"
name-char  = WSP / %x21-5B / %x5E-7A / %x7C-7E / non-ascii
string     = DQUOTE *("'" / text-char / escape / placeholder) DQUOTE
           / "'" *(DQUOTE / text-char / escape / placeholder) "'"
text-char  = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C-7E / non-ascii
placeholder = %s"{floor}" / %s"{wrap}"
escape     = "\" (%x21-2F / %x3A-40 / %x5B-60 / %x7B-7E)

word       = lower *(lower / DIGIT / "-")
lower      = %x61-7A
labels     = label [".." label] *("," label [".." label])
label      = 1*(ALPHA / DIGIT / "-")
number     = ["-"] ("0" / %x31-39 *8DIGIT) ["." 1*6DIGIT]
non-ascii  = %xA0-2027 / %x202A-D7FF / %xE000-FEFE / %xFF00-FFFD
           / %x10000-10FFFF
```
