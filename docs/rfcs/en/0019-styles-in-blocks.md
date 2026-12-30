# Layia RFC 0019: Styles in blocks

**English** | [日本語](../ja/0019-styles-in-blocks.md)

- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/86
- Supersedes: none
- Superseded by: none

## Summary

A `style` can now be in the block of a floor or a room. It then only applies to this floor, or to this room and everything in it.

## Motivation

Until now, every `style` is outside of the floors ([RFC 0016](0016-styles.md)). To color one garden, an author gives it a kind or an ID and writes a rule for it somewhere else. In a map with several floors, the two places are far apart. Someone who removes the garden easily forgets the rule, and someone who reads the rule has to search for the garden.

The same ID can be on several floors, so a rule for `#stairs` changes all of them. There is no way to give only one floor another background.

## Guide

Write a `style` in the block of the room that it is for:

```text
floor 1 {
  [Garden] at 12,4 8x8 round {
    style { .layia-room { fill: #dfeed8 } }
  }
  [Hall] at 0,0 10x9 {
    [Desk] at 1,1 3x2
    door at 10,4
    style {
      .layia-room { fill: #fbe6cd }
      .layia-door { stroke: crimson }
    }
  }
}
```

The garden needs no kind. In the hall, the CSS applies to the hall, the desk, and the door, but not to other rooms and doors.

In the block of a floor, the CSS applies to the drawing of this floor:

```text
floor B1 {
  [Parking] at 0,0 40x20
  style { .layia { --layia-floor: #dddddd } }
}
```

Every block can have several of them, so each can be right below the thing that it is about. Colors for the whole map still belong outside of the floors.

## Specification

This RFC adds the section "Styles in blocks" to the [specification](../../spec/en/layia.md). In the results of the conformance tests, floors and rooms can have `styles`.

The CSS of a room means the same as in the `@scope` of CSS. The drawing of the `layia` package puts the room into a `<g>` element with a `<style>` whose rules are in `@scope { }`. The room cannot be the root itself, because `.layia-room` does not match the root of its scope. Doors, windows, and points are drawn after all rooms, so they get another `<g>` with the same CSS.

The CSS of a floor is a normal style sheet in the drawing of this floor. It has no `@scope`, because `.layia` would not match the drawing.

A floor file cannot contain `style from`. A program calls `listFiles` with the file of the building to find out what else it has to read. If floor files could name more files, it would have to read them first and then ask again.

### Test cases

The files are in [`tests/styles/`](../../../tests/styles), for example `styles-in-rooms.layia` and `style-in-a-floor.layia`.

## Design goals

- **Small diffs.** A room and its color are added, moved, and removed together.
- **Little effort to write.** There is no new word. A room that exists once needs no kind or ID for its color.
- **Readable as text.** CSS can now be between the rooms, which makes a floor longer to read. Authors can still keep all of it at the end of the file.
- **One format.** Where a `style` applies follows from the block that it is in, as for everything else in a block.

## Compatibility

All files keep their meaning. A `style` in a block was an error before.

Floors and rooms in the result of `parse` have a new list, `styles`. A program that draws the map on its own and only uses the `styles` of the building shows the map without the new ones. `listFiles` also returns the CSS files in the blocks.

## Drawbacks

- `@scope` is younger than the rest of the CSS that drawings use. Programs that do not know it, such as some converters from SVG to PNG, ignore the styles of rooms.
- The CSS of a room can be in a drawing up to three times: for the rooms, for the doors and windows, and for the points.
- There are now three places for a color, and a reader has to know which one wins.

## Alternatives

- **Only allow it in floors.** This needs no `@scope`. The color of a single room would still be away from the room.
- **Let a `style` in a block apply to the whole map.** It could be written below its room, but the room would still need an ID, and a rule for `.layia-room` would change every room.
- **Write the selectors of a room with nesting, as in `& { fill: green }`.** Programs would only need CSS nesting, which is older than `@scope`. The same CSS could then not be moved between a room and the file, and `@keyframes` and `@font-face` would not work.
- **Declarations without a selector, as in `style { fill: green }`.** This is shorter for one room. The text would no longer be a style sheet, and it would not say whether the name of the room gets the color too.

## Prior art

- A `<style>` element with `@scope` and no selector applies to the element that contains it.
- Styles in components of Astro, Svelte, and Vue only apply to the component that they are in.

## Unresolved questions

None.

## Future possibilities

- `style from` in a floor file.
- A `style` in the block of a `row`, a `column`, or a `ring` that applies to all of its rooms.
