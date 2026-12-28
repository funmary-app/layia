:::kiritan{locale=en}
# LAYIA RFC 0014: Names in several languages
:::
:::kiritan{locale=ja}
# LAYIA RFC 0014: 複数の言語での名前
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/25
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/25
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds keys for translations, such as `name-en`, `alt-en`, and `building-en`, and the key `language`, which says in which language the rest of the file is.
:::
:::kiritan{locale=ja}
## 概要

翻訳を書くキーとして、`name-en`、`alt-en`、`building-en` などを加えます。ファイルのほかの部分がどの言語かを書く `language` というキーも加えます。
:::

:::kiritan{locale=en}
## Motivation

Visitors who cannot read the language of a building need a map more than anyone else. Many buildings already have signs in two or more languages. Today the author can only put both into one name, as in `[図書館 Library]`, or into `alias`. A program cannot tell which part to show, and does not know the language, which a screen reader needs in order to pronounce a name.
:::
:::kiritan{locale=ja}
## 動機

建物で使われている言語を読めない人ほど、地図を必要とします。2 つ以上の言語で案内を出している建物も多くあります。今は、`[図書館 Library]` のように 1 つの名前に両方を書くか、`alias` に書くしかありません。プログラムは、どの部分を表示すればよいか分かりません。どの言語かも分からないので、スクリーンリーダーが正しく読み上げられません。
:::

:::kiritan{locale=en}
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
:::
:::kiritan{locale=ja}
## 使い方

ファイルの言語を 1 回だけ書き、ほかの言語の名前がある部屋に、それを足します。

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

101 のような部屋に翻訳は要りません。どの言語でも、そのままの名前が表示されます。

`name-` の後ろに書くのは言語タグです。よく使うのは、英語の `en`、日本語の `ja`、韓国語の `ko`、中国語の `zh-hans` (簡体字) と `zh-hant` (繁体字)、スペイン語の `es` などです。国のコードではないので、日本語は `jp` ではなく `ja` です。

同じ間取りの階は、翻訳もまとめて書けます。

```text
floor 3..10 [{floor}階] {
  name-en: "Floor {floor}"
}
```
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Languages" to the [specification](../../spec/en/layia.md), and four rows to its table of keys.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「言語」の章を加え、キーの表に 4 行を足します。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/languages/`](../../tests/languages).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/languages/`](../../tests/languages) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Readable as text.** A translation stands next to the name that it translates.
- **Small diffs.** Adding a language adds lines and does not change the existing ones, if every key is on its own line.
- **Little effort to write.** Only rooms whose names differ between languages need a translation.
- **Easy for AI models.** A model that is asked to translate a map only has to add keys.
:::
:::kiritan{locale=ja}
## 目標との関係

- **テキストのまま読める:** 翻訳は、元の名前のすぐそばにあります。
- **差分が小さい:** キーを 1 行に 1 つずつ書いていれば、言語を増やしても行が増えるだけです。元の行は変わりません。
- **書く手間が少ない:** 翻訳が要るのは、言語によって名前が変わる部屋だけです。
- **AI に書かせやすい:** 地図の翻訳を頼まれた AI は、キーを足すだけで済みます。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. The new keys were errors before.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。新しいキーは、これまでエラーでした。
:::

:::kiritan{locale=en}
## Drawbacks

- With many languages, the block of a room gets long, and the plan is harder to see in the text.
- Rooms with the same name, such as toilets, need the same translation again and again, unless they are in one row, column, or ring.
- Translators work in the same file as the people who maintain the map.
- A parser accepts tags that do not exist, such as `jp`.
:::
:::kiritan{locale=ja}
## 欠点

- 言語が多いと部屋のブロックが長くなり、テキストから間取りを読み取りにくくなります。
- トイレのように同じ名前の部屋には、同じ翻訳を何度も書くことになります。1 つの並びに入っている部屋なら、まとめて書けます。
- 翻訳する人と地図を直す人が、同じファイルを編集することになります。
- `jp` のように、実際にはないタグも受け付けます。
:::

