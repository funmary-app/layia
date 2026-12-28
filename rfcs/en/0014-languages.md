# Layia RFC 0014: Names in several languages

**English** | [日本語](../ja/0014-languages.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/25
- Supersedes: none
- Superseded by: none

## Summary

This RFC adds keys for translations, such as `name-en`, `alt-en`, and `building-en`, and the key `language`, which says in which language the rest of the file is.

## Motivation

Visitors who cannot read the language of a building need a map more than anyone else. Many buildings already have signs in two or more languages. Today the author can only put both into one name, as in `[図書館 Library]`, or into `alias`. A program cannot tell which part to show, and does not know the language, which a screen reader needs in order to pronounce a name.

## Guide

Say once in which language the file is, and add names in other languages where there are any:

```text
format: 0
language: "ja"
building: "本部棟"
building-en: "Main Building"
floor 1 [1階] {
  name-en: "First floor"
  [図書館] at 0,0 4x3 { name-en: "Library"; name-zh-hant: "圖書館" }
  [101] at 4,0 4x3
}
```

Room 101 needs no translation. A program shows its name as it is in every language.

The part after `name-` is a language tag. Common ones are `en` for English, `ja` for Japanese, `ko` for Korean, `zh-hans` and `zh-hant` for Chinese in simplified and traditional characters, and `es` for Spanish. These are not country codes: Japanese is `ja`, not `jp`.

Floors that share a plan can share a translation as well:

```text
floor 3..10 [{floor}階] {
  name-en: "Floor {floor}"
}
```

## Specification

This RFC adds the section "Languages" to the [specification](../../spec/en/layia.md), and four rows to its table of keys.

### Test cases

The files are in [`tests/languages/`](../../tests/languages).

## Design goals

- **Readable as text.** A translation stands next to the name that it translates.
- **Small diffs.** Adding a language adds lines and does not change the existing ones, if every key is on its own line.
- **Little effort to write.** Only rooms whose names differ between languages need a translation.
- **Easy for AI models.** A model that is asked to translate a map only has to add keys.

## Compatibility

All files keep their meaning. The new keys were errors before.

## Drawbacks

- With many languages, the block of a room gets long, and the plan is harder to see in the text.
- Rooms with the same name, such as toilets, need the same translation again and again, unless they are in one row, column, or ring.
- Translators work in the same file as the people who maintain the map.
- A parser accepts tags that do not exist, such as `jp`.

## Alternatives

- **Use the tag alone as the key, as in `en: "Library"`.** This is shorter, but does not say whether it translates the name or `alt`. Every new key of the format could also collide with a language.
- **Write `name:en`, as OpenStreetMap does.** In Layia, the `:` ends the key.
- **Put all languages into the brackets, as in `[ja: 図書館, en: Library]`.** Names would need more characters with a special meaning, and lines would get long.
- **Collect the translations at the end of the file or in a file of their own.** This suits translators, and the plan stays short. Every room with a translation would need an ID, though, and a renamed room would keep its old translation, because nobody sees the two together.
- **Require `language` in files with translations.** Programs would always know the language. But a file with an English name for each room is already useful without it.
- **Check that a language exists.** The registry changes, so an old parser would refuse new languages.
- **Accept uppercase letters, as in `zh-Hant`.** This is the usual style, but keys are written in lowercase in Layia, and one tag would have several spellings.
- **Translate `alias` too.** Search works better if it looks at the words of all languages at once.
- **Do nothing.** Programs could agree on keys such as `x-name-en`, but each would choose its own.

## Prior art

- OpenStreetMap writes the name in the local language as `name` and others as [`name:en`](https://wiki.openstreetmap.org/wiki/Multilingual_names), `name:ru`, and so on.
- In [IMDF](https://docs.ogc.org/cs/20-094/), every name is an object with language tags as keys, even if there is only one language.
- HTML says the language of a page once, with `lang`.

## Unresolved questions

None.

## Future possibilities

- A tool that lists the names without a translation.
- Reading aids for names, such as furigana.
