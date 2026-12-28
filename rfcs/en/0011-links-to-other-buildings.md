# LAYIA RFC 0011: Links to other buildings

**English** | [日本語](../ja/0011-links-to-other-buildings.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/22
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds the key `link` to rooms. It names the file of another building, and optionally a room in it, where the room continues. Each building keeps its own file.

## Motivation

Buildings on a campus, a hospital site, or in a shopping district are often connected by bridges and tunnels. On the campus map that LAYIA started from, a corridor leads from floor 2 of one building to floor 3 of another. The same level has a different number in each building.

Today such a place can only be a point with a name, such as `[To the main building]`. A program cannot open the right floor of the other map when someone selects it, and a way ends there.

## Guide

Both files say where their part of the bridge continues. In `research.layia`:

```text
floor 2 {
  [Bridge] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

In `main.layia`, in the same folder:

```text
floor 3 {
  [Bridge] #bridge at 0,12 8x2 { link: "research.layia" 2#bridge }
}
```

The bridge can also belong to one building only. The other file then has a point at its end. If all floors of two wings are connected, one line is enough, because the floor can be left out:

```text
floor 1..5 {
  [Passage] #passage at 20,0 2x4 { link: "east.layia" #passage }
}
```

## Specification

This RFC adds the section "Links to other buildings" to the [specification](../../spec/en/layia.md), with the key `link` and the rules for paths.

### Test cases

The files are in [`tests/links/`](../../tests/links).

## Design goals

- **Small diffs.** Renaming a room in the other building does not change the link, because it uses the ID.
- **Little effort to write.** One line connects a room, or the same room on many floors.
- **Readable as text.** The name of the file and the floor say where the room leads.
- **Any building.** The buildings can have different floor numbers, scales, and orientations.

## Compatibility

All files keep their meaning. `link` was an error before.

## Drawbacks

- A wrong link is only found by a program that has both files. The parser and `check` look at one file.
- If a file is moved or renamed, every link to it has to be changed.
- How two buildings lie next to each other cannot be described, so a program cannot draw them on one map without more information.
- A route cannot have stops in two buildings.

## Alternatives

- **Describe several buildings in one file.** Links could then be checked. However, a campus would become one very long file, and RFC 0002 limits a file to one building.
- **Give each building an ID instead of using the path.** Files could be moved freely, but something else would have to say which file has which ID.
- **Connect rooms that have the same ID in two files.** Nothing would have to be written, but common IDs such as `#stairs` would connect by accident.
- **Write everything in one string, as in `"main.layia#3#bridge"`.** It needs no new kind of value. The stop would look different from the one in a `route`, and `#` is allowed in the name of a file.
- **Allow `link` on doors.** Two buildings that touch can share a door. A point next to that door says the same, and only rooms and points need a `link`.
- **Allow the addresses of websites.** A program would then have to load files from the network, which not every program can or should do.
- **Let one link count in both directions.** A program that only reads the other file would not know about it.
- **Do nothing.** Points with a name remain the only way.

## Prior art

- HTML links to a place in another page with a relative address and an ID, as in `main.html#bridge`. LAYIA uses the same idea, with the floor in between.
- In [IMDF](https://docs.ogc.org/cs/20-094/), one archive describes a venue that can contain several buildings, so no links between files are needed.

## Unresolved questions

None.

## Future possibilities

- A tool that checks all links in a folder.
- A file that says how several buildings lie next to each other.
