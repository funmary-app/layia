:::kiritan{locale=en}
# LAYIA RFC 0008: Versions and extensions
:::
:::kiritan{locale=ja}
# LAYIA RFC 0008: バージョンと拡張
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/13
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/13
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC says when the number after `format` goes up, which versions a parser reads, and how programs can add their own information with `x-` keys.
:::
:::kiritan{locale=ja}
## 概要

`format` の番号をいつ上げるか、パーサーがどのバージョンを読むか、プログラムが独自の情報を `x-` のキーでどう足せるかを定めます。
:::

:::kiritan{locale=en}
## Motivation

RFC 0003 requires `format` in every file, but does not say what a new number means. Without a rule, an author cannot know whether a file will still be readable in a few years, and a program cannot know which number to write.

JSON shows what happens when a format cannot grow: JSON5, JSONC, and others added comments in different ways, and each needs its own parser. LAYIA needs one way to change, and one place for information that belongs to a single program.
:::
:::kiritan{locale=ja}
## 動機

RFC 0003 では、すべてのファイルに `format` を書くと決めました。しかし、新しい番号が何を意味するのかは決めていません。決まりがないと、書いたファイルを数年後にも読めるのかが、書き手には分かりません。プログラムも、どの番号を書けばよいか分かりません。

形式を広げる方法がないとどうなるかは、JSON を見ると分かります。JSON5 や JSONC などが、それぞれ違うやり方でコメントを書けるようにして、別々のパーサーが必要になりました。LAYIA には、形式を変える 1 つの方法と、1 つのプログラムだけが使う情報を書く場所が必要です。
:::

:::kiritan{locale=en}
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
:::
:::kiritan{locale=ja}
## 使い方

ファイルには、どのバージョンに従っているかを書きます。

```text
format: 0

floor 1 {
  [Reading room] at 0,0 12x8 { x-library-shelf: "A-12" }
}
```

バージョン 0 は未完成の形式です。バージョン 1 ができると、その決まりはもう変わりません。`format: 1` のファイルの意味はそのまま残り、バージョン 2 や 3 のパーサーでも読めます。

`x-library-shelf` は、ある図書館が自分のプログラムのために決めたキーです。どのパーサーも受け入れ、ほかのプログラムは無視します。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the sections "Versions" and "Extensions" to the [specification](../../spec/en/layia.md). Two rules that were in the section "Properties" move there.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「バージョン」と「拡張」の章を加えます。「情報」の章にあった 2 つの決まりは、そこへ移します。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/versions/`](../../tests/versions). They cover the errors for other versions and the keys that start with `x-`. The rules for version 1 and later get their tests when version 1 exists.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/versions/`](../../tests/versions) にあります。ほかのバージョンのエラーと、`x-` で始まるキーを確かめます。バージョン 1 からの決まりのテストは、バージョン 1 ができるときに加えます。
:::

:::kiritan{locale=en}
## Design goals

- **No dialects.** A parser cannot add syntax, and `x-` keys cannot change what the rest of the file means. Two programs that read the same file always get the same map.
- **Learning.** The version is one number. Authors do not have to know which feature came in which release.
- **Git.** A parser for a later version still reads an old file, so nobody has to rewrite a folder of maps to update a program.
:::
:::kiritan{locale=ja}
## 目標との関係

- **方言を作らない:** パーサーは文法を足せず、`x-` のキーはファイルのほかの部分の意味を変えられません。同じファイルを読めば、どのプログラムでも同じ地図になります。
- **覚えること:** バージョンは 1 つの数です。どの機能がどのリリースで入ったかを、書き手が覚える必要はありません。
- **Git:** あとのバージョンのパーサーも古いファイルを読めるので、プログラムを更新するために、たくさんの地図を書き直さずに済みます。
:::

:::kiritan{locale=en}
## Compatibility

No file in version 0 changes its meaning. When version 1 is released, files with `format: 0` become errors in parsers for version 1. Their authors have to change the number, and anything else that changed in the meantime.
:::
:::kiritan{locale=ja}
## 互換性

バージョン 0 のファイルの意味は変わりません。バージョン 1 ができると、そのパーサーは `format: 0` のファイルをエラーにします。書き手は、番号と、それまでに変わったところを直す必要があります。
:::

:::kiritan{locale=en}
## Drawbacks

