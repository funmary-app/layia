# Layia RFC 0008: Changes and extensions

**English** | [日本語](../ja/0008-changes-and-extensions.md)

- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/13
- Supersedes: none
- Superseded by: none

## Summary

This RFC says how the format can change without breaking files, and how programs can add their own information with `x-` keys. Files do not contain a version.

## Motivation

A map of a building is used for years. Its author has to know whether it will still be readable after the next release, and what to do if it is not.

JSON shows what happens when a format cannot grow: JSON5, JSONC, and others added comments in different ways, and each needs its own parser. Layia needs one way to change, and one place for information that belongs to a single program.

## Guide

A file starts with the building:

```text
building: "Example Library"

floor 1 {
  [Reading room] at 0,0 12x8 { x-library-shelf: "A-12" }
}
```

There is no line for a version. The format changes like JavaScript: new releases add to it, and what worked before keeps working.

If a part of the format has to go, it is deprecated first. Suppose that `alias` were replaced with another key. A release would accept both, and `layia check` would point out each `alias`. `layia migrate` would rewrite the files. Only a later major release would stop accepting `alias`.

`x-library-shelf` is a key that a library made up for its own program. Every parser accepts it, and other programs ignore it.

## Specification

This RFC adds the sections "Changes to the format" and "Extensions" to the [specification](../../spec/en/layia.md).

The command `layia migrate` exists from the start, but leaves every file as it is, because nothing is deprecated. An RFC that deprecates something also says how the command rewrites it.

### Test cases

The files are in [`tests/extensions/`](../../../tests/extensions). They cover the keys that start with `x-`. Tests of valid files stay the same in later releases, because additions do not change what these files mean.

## Design goals

- **No dialects.** A parser cannot add syntax, and `x-` keys cannot change what the rest of the file means. Two programs that read the same file always get the same map.
- **Learning.** The first line of a file already says something about the building. Authors do not need to know about versions.
- **Git.** A new release needs no changes in files. If something is deprecated, one command makes the change in all of them, and the diff shows nothing else.

## Compatibility

The rules above apply to every release from 1.0.0 on. Files with the line `format: 0`, which earlier versions of these RFCs had, are errors, and work again without the line.

## Drawbacks

- A file that uses one new key cannot be read by older programs at all, even if they could show the rest of the map.
- An older program reports a new key as a mistake. It cannot tell the author that a newer program would accept it.
- A mistake in the design of the format stays for a long time, because it takes two releases to remove it.
- Nothing prevents two programs from using the same `x-` key for different things.

## Alternatives

- **Write a version in every file, as in `format: 1`.** An earlier version of this RFC required it. A parser could then say that a file needs a newer program, and could keep reading old files by their own rules. The maintainer decided against it: every file would start with a line that has nothing to do with the building. Parsers would also have to keep the rules of all earlier versions, although a format that only grows needs just one set.
- **Let an author add the version if they want to.** Most files would not have it, so programs could not rely on it.
- **Never remove anything.** This is simpler, but one bad decision would stay forever.
- **Remove things without deprecating them first.** Files would stop working with an update, without a time in which both ways to write them work.
- **Name the features that a file uses.** Older programs could then read more files. The list would have to be kept up to date by hand, and there would be many combinations to test.
- **Require a registered prefix for `x-` keys.** It would rule out conflicts. Someone would have to run the registry, and a person with a map of one building would have to register first.
- **Allow `x-` words at the start of a statement.** Programs could then add things such as furniture. Other programs would leave them out, and the same file would give different maps.

## Prior art

- JavaScript has no version in its files. New syntax only uses what was an error before, so that old web pages keep working.
- Rust keeps removed syntax in older editions, which a project names in one place. `cargo fix` rewrites the code for a newer edition.
- HTTP headers, email headers, and media types used an `X-` prefix for private names. RFC 6648 advises against it for new protocols, because names with the prefix became so common that they could not be renamed when they became standard. Layia accepts this problem: a standard key gets a new name without `x-`, and the old key keeps working for the programs that use it.
- Compose files and OpenAPI documents also allow keys that start with `x-` for information of other programs.

## Unresolved questions

None.

## Future possibilities

- Standard keys for information that many programs keep in `x-` keys.
