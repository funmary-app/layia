:::kiritan{locale=en}
# Layia RFC 0017: Wrapping names
:::
:::kiritan{locale=ja}
# Layia RFC 0017: 名前の折り返し
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/74
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-30
- 議論: https://github.com/funmary-app/layia/pull/74
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds the mark `{wrap}` to names. It says where a name can be broken into lines.
:::
:::kiritan{locale=ja}
## 概要

名前の中に書く `{wrap}` という印を加えます。名前を複数の行に分けるときに、折り返してよい場所を表します。
:::

:::kiritan{locale=en}
## Motivation

A long name in a small room needs several lines. In languages that are written without spaces, such as Japanese, Chinese, and Thai, a program cannot see where a word ends. In a room of 3 by 5, `draw` breaks 心理学実験室 (psychology laboratory) into 心理, 学実, and 験室, which is hard to read. It should be 心理学 and 実験室.

The file has no way to say this. An author can only add a key such as `x-lines: "心理学/実験室"`, which repeats the whole name, and which only the author's own program understands.
:::
:::kiritan{locale=ja}
## 動機

小さい部屋に長い名前を入れるには、何行かに分ける必要があります。日本語、中国語、タイ語のように単語の間を空けない言語では、単語の切れ目がプログラムには分かりません。`draw` は、3 × 5 の部屋の「心理学実験室」を「心理」「学実」「験室」に分けます。読みやすいのは「心理学」と「実験室」です。

今の形式には、これを書く方法がありません。`x-lines: "心理学/実験室"` のような独自のキーを足すしかなく、名前全体を 2 回書くことになります。しかも、そのキーを読めるのは、書いた人のプログラムだけです。
:::

:::kiritan{locale=en}
## Guide

Write `{wrap}` where a line can end:

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

The name is still 心理学実験室. If there is enough room, it stays on one line.
:::
:::kiritan{locale=ja}
## 使い方

折り返してよいところに `{wrap}` と書きます。

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

名前は「心理学実験室」のままです。1 行で入る広さがあれば、折り返しません。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Places where a name can wrap" to the [specification](../../spec/en/layia.md).
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「名前を折り返す場所」の節を加えます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/wrapping/`](../../../tests/wrapping).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/wrapping/`](../../../tests/wrapping) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Readable as text.** `{wrap}` is a word, and it is at the place that it is about.
- **Little effort to write.** The name is written once. The mark also works in a row, a ring, and a range, where a block belongs to several names.
- **Any building.** The mark does not depend on a language.
- **Small diffs.** Renaming a room changes one place.
:::
:::kiritan{locale=ja}
## 目標との関係

- **テキストのまま読める:** `{wrap}` は英単語で、折り返す場所そのものに書いてあります。
- **書く手間が少ない:** 名前は 1 回だけ書きます。複数の名前が 1 つのブロックを共有する並び、輪、連番でも使えます。
- **どの建物も書ける:** 言語に左右されません。
- **差分が小さい:** 部屋の名前を変えるときに直すのは、1 か所だけです。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. A `{` without a `\` was an error before, except in `{floor}`.

In the result, `name` and `names` stay free of the mark, so a program that does not know `wrap` and `wraps` works as before.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`\` のない `{` は、`{floor}` を除いてこれまでエラーでした。

パーサーが返す `name` と `names` に、印は残りません。`wrap` と `wraps` を知らないプログラムも、これまでどおりに動きます。
:::

:::kiritan{locale=en}
## Drawbacks

- Searching the text of a file for 心理学実験室 does not find `[心理学{wrap}実験室]`.
- An author has to add the mark by hand to each name that wraps badly.
:::
:::kiritan{locale=ja}
## 欠点

- ファイルのテキストを「心理学実験室」で検索しても、`[心理学{wrap}実験室]` は見つかりません。
- 折り返しの悪い名前には、書く人が 1 つずつ印を付けることになります。
:::

:::kiritan{locale=en}
## Alternatives

- **A key with the lines, such as `lines: "心理学", "実験室"`.** It repeats the name, and the two can become different. It cannot be used in a row or a range, where a block belongs to several names.
- **`\n` in the name.** It is known from programming languages, where it always starts a new line. Here, the name can also stay on one line.
- **An invisible character, such as a zero-width space or a soft hyphen.** Unicode has them for this purpose. Nobody can see in an editor where they are, and they would stay in `name`, so that a search does not find the room.
- **A single character, such as `|` or `/`.** It is shorter, but both appear in names, and the reader has to know what it means.
- **`<wbr>`, as in HTML.** It is less known than HTML itself, and nothing else in a name is HTML.
- **Force a new line at the mark.** The best number of lines depends on the size of the room, the font, and the screen, which the author of the file does not know.
- **Let `draw` find the words.** This needs a dictionary for each language, which would make the parser many times larger, and it would still be wrong for proper names.
- **Do nothing.** Every program would need a key of its own.
:::
:::kiritan{locale=ja}
## ほかの案

- **`lines: "心理学", "実験室"` のようなキーで行を書く。** 名前を 2 回書くので、片方だけ直して食い違うことがあります。1 つのブロックが複数の名前に付く並びや連番では使えません。
- **名前に `\n` を書く。** プログラミング言語でよく知られていますが、必ず改行するという意味です。ここでは、1 行のままでもかまいません。
- **ゼロ幅スペースやソフトハイフンのような、見えない文字を使う。** Unicode がこのために用意した文字です。しかし、エディターではどこにあるか見えません。`name` にも残るので、検索で部屋が見つからなくなります。
- **`|` や `/` のような 1 文字にする。** 短く書けますが、どちらも名前に出てくる文字です。意味も、知らないと分かりません。
- **HTML と同じ `<wbr>` にする。** HTML を知っていても、`<wbr>` を知らない人は多くいます。名前の中のほかの書き方は、HTML ではありません。
- **印のところで必ず改行する。** 何行が読みやすいかは、部屋の大きさ、フォント、画面によって変わります。ファイルを書く人には分かりません。
- **`draw` が単語の切れ目を見つける。** 言語ごとの辞書が要るので、パーサーが何倍もの大きさになります。固有名詞では、それでも間違えます。
- **何もしない。** プログラムごとに、独自のキーが要ります。
:::

:::kiritan{locale=en}
## Prior art

- HTML has [`<wbr>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/wbr), which also allows a new line without forcing one.
- Unicode has the zero-width space (U+200B) for the same purpose.
:::
:::kiritan{locale=ja}
## 前例

- HTML の [`<wbr>`](https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/wbr) も、改行してよい場所を表します。必ず改行するわけではありません。
- Unicode には、同じ目的のゼロ幅スペース (U+200B) があります。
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

- The same mark in `building`, `alt`, and `alias`, if a use for it appears.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 使い道が見つかれば、`building`、`alt`、`alias` でも同じ印を使えるようにする。
:::
