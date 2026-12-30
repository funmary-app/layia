:::kiritan{locale=en}
# Layia RFC 0008: Changes and extensions
:::
:::kiritan{locale=ja}
# Layia RFC 0008: 変更と拡張
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/13
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 議論: https://github.com/funmary-app/layia/pull/13
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC says how the format can change without breaking files, and how programs can add their own information with `x-` keys. Files do not contain a version.
:::
:::kiritan{locale=ja}
## 概要

すでに書いたファイルを使えるままにして、形式をどう変えていくかを定めます。プログラムが独自の情報を `x-` のキーで足す方法も定めます。ファイルにはバージョンを書きません。
:::

:::kiritan{locale=en}
## Motivation

A map of a building is used for years. Its author has to know whether it will still be readable after the next release, and what to do if it is not.

JSON shows what happens when a format cannot grow: JSON5, JSONC, and others added comments in different ways, and each needs its own parser. Layia needs one way to change, and one place for information that belongs to a single program.
:::
:::kiritan{locale=ja}
## 動機

建物の地図は何年も使います。書き手には、次のリリースのあとも読めるのか、読めなくなるなら何をすればよいのかが分かっている必要があります。

形式を広げる方法がないとどうなるかは、JSON を見ると分かります。JSON5 や JSONC などが、それぞれ違うやり方でコメントを書けるようにして、別々のパーサーが必要になりました。Layia には、形式を変える 1 つの方法と、1 つのプログラムだけが使う情報を書く場所が必要です。
:::

:::kiritan{locale=en}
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
:::
:::kiritan{locale=ja}
## 使い方

ファイルには、最初から建物のことを書きます。

```text
building: "Example Library"

floor 1 {
  [Reading room] at 0,0 12x8 { x-library-shelf: "A-12" }
}
```

バージョンを書く行はありません。形式は JavaScript と同じように変わります。新しいリリースで書き方が増え、それまでの書き方もそのまま使えます。

形式の一部をやめるときは、先に非推奨にします。たとえば、`alias` を別のキーに置き換えるとします。まず、どちらも使えるリリースを出します。このリリースの `layia check` は、`alias` を書いた行を知らせます。`layia migrate` を実行すると、ファイルが書き換わります。`alias` を使えなくするのは、それよりあとのメジャーリリースです。

`x-library-shelf` は、ある図書館が自分のプログラムのために決めたキーです。どのパーサーも受け入れ、ほかのプログラムは無視します。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the sections "Changes to the format" and "Extensions" to the [specification](../../spec/en/layia.md).

The command `layia migrate` exists from the start, but leaves every file as it is, because nothing is deprecated. An RFC that deprecates something also says how the command rewrites it.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「形式の変更」と「拡張」の章を加えます。

`layia migrate` というコマンドは最初から用意しますが、非推奨のものがないので、どのファイルも変えません。何かを非推奨にする RFC では、このコマンドでの書き換え方も定めます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/extensions/`](../../../tests/extensions). They cover the keys that start with `x-`. Tests of valid files stay the same in later releases, because additions do not change what these files mean.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/extensions/`](../../../tests/extensions) にあります。`x-` で始まるキーを確かめます。書き方を足しても正しいファイルの意味は変わらないので、正しいファイルのテストは、あとのリリースでもそのまま残します。
:::

:::kiritan{locale=en}
## Design goals

- **No dialects.** A parser cannot add syntax, and `x-` keys cannot change what the rest of the file means. Two programs that read the same file always get the same map.
- **Learning.** The first line of a file already says something about the building. Authors do not need to know about versions.
- **Git.** A new release needs no changes in files. If something is deprecated, one command makes the change in all of them, and the diff shows nothing else.
:::
:::kiritan{locale=ja}
## 目標との関係

- **方言を作らない:** パーサーは文法を足せず、`x-` のキーはファイルのほかの部分の意味を変えられません。同じファイルを読めば、どのプログラムでも同じ地図になります。
- **覚えること:** ファイルの 1 行目から、建物のことを書けます。バージョンについて知っておく必要はありません。
- **Git:** 新しいリリースが出ても、ファイルを直さずに済みます。非推奨になったものは 1 つのコマンドでまとめて直せて、差分にはその変更だけが出ます。
:::

:::kiritan{locale=en}
## Compatibility

The rules above apply to every release from 1.0.0 on. Files with the line `format: 0`, which earlier versions of these RFCs had, are errors, and work again without the line.
:::
:::kiritan{locale=ja}
## 互換性

ここまでの決まりは、1.0.0 以降のすべてのリリースに当てはまります。これらの RFC の前の版に従って `format: 0` と書いたファイルは、エラーになります。その行を消せば読めます。
:::

:::kiritan{locale=en}
## Drawbacks

