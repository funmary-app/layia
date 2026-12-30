# Layia RFC 0017: Wrapping names

**English** | [日本語](../ja/0017-wrapping-names.md)

- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/74
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds the mark `{wrap}` to names. It says where a name can be broken into lines.

## Motivation

A long name in a small room needs several lines. In languages that are written without spaces, such as Japanese, Chinese, and Thai, a program cannot see where a word ends. In a room of 3 by 5, `draw` breaks 心理学実験室 (psychology laboratory) into 心理, 学実, and 験室, which is hard to read. It should be 心理学 and 実験室.

The file has no way to say this. An author can only add a key such as `x-lines: "心理学/実験室"`, which repeats the whole name, and which only the author's own program understands.

## Guide

Write `{wrap}` where a line can end:

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

The name is still 心理学実験室. If there is enough room, it stays on one line.

## Specification

This RFC adds the section "Places where a name can wrap" to the [specification](../../spec/en/layia.md).

### Test cases

The files are in [`tests/wrapping/`](../../../tests/wrapping).

## Design goals

- **Readable as text.** `{wrap}` is a word, and it is at the place that it is about.
- **Little effort to write.** The name is written once. The mark also works in a row, a ring, and a range, where a block belongs to several names.
- **Any building.** The mark does not depend on a language.
- **Small diffs.** Renaming a room changes one place.

## Compatibility

All files keep their meaning. A `{` without a `\` was an error before, except in `{floor}`.

In the result, `name` and `names` stay free of the mark, so a program that does not know `wrap` and `wraps` works as before.

## Drawbacks

- Searching the text of a file for 心理学実験室 does not find `[心理学{wrap}実験室]`.
- An author has to add the mark by hand to each name that wraps badly.

## Alternatives

- **A key with the lines, such as `lines: "心理学", "実験室"`.** It repeats the name, and the two can become different. It cannot be used in a row or a range, where a block belongs to several names.
- **`\n` in the name.** It is known from programming languages, where it always starts a new line. Here, the name can also stay on one line.
- **An invisible character, such as a zero-width space or a soft hyphen.** Unicode has them for this purpose. Nobody can see in an editor where they are, and they would stay in `name`, so that a search does not find the room.
- **A single character, such as `|` or `/`.** It is shorter, but both appear in names, and the reader has to know what it means.
- **`<wbr>`, as in HTML.** It is less known than HTML itself, and nothing else in a name is HTML.
- **Force a new line at the mark.** The best number of lines depends on the size of the room, the font, and the screen, which the author of the file does not know.
- **Let `draw` find the words.** This needs a dictionary for each language, which would make the parser many times larger, and it would still be wrong for proper names.
- **Do nothing.** Every program would need a key of its own.

## Prior art

- HTML has [`<wbr>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/wbr), which also allows a new line without forcing one.
- Unicode has the zero-width space (U+200B) for the same purpose.

## Unresolved questions

None.

## Future possibilities

- The same mark in `building`, `alt`, and `alias`, if a use for it appears.
