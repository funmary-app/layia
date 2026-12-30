# Layia RFC 0016: Styles

**English** | [日本語](../ja/0016-styles.md)

- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/35
- Supersedes: none
- Superseded by: none

## Summary

A file can contain CSS for programs that draw the map, as in `style { .hall { fill: #cde } }`, or name a CSS file, as in `style from "map.css"`. The kinds and IDs of rooms are the classes and IDs in the CSS.

## Motivation

The format says what a room is, and leaves the colors to the program that draws the map. An app for one campus can live with that, because its developers write the CSS. Someone who only writes a map cannot. They open it in an editor or draw it with a command, and every program shows it in its own colors. There is no place to say that the halls are blue and the storage rooms gray, and nothing to pass on with the map.

The kinds and IDs of rooms already look like selectors in CSS, and consist only of characters that CSS allows there. What is missing is a place for the CSS.

## Guide

Write CSS between the braces of a `style`:

```text
building: "Library"

floor 1 {
  [Lobby] #lobby at 0,0 12x8 .hall
  [Stock room] at 12,0 4x8 .storage
}

style {
  .hall { fill: #cfe3f5 }
  .storage { fill: #ddd }
  #lobby { stroke: crimson }
}
```

If several maps share their colors, put the CSS in a file and name it in each of them. A `style` after it can change some of the rules:

```text
style from "../shared/campus.css"
style { #lobby { stroke: crimson } }
```

A CSS file is only used if a `style` names it. A `map.css` beside `map.layia` has no effect on its own.

Some classes exist in every map. `.layia-room` stands for all rooms, and `.layia-name` for their names:

```text
style {
  .layia-name { font-family: serif }
}
```

The colors that a program uses on its own are in variables, which can be replaced one by one. This is also how a map gets other colors in a dark browser:

```text
style {
  @media (prefers-color-scheme: dark) {
    .layia {
      --layia-background: #1b1a18;
      --layia-floor: #2a2825;
      --layia-room: #37342f;
      --layia-text: #eee8df;
    }
  }
}
```

## Specification

This RFC adds the section "Styles" to the [specification](../../spec/en/layia.md). The path of a CSS file follows the rules for other paths, but ends with `.css`.

`layia` and words that start with `layia-` can no longer be kinds. A drawing uses them as classes, and a later version can add more of them without changing the look of a map that exists.

It also changes two places in [RFC 0002](0002-goals-and-scope.md): the list of what the first version includes, and the paragraph about appearance, which left colors to programs alone.

### Test cases

The files are in [`tests/styles/`](../../../tests/styles).

## Design goals

- **Small diffs.** A new color changes one line of CSS, and not every room.
- **Little effort to write.** There is one new word. `from` works as it does after a floor.
- **Readable as text.** The rooms stay free of colors. The CSS is in one place, which a reader can skip.
- **One format.** Colors are written in CSS and nowhere else, so no second language for them can grow inside Layia.

## Compatibility

All files keep their meaning. `style` was an error before.

Programs that do not draw maps can ignore the new entry in the result. `listFiles` now returns CSS files as well, so a program that reads every file in its list also reads the CSS. `parse` and `check` work without it.

## Drawbacks

- A parser has to know enough CSS to find the `}` that ends it, and an editor has to highlight two languages in one file.
- CSS can load files from the network and change the page around the map. A program that shows maps from strangers has to protect itself, which was not necessary before.
- The colors that an author chooses may not suit every program, for example one with a dark background.
- Programs that do not draw SVG can only use a part of the CSS, or none of it.

## Alternatives

- **Keep CSS out of the file, and pass it to the program.** The format would not change, and a map would look right in every app. The author of a map could not choose its colors, though, and each program would need its own setting for the CSS.
- **A separate word for files, as in `import "map.css"`.** It is familiar from JavaScript and CSS. The format would then have two ways to refer to a file, because floors use `from`.
- **`<style>` and `</style>`, as in HTML.** The end is easier to find. Tags would be a second kind of block next to the braces.
- **Properties for colors, as in `fill: "#cde"` in the block of a room.** They would be repeated in every room, and the list of properties would never be complete.
- **Use a CSS file with the same name as the map by itself.** Nothing would have to be written, but nobody could tell from the map why it is blue.

## Prior art

- HTML has `<style>` for CSS in the page and `<link>` for CSS files. SVG has `<style>` too.
- Components of Astro, Svelte, and Vue contain their CSS in a `<style>` next to the markup. Astro imports CSS files with a statement of their own.

## Unresolved questions

None.

## Future possibilities

- A `style` in the block of a floor that only applies to this floor. [RFC 0019](0019-styles-in-blocks.md) adds it.
- Formatting the CSS together with the rest of the file.