:::kiritan{locale=en}
## Alternatives

- **Use the tag alone as the key, as in `en: "Library"`.** This is shorter, but does not say whether it translates the name or `alt`. Every new key of the format could also collide with a language.
- **Write `name:en`, as OpenStreetMap does.** In LAYIA, the `:` ends the key.
- **Put all languages into the brackets, as in `[ja: 図書館, en: Library]`.** Names would need more characters with a special meaning, and lines would get long.
- **Collect the translations at the end of the file or in a file of their own.** This suits translators, and the plan stays short. Every room with a translation would need an ID, though, and a renamed room would keep its old translation, because nobody sees the two together.
- **Require `language` in files with translations.** Programs would always know the language. But a file with an English name for each room is already useful without it.
- **Check that a language exists.** The registry changes, so an old parser would refuse new languages.
- **Accept uppercase letters, as in `zh-Hant`.** This is the usual style, but keys are written in lowercase in LAYIA, and one tag would have several spellings.
- **Translate `alias` too.** Search works better if it looks at the words of all languages at once.
- **Do nothing.** Programs could agree on keys such as `x-name-en`, but each would choose its own.
:::
:::kiritan{locale=ja}
## ほかの案

- **`en: "Library"` のように、タグだけをキーにする。** 短く書けます。しかし、名前の翻訳か `alt` の翻訳かが分かりません。形式に新しいキーを足すたびに、どこかの言語とぶつかるおそれもあります。
- **OpenStreetMap のように `name:en` と書く。** LAYIA では、`:` でキーが終わります。
- **`[ja: 図書館, en: Library]` のように、角括弧の中に並べる。** 名前の中で特別な意味を持つ文字が増えます。行も長くなります。
- **翻訳をファイルの最後や、別のファイルにまとめる。** 翻訳する人には扱いやすく、間取りも短いままです。しかし、翻訳のあるすべての部屋に ID が要ります。名前と翻訳が離れているので、部屋の名前を変えたときに古い翻訳が残りやすくなります。
- **翻訳のあるファイルでは `language` を必須にする。** プログラムは必ず言語が分かります。しかし、部屋に英語名を足しただけのファイルも、それだけで役に立ちます。
- **実際にある言語かを確かめる。** 言語の登録簿は変わるので、古いパーサーが新しい言語を断ることになります。
- **`zh-Hant` のような大文字も認める。** タグの書き方としては一般的です。しかし、LAYIA のキーは小文字です。同じタグに何通りもの書き方ができてしまいます。
- **`alias` も翻訳できるようにする。** 検索では、すべての言語の言葉を一度に調べるほうが見つけやすくなります。
- **何もしない。** `x-name-en` のようなキーを使えますが、プログラムごとに違うキーになります。
:::

:::kiritan{locale=en}
## Prior art

- OpenStreetMap writes the name in the local language as `name` and others as [`name:en`](https://wiki.openstreetmap.org/wiki/Multilingual_names), `name:ru`, and so on.
- In [IMDF](https://docs.ogc.org/cs/20-094/), every name is an object with language tags as keys, even if there is only one language.
- HTML says the language of a page once, with `lang`.
:::
:::kiritan{locale=ja}
## 前例

- OpenStreetMap では、現地の言語での名前を `name` に、ほかの言語での名前を [`name:en`](https://wiki.openstreetmap.org/wiki/Multilingual_names) や `name:ru` などに書きます。
- [IMDF](https://docs.ogc.org/cs/20-094/) の名前は、言語が 1 つだけでも、言語タグをキーにしたオブジェクトです。
- HTML では、ページの言語を `lang` に 1 回書きます。
:::

:::kiritan{locale=en}
## Unresolved questions

None.
:::
:::kiritan{locale=ja}
## 未解決の問題

ありません。
:::

:::kiritan{locale=en}
## Future possibilities

- A tool that lists the names without a translation.
- Reading aids for names, such as furigana.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 翻訳のない名前を一覧にするツール。
- ふりがなのような、名前の読み方。
:::