- A file that uses one new key cannot be read by older programs at all, even if they could show the rest of the map.
- An older program reports a new key as a mistake. It cannot tell the author that a newer program would accept it.
- A mistake in the design of the format stays for a long time, because it takes two releases to remove it.
- Nothing prevents two programs from using the same `x-` key for different things.
:::
:::kiritan{locale=ja}
## 欠点

- 新しいキーを 1 つ使っただけで、古いプログラムではファイル全体を読めなくなります。残りの地図は表示できるはずの場合でも同じです。
- 古いプログラムは、新しいキーを書き間違いとして知らせます。新しいプログラムなら読めることは伝えられません。
- 形式の設計に失敗があると、長く残ります。取り除くのに 2 つのリリースが要るためです。
- 2 つのプログラムが、同じ `x-` のキーを違う意味で使うことは防げません。
:::

:::kiritan{locale=en}
## Alternatives

- **Write a version in every file, as in `format: 1`.** An earlier version of this RFC required it. A parser could then say that a file needs a newer program, and could keep reading old files by their own rules. The maintainer decided against it: every file would start with a line that has nothing to do with the building. Parsers would also have to keep the rules of all earlier versions, although a format that only grows needs just one set.
- **Let an author add the version if they want to.** Most files would not have it, so programs could not rely on it.
- **Never remove anything.** This is simpler, but one bad decision would stay forever.
- **Remove things without deprecating them first.** Files would stop working with an update, without a time in which both ways to write them work.
- **Name the features that a file uses.** Older programs could then read more files. The list would have to be kept up to date by hand, and there would be many combinations to test.
- **Require a registered prefix for `x-` keys.** It would rule out conflicts. Someone would have to run the registry, and a person with a map of one building would have to register first.
- **Allow `x-` words at the start of a statement.** Programs could then add things such as furniture. Other programs would leave them out, and the same file would give different maps.
:::
:::kiritan{locale=ja}
## ほかの案

- **`format: 1` のように、すべてのファイルにバージョンを書く。** この RFC の前の版では必須でした。新しいプログラムが必要なファイルだと知らせたり、古いファイルをその時点の決まりで読み続けたりできます。しかし、どのファイルも、建物と関係のない行から始まることになるので、メンテナーが採らないことに決めました。パーサーが過去のすべてのバージョンの決まりを持ち続けることにもなります。足すだけの形式なら、決まりは 1 組で済みます。
- **書きたい人だけがバージョンを書けるようにする。** ほとんどのファイルには書かれないので、プログラムはこの情報を当てにできません。
- **何も削除しない。** 単純ですが、よくなかった決定が 1 つでもあると、ずっと残ります。
- **非推奨にせずに削除する。** 新旧どちらの書き方も使える期間がないので、更新したとたんにファイルが使えなくなります。
- **ファイルで使う機能の名前を書く。** 古いプログラムで読めるファイルが増えます。しかし、機能の一覧を手で直し続けることになり、確かめる組み合わせも増えます。
- **`x-` のキーに、登録した名前を付けさせる。** 名前の衝突を防げます。しかし、登録を受け付ける人が必要です。1 つの建物の地図を書きたいだけの人も、先に登録することになります。
- **`x-` で始まる文を書けるようにする。** 家具などをプログラムごとに足せます。しかし、ほかのプログラムはそれを表示しないので、同じファイルから違う地図ができます。
:::

:::kiritan{locale=en}
## Prior art

- JavaScript has no version in its files. New syntax only uses what was an error before, so that old web pages keep working.
- Rust keeps removed syntax in older editions, which a project names in one place. `cargo fix` rewrites the code for a newer edition.
- HTTP headers, email headers, and media types used an `X-` prefix for private names. RFC 6648 advises against it for new protocols, because names with the prefix became so common that they could not be renamed when they became standard. Layia accepts this problem: a standard key gets a new name without `x-`, and the old key keeps working for the programs that use it.
- Compose files and OpenAPI documents also allow keys that start with `x-` for information of other programs.
:::
:::kiritan{locale=ja}
## 前例

- JavaScript のファイルには、バージョンを書きません。新しい文法には、それまでエラーだった書き方だけを使うので、古い Web ページもそのまま動きます。
- Rust は、やめた書き方を古いエディションに残します。どのエディションかは、プロジェクトの 1 か所に書きます。`cargo fix` で、新しいエディションに合わせてコードを書き換えられます。
- HTTP ヘッダー、メールのヘッダー、メディアタイプでは、独自の名前の先頭に `X-` を付けていました。RFC 6648 は、新しいプロトコルではこれを勧めていません。`X-` の付いた名前が広まると、標準になっても名前を変えられなくなったためです。Layia では、標準のキーに `x-` のない新しい名前を付けます。元のキーも、それを使うプログラムのために残ります。そのため、この問題は受け入れます。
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

- Standard keys for information that many programs keep in `x-` keys.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 多くのプログラムが `x-` のキーに書いている情報のための、標準のキー。
:::