- A file that uses one new key cannot be read by older programs at all, even if they could show the rest of the map.
- A parser for a late version has to keep the rules of all earlier ones.
- Files written for version 0 stop working at version 1, even those that need no other change.
- Nothing prevents two programs from using the same `x-` key for different things.
:::
:::kiritan{locale=ja}
## 欠点

- 新しいキーを 1 つ使っただけで、古いプログラムではファイル全体を読めなくなります。残りの地図は表示できるはずの場合でも同じです。
- あとのバージョンのパーサーは、それまでのすべてのバージョンの決まりを持ち続けることになります。
- バージョン 0 のファイルは、番号のほかに直すところがなくても、バージョン 1 のパーサーでは読めません。
- 2 つのプログラムが、同じ `x-` のキーを違う意味で使うことは防げません。
:::

:::kiritan{locale=en}
## Alternatives

- **Use two numbers, such as `1.2`.** The second number would stand for additions that older parsers can skip. RFC 0003 makes unknown keys errors, so that typing mistakes are found, and an older parser therefore cannot skip anything.
- **Leave out the version, and only ever add to the format.** An older parser would report a new key as a mistake and could not say that the file needs a newer program.
- **Let parsers for version 1 read version 0.** The rules of version 0 changed several times. A parser could not know which of them a file follows.
- **Name the features that a file uses.** Older programs could then read more files. The list would have to be kept up to date by hand, and there would be many combinations to test.
- **Require a registered prefix for `x-` keys.** It would rule out conflicts. Someone would have to run the registry, and a person with a map of one building would have to register first.
- **Allow `x-` words at the start of a statement.** Programs could then add things such as furniture. Other programs would leave them out, and the same file would give different maps.
:::
:::kiritan{locale=ja}
## ほかの案

- **`1.2` のように 2 つの数を使う。** 2 つ目の数は、古いパーサーが読み飛ばせる追加を表すことになります。しかし、RFC 0003 では、書き間違いを見つけられるように、知らないキーをエラーにしています。そのため、古いパーサーが読み飛ばせる追加はありません。
- **バージョンを書かず、形式には足すだけにする。** 古いパーサーは、新しいキーを書き間違いとして知らせます。新しいプログラムが要ることは伝えられません。
- **バージョン 1 のパーサーでもバージョン 0 を読めるようにする。** バージョン 0 の決まりは何度も変わっています。ファイルがどの時点の決まりに従っているのか、パーサーには分かりません。
- **ファイルで使う機能の名前を書く。** 古いプログラムで読めるファイルが増えます。しかし、機能の一覧を手で直し続けることになり、確かめる組み合わせも増えます。
- **`x-` のキーに、登録した名前を付けさせる。** 名前の衝突を防げます。しかし、登録を受け付ける人が必要です。1 つの建物の地図を書きたいだけの人も、先に登録することになります。
- **`x-` で始まる文を書けるようにする。** 家具などをプログラムごとに足せます。しかし、ほかのプログラムはそれを表示しないので、同じファイルから違う地図ができます。
:::

:::kiritan{locale=en}
## Prior art

- HTTP headers, email headers, and media types used an `X-` prefix for private names. RFC 6648 advises against it for new protocols, because names with the prefix became so common that they could not be renamed when they became standard. LAYIA accepts this problem: a standard key gets a new name without `x-`, and a file needs a new `format` to use it anyway.
- Compose files and OpenAPI documents also allow keys that start with `x-` for information of other programs.
:::
:::kiritan{locale=ja}
## 前例

- HTTP ヘッダー、メールのヘッダー、メディアタイプでは、独自の名前の先頭に `X-` を付けていました。RFC 6648 は、新しいプロトコルではこれを勧めていません。`X-` の付いた名前が広まると、標準になっても名前を変えられなくなったためです。LAYIA では、標準のキーに `x-` のない新しい名前を付けます。そのキーを使うには、どのみち新しい `format` が必要なので、この問題は受け入れます。
- Compose のファイルと OpenAPI の文書でも、`x-` で始まるキーに、ほかのプログラムの情報を書けます。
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

- A tool that rewrites a file for a later version.
- Standard keys for information that many programs keep in `x-` keys.
:::
:::kiritan{locale=ja}
## 今後の可能性

- ファイルを、あとのバージョンに合わせて書き直すツール。
- 多くのプログラムが `x-` のキーに書いている情報のための、標準のキー。
:::
