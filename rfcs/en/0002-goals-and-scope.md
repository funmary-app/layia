# LAYIA RFC 0002: Goals and scope

**English** | [日本語](../ja/0002-goals-and-scope.md)

- Status: Accepted
- Created: 2026-12-28
- Format version: none
- Discussion: https://github.com/funmary-app/layia/pull/1
- Supersedes: none
- Superseded by: none

## Summary

LAYIA (Layout Annotation for Yards, Interiors and Areas) is a plain-text format for building guide maps: the kind of map that shows visitors which floor a room is on and what is next to it. This document sets the goals that later RFCs are judged against, and draws the line between what the format covers and what it leaves to other tools. It does not define any syntax.

## Motivation

LAYIA started from the campus map in [Funmary](https://github.com/funmary-app/funmary), an unofficial app for students of Future University Hakodate. That map is written as coordinates in TypeScript source code. Only a programmer working on the app can edit it, no other tool can read it, and a reviewer cannot tell from a line of numbers which room has moved.

Other buildings have the same problem. A guide map is usually kept as an image or a drawing file. When a room is renamed, someone has to find the original file and the program that opens it, and the change cannot be reviewed as text.

A guide map needs much less than an architectural drawing. It needs floors, rooms, names, rough shapes, and how rooms connect. A format limited to those can be small enough to write in a text editor.

## Goals

1. **Small diffs.** A small change to a building is a small change to the file. Renaming a room changes one line.
2. **Little effort to write.** People and AI models can both write it without calculating the corners of every room or repeating the same information.
3. **Readable as text.** A reader can tell which rooms a floor has and how they are arranged without drawing the map. The text does not have to look like the map.
4. **Any building.** The format works for homes, hotels, museums, schools, and stadiums. It handles round rooms, slanted wings, courtyards, and floors that are not numbered 1, 2, 3. No type of building gets special treatment.
5. **Room to extend.** Authors can add comments, descriptions for people who cannot see the map, and information of their own.
6. **One format.** There are no dialects. Differences that do not change the meaning, such as the kind of quotation mark or where a line breaks, are allowed, and the formatter turns them into one style. The same shape can sometimes be built in more than one way, for example an L-shaped room as a polygon or as two rectangles. Mistakes are reported as errors instead of being guessed at, and every parser gives the same result for the same file.

These goals can conflict. For example, a shorthand that places rooms side by side saves the author from calculating positions, but widening one room may also move the rooms after it. An RFC that favors one goal over another says so and gives the reason.

The second goal is not a claim about how well AI models write LAYIA today. That has to be measured, by giving a model only the specification and a description of a building.

## Scope

### What LAYIA describes

- One building, its floors, and the order of the floors from bottom to top
- Rooms and other areas: their names, kinds, shapes, and approximate positions
- Outdoor areas that belong to the building, such as courtyards and yards
- Points without an area, such as entrances
- Things that continue across floors, such as stairs, elevators, and open halls
- Doors and windows, which rooms connect to each other, and routes from one place to another
- Links to other buildings, such as a bridge between two of them
- Walls that follow free-form curves, and the height of ramps and sloped floors
- Names in more than one language
- Extra information about any of these, such as other names to search for

Positions and sizes may be approximate. A file can use a real unit such as meters, or only proportions.

### What the first version includes

The first version of the format covers everything listed above. The core syntax, for floors, rooms, and shapes, is defined first so that work on the parser can start early. These parts follow, each in its own RFC:

- Doors, windows, and which rooms connect to each other
- Routes from one place to another
- Links between separate buildings
- Walls that follow free-form curves
- The height of ramps and sloped floors
- Names in more than one language
- A file of its own for each floor, so that large buildings do not need one long file
- CSS for programs that draw the map, in the file or in one of its own

The first version is not final until all of them are part of it. Until then, files use format version 0, which may change in incompatible ways. RFC 0003 will define how a file states its version.

### What LAYIA does not do

- **Design or construction drawings.** Wall thickness, structure, materials, and the exact dimensions needed to build something are out of scope.
- **Geographic data.** LAYIA uses the building's own coordinates, not latitude and longitude.
- **Appearance.** The format says that a room is a classroom, not that it is blue. It has no keys for colors, fonts, or line widths. An author can add [CSS](0016-styles.md) for them, but the rest of the file does not depend on it, and a program can use its own. The placement of labels belongs to the program that draws the map.
- **Places without a building.** A park with no building is out of scope. Courtyards and yards that belong to a building are covered.
- **Programming.** There are no conditions, no functions, and no variables that authors name themselves, and later versions will not add them. The format may have shorthand for repetition, such as a run of numbered rooms or one plan shared by several floors. In a shared plan, `{floor}` stands for the label of each floor. It is the only placeholder, and a later RFC defines how it is written. Reading a file never means running a program.

## Relationship to other formats

LAYIA does not replace any of these.

| Format | What it is for | How LAYIA differs |
| --- | --- | --- |
| [IMDF](https://docs.ogc.org/cs/20-094/) | Indoor maps for apps, with orientation and navigation. An OGC Community Standard based on GeoJSON. | IMDF data is geographic and is normally produced with mapping tools. LAYIA is written by hand and does not need to know where the building is on Earth. |
| [IndoorGML](https://docs.ogc.org/is/19-011r4/19-011r4.html) | An OGC standard for the spatial information that indoor navigation needs, based on XML. | IndoorGML models spaces and the network between them for navigation software. LAYIA is a map that people write by hand and read, and doors and routes are part of that map. |
| [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) | Tags for mapping the inside of buildings in OpenStreetMap. | The data is part of OpenStreetMap. A LAYIA file stands alone and can be kept next to the project that uses it. |
| [ArchLang](https://github.com/ChanMeng666/archlang) | A language that compiles text into floor-plan drawings. | See below. |

ArchLang is the closest of these. It is also plain text meant for version control and for AI models, and it also handles round rooms, curved walls, several floors, connections between rooms, and routes. The difference is the purpose. ArchLang produces dimensioned drawings, so it works in millimeters and covers furniture, paper sizes, and scripting. LAYIA stops at what a visitor needs. Both can say which rooms a door connects, but LAYIA leaves out the measurements needed to build the door, which keeps the format small enough for others to write their own parsers. Floors show this difference as well: ArchLang identifies its levels by integers, with an optional name, while a guide map has to identify them by what is on the signs, such as G, M2, or B1.

If you need a drawing with walls and dimensions, use ArchLang or a CAD tool.

## Drawbacks

- It is one more format. People who already have IMDF or CAD data gain little from writing LAYIA by hand.
- The first version covers a lot. It takes longer to finish, and a parser that supports all of it is more work to write than one for floors and rooms alone.
- Without geographic coordinates, a LAYIA map cannot be placed on a world map unless something else supplies the location.

## Alternatives

- **Write IMDF by hand.** This would avoid a new format. However, every corner of every room is a pair of geographic coordinates in JSON, which conflicts with the first three goals.
- **Use a subset of ArchLang.** This would reuse an existing language and its tools. However, files that leave the subset would still be valid ArchLang, so readers would have to support all of it or reject some files. That is the split into variants that LAYIA tries to avoid.
- **Define a JSON or YAML schema.** Parsers already exist for both. However, most of each file would be keys, brackets, and coordinates, and the names and arrangement of the rooms would be hard to see among them.
- **List one room per line as plain values: its kind, coordinates, and name.** Changing a room would change one line, and the parser would be simple. However, readers would have to remember what each number stands for, the arrangement of the rooms would not be visible, and authors would have to calculate the coordinates of the corners.
- **Draw the map as a grid of characters.** The text looks like the map, but moving one room changes every line it covers, and adding a column changes every line of the floor. Slanted and round shapes cannot be drawn.
- **Make a general layout format, not limited to buildings.** Such a format could also describe a campsite or a seating chart. An early draft tried this. Without floors and rooms, the format had no words for the things a building always has, so LAYIA is limited to buildings.
- **Leave doors, routes, links between buildings, free-form curves, and slopes for a later version.** The first version would be smaller and finished sooner. However, it could not answer "how do I get there?". Free-form curves are included so that buildings with unusual shapes can be described from the start. The maintainer chose to include slopes as well.
- **Do nothing.** Each app keeps its map in its own source code.

## Unresolved questions

None.

## Future possibilities

- Converting LAYIA to IMDF, given the location and orientation of the building.
- A list of recommended kinds that matches the IMDF categories where possible, so that conversion loses less.
