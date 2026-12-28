# LAYIA RFC 0008: Versions and extensions

**English** | [日本語](../ja/0008-versions-and-extensions.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/13
- Supersedes: none
- Superseded by: none

## Summary

This RFC says when the number after `format` goes up, which versions a parser reads, and how programs can add their own information with `x-` keys.

## Motivation

RFC 0003 requires `format` in every file, but does not say what a new number means. Without a rule, an author cannot know whether a file will still be readable in a few years, and a program cannot know which number to write.

JSON shows what happens when a format cannot grow: JSON5, JSONC, and others added comments in different ways, and each needs its own parser. LAYIA needs one way to change, and one place for information that belongs to a single program.

## Guide

A file says which version it follows:

```text
format: 0

floor 1 {
  [Reading room] at 0,0 12x8 { x-library-shelf: "A-12" }
}
```

Version 0 is the unfinished format. Once version 1 exists, its rules no longer change. A file with `format: 1` keeps its meaning, and parsers for version 2 or 3 read it too.

`x-library-shelf` is a key that a library made up for its own program. Every parser accepts it, and other programs ignore it.

## Specification

This RFC adds the sections "Versions" and "Extensions" to the [specification](../../spec/en/layia.md). Two rules that were in the section "Properties" move there.

### Test cases

The files are in [`tests/versions/`](../../tests/versions). They cover the errors for other versions and the keys that start with `x-`. The rules for version 1 and later get their tests when version 1 exists.

## Design goals

- **No dialects.** A parser cannot add syntax, and `x-` keys cannot change what the rest of the file means. Two programs that read the same file always get the same map.
- **Learning.** The version is one number. Authors do not have to know which feature came in which release.
- **Git.** A parser for a later version still reads an old file, so nobody has to rewrite a folder of maps to update a program.

## Compatibility

No file in version 0 changes its meaning. When version 1 is released, files with `format: 0` become errors in parsers for version 1. Their authors have to change the number, and anything else that changed in the meantime.

## Drawbacks

- A file that uses one new key cannot be read by older programs at all, even if they could show the rest of the map.
- A parser for a late version has to keep the rules of all earlier ones.
- Files written for version 0 stop working at version 1, even those that need no other change.
- Nothing prevents two programs from using the same `x-` key for different things.

## Alternatives

- **Use two numbers, such as `1.2`.** The second number would stand for additions that older parsers can skip. RFC 0003 makes unknown keys errors, so that typing mistakes are found, and an older parser therefore cannot skip anything.
- **Leave out the version, and only ever add to the format.** An older parser would report a new key as a mistake and could not say that the file needs a newer program.
- **Let parsers for version 1 read version 0.** The rules of version 0 changed several times. A parser could not know which of them a file follows.
- **Name the features that a file uses.** Older programs could then read more files. The list would have to be kept up to date by hand, and there would be many combinations to test.
- **Require a registered prefix for `x-` keys.** It would rule out conflicts. Someone would have to run the registry, and a person with a map of one building would have to register first.
- **Allow `x-` words at the start of a statement.** Programs could then add things such as furniture. Other programs would leave them out, and the same file would give different maps.

## Prior art

- HTTP headers, email headers, and media types used an `X-` prefix for private names. RFC 6648 advises against it for new protocols, because names with the prefix became so common that they could not be renamed when they became standard. LAYIA accepts this problem: a standard key gets a new name without `x-`, and a file needs a new `format` to use it anyway.
- Compose files and OpenAPI documents also allow keys that start with `x-` for information of other programs.

## Unresolved questions

None.

## Future possibilities

- A tool that rewrites a file for a later version.
- Standard keys for information that many programs keep in `x-` keys.
