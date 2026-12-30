:::kiritan{locale=en}
# Layia RFC 0003: Core syntax
:::
:::kiritan{locale=ja}
# Layia RFC 0003: 基本の文法
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/5
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 議論: https://github.com/funmary-app/layia/pull/5
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC defines how a Layia file is written: statements, blocks in braces, comments, text in quotation marks, properties, floors, and rooms that are rectangles or points. It also creates [`spec/`](../../spec/en/layia.md) and [`tests/`](../../../tests). Other shapes, runs of rooms, floors that share a plan, warnings, and the rules for changes to the format each get an RFC of their own.
:::
:::kiritan{locale=ja}
## 概要

Layia のファイルの書き方を定めます。対象は、文、波括弧のブロック、コメント、引用符で囲む文字、情報、階、そして長方形か点で表す部屋です。[`spec/`](../../spec/ja/layia.md) と [`tests/`](../../../tests) も、この RFC で作ります。ほかの形、部屋の並び、同じ間取りの階、警告、形式を変えるときの決まりは、それぞれ別の RFC で定めます。
:::

:::kiritan{locale=en}
## Motivation

RFC 0002 says what Layia is for, but nothing can be written yet. Someone who wants to describe a small library needs to name its floors and rooms, say where they are, and add a description for people who cannot see the map. Every later RFC adds to this base, so it has to settle the questions that affect all of them: how a statement ends, how contents are grouped, and what happens to a mistake.
:::
:::kiritan{locale=ja}
## 動機

RFC 0002 は Layia の目的を定めましたが、まだ何も書けません。小さな図書館の地図を書くには、階と部屋に名前を付け、位置を示し、地図を見られない人への説明を添えられる必要があります。あとの RFC は、どれもこの文法に書き足します。そのため、文の終わり方、中身のまとめ方、間違いの扱いのように、すべてに関わることを先に決めます。
:::

:::kiritan{locale=en}
## Guide

```text
building: "Example Library"

floor 1 [Ground floor] {
  // North side
  [Reading room] #reading at 0,0 12x8 .hall {
    alt: "A large room with windows along the north wall"
    alias: "Study room", "Quiet room"
    [Printer corner] at 9,5 3x3 .facility
  }
  [Storage] at 12,0 4x8 .storage { alt: "Staff only" }
  [Main entrance] at 6,8 .entrance  // a point, because it has no size
}
```

A file starts with what is true for the whole building, such as its name. A floor and a room each take one line, and what belongs to them goes between `{` and `}`.

A room is its name in brackets, followed by where it is, how big it is, and what kind of room it is. The reading room starts at the top left corner of the floor, is 12 wide and 8 deep, and is a hall. The printer corner is inside it, so its position is counted from the corner of the reading room. `#reading` is an ID, which tells rooms with the same name apart.

Text that is not a name goes in quotation marks, either `"` or `'`. Numbers do not. Everything after `//` is a comment.

A short block fits on one line. Put `;` between statements that share a line:

```text
[Storage] at 12,0 4x8 { alt: "Staff only"; alias: "Stock room" }
```
:::
:::kiritan{locale=ja}
## 使い方

```text
building: "Example Library"

floor 1 [Ground floor] {
  // North side
  [Reading room] #reading at 0,0 12x8 .hall {
    alt: "A large room with windows along the north wall"
    alias: "Study room", "Quiet room"
    [Printer corner] at 9,5 3x3 .facility
  }
  [Storage] at 12,0 4x8 .storage { alt: "Staff only" }
  [Main entrance] at 6,8 .entrance  // a point, because it has no size
}
```

ファイルの最初には、名前のような建物全体の情報を書きます。階や部屋は 1 行に 1 つ書き、その中身を `{` と `}` で囲みます。

部屋は、角括弧で囲んだ名前のあとに、位置、大きさ、種類の順に書きます。閲覧室 (Reading room) は、階の左上の角から始まる幅 12、奥行き 8 の部屋で、種類はホールです。印刷コーナー (Printer corner) は閲覧室の中にあるので、閲覧室の角から数えた位置を書きます。`#reading` は、同じ名前の部屋を見分けるための ID です。

名前以外の文字は、`"` か `'` の引用符で囲みます。数は囲みません。`//` から後ろはコメントです。

短いブロックは 1 行に書けます。同じ行に 2 つ以上の文を書くときは、間に `;` を置きます。

```text
[Storage] at 12,0 4x8 { alt: "Staff only"; alias: "Stock room" }
```
:::

:::kiritan{locale=en}
## Specification

The full rules are in the [specification](../../spec/en/layia.md), which this RFC creates. The main ones are:

- A statement ends at a line break or `;`. Blocks are written in braces, on one line or several. Indentation has no meaning.
- Nothing is required. An empty file is a building about which nothing is known.
- The parts of a room are always in the order `[NAME] #ID at X,Y WIDTHxHEIGHT .KIND`. Later RFCs add parts to this order without changing it.
- Every mistake is an error with a line number. This includes keys that the specification does not define. Keys that start with `x-` are free for authors to use.
- In names and strings, `{` is reserved for placeholders. In names, `..` is reserved for ranges. RFCs 0005 and 0006 define them. Until then, both are errors unless they are written with `\`.
- Characters that cannot be seen and that programs treat in different ways are errors, such as control characters and the line separator U+2028. The number of a line is then the same in every editor.
- Numbers have at most 9 digits before the decimal point and 6 after it, and blocks are at most 64 deep. With fixed limits, a file that one parser accepts is not too large or too deep for another.
:::
:::kiritan{locale=ja}
## 仕様

すべての決まりは、この RFC で作る[仕様](../../spec/ja/layia.md)にあります。主なものは次のとおりです。

- 文は改行か `;` で終わります。ブロックは波括弧で囲み、1 行に書いても複数の行に分けてもかまいません。字下げに意味はありません。
- 必ず書かなければならないものはありません。空のファイルは、何も分かっていない建物を表します。
- 部屋の要素は、必ず `[名前] #ID at X,Y 幅x高さ .種類` の順に書きます。あとの RFC は、この順を変えずに要素を足します。
- 間違いは、すべて行番号の付いたエラーにします。仕様にないキーもエラーです。`x-` で始まるキーは、書き手が自由に使えます。
- 名前と文字列の中の `{` は置き換えのため、名前の中の `..` は連番のために取っておきます。それぞれ RFC 0006 と RFC 0005 で定めます。それまでは、`\` を付けずに書くとエラーです。
- 制御文字や行区切りの U+2028 のように、目に見えず、プログラムによって扱いが違う文字はエラーです。そのため、行番号はどのエディターでも同じになります。
- 数は、小数点の前が 9 桁まで、後ろが 6 桁までです。ブロックの入れ子は 64 段までです。上限を決めておくと、あるパーサーが読めるファイルを、別のパーサーが大きすぎる、深すぎるという理由で断ることがなくなります。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/core/`](../../../tests/core). They cover each rule above with valid files and with files that have one mistake each.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/core/`](../../../tests/core) にあります。上のそれぞれの決まりについて、正しいファイルと、間違いが 1 つだけあるファイルを用意しました。
:::

:::kiritan{locale=en}
## Design goals

- **Diffs.** Renaming, moving, or resizing a room changes one line. Adding a second property to a one-line block turns one line into four.
- **Learning.** The parts of a room look like CSS (`#id`, `.kind`), and the braces and `//` are familiar from many programming languages. New to everyone are `[NAME]` and `WIDTHxHEIGHT`.
- **Reading.** Names stand out because only names are in brackets. The nesting of blocks shows which room is inside which.
- **Mistakes.** The fixed order and the unknown-key rule catch typing errors such as `alais: "Study room"`, which would otherwise be lost without notice.

The braces favor clear structure over the second goal, little effort to write. Ten test maps grew from 338 lines with indentation to 368 lines with braces, mainly because of the closing braces. See "Alternatives" for the reason.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分:** 部屋の名前、位置、大きさを変えると、1 行だけが変わります。1 行のブロックに 2 つ目の情報を足すと、1 行が 4 行になります。
- **覚えること:** `#id` と `.種類` は CSS に似ています。波括弧と `//` は多くのプログラミング言語にあります。誰にとっても新しいのは、`[名前]` と `幅x高さ` です。
- **読みやすさ:** 角括弧で囲むのは名前だけなので、名前が目に入ります。どの部屋がどの部屋の中にあるかは、ブロックの入れ子で分かります。
- **間違い:** 順番を固定し、知らないキーをエラーにしたので、`alais: "Study room"` のような書き間違いを見つけられます。エラーにしなければ、気づかれないまま別名が失われます。

波括弧を選んだので、2 つ目の目標である書く手間の少なさより、構造の分かりやすさを優先したことになります。10 個の地図を試しに書き直すと、字下げでは合計 338 行だったものが、波括弧では 368 行になりました。増えたのは、主に閉じる波括弧の行です。理由は「ほかの案」に書きます。
:::

:::kiritan{locale=en}
## Compatibility

There are no earlier Layia files. Until the first version is final, files may stop working when later RFCs change the format, as RFC 0002 says.
:::
:::kiritan{locale=ja}
## 互換性

これより前の Layia のファイルはありません。RFC 0002 にあるとおり、最初のバージョンが確定するまでは、あとの RFC で形式が変わると、書いたファイルを読めなくなる場合があります。
:::

:::kiritan{locale=en}
## Drawbacks

- Closing braces take up lines, and a missing one is reported at the opening brace, which can be far from where it was forgotten.
- Two kinds of quotation marks, optional semicolons, and free line breaks allow the same map to look different in two files. Only a formatter makes them the same.
- A parser cannot skip what it does not know, so a file that uses a newer key does not open at all in an older parser.
- A name with an ellipsis has to use `…` or `\.\.\.`, because `..` is reserved.
:::
:::kiritan{locale=ja}
## 欠点

- 閉じる波括弧の分だけ行が増えます。また、閉じ忘れたときのエラーは開く波括弧の行に出るので、忘れた場所から離れている場合があります。
- 引用符が 2 種類あり、`;` は省けて、改行も自由なので、同じ地図でもファイルによって見た目が変わります。見た目をそろえるには整形ツールが要ります。
- 知らないものを読み飛ばさないので、新しいキーを使ったファイルは、古いパーサーではまったく開けません。
- `..` を取ってあるので、名前に省略の点を書くには、`…` か `\.\.\.` を使う必要があります。
:::

:::kiritan{locale=en}
## Alternatives

- **Show structure by indentation, as YAML and Python do.** It needs fewer lines. The maintainer decided against it because they do not like structure that depends on white space. Copying part of a file into another place would also mean fixing the indentation by hand.
- **Fix where braces go, such as always on several lines.** Files would look alike without a formatter. However, a room with a single description would take three lines.
- **Allow text without quotation marks.** It is shorter, but on one line it is not clear whether a `}` or a `//` belongs to the text.
- **Allow only `"`.** There would be one way to write a string. However, text that contains `"` would need `\"`. A formatter can unify the marks instead.
- **Write comments with `#`.** `#` already starts an ID, and it appears in names such as `Studio #3`.
- **Let the parts of a room be in any order.** This is easier to write, but the same room would look different from file to file.
- **Ignore unknown keys, or make them warnings.** Newer files would open in older parsers, but a misspelled key would be lost.
- **Read a lone `{` or `..` as ordinary text.** Fewer characters would need `\`. However, adding meaning to them later would change what existing files say.
- **Mark a point with a word such as `mark`.** A room without a size already says the same thing, and there is one word less to learn.
:::
:::kiritan{locale=ja}
## ほかの案

- **YAML や Python のように、字下げで構造を表す。** 行は少なくなります。しかし、メンテナーが、空白で構造を表す書き方を好まないため、採りませんでした。ファイルの一部を別の場所に写すときに、字下げを手で直す必要もあります。
- **波括弧の位置を固定する。** 必ず複数の行に分けるなどと決めれば、整形ツールがなくても見た目がそろいます。しかし、説明が 1 つだけの部屋にも 3 行が要ります。
- **引用符のない文字を認める。** 短く書けますが、1 行に書いたときに、`}` や `//` が文字の一部なのかどうかが分かりません。
- **引用符を `"` だけにする。** 文字列の書き方は 1 つになります。しかし、`"` を含む文字には `\"` が要ります。引用符は整形ツールでそろえられます。
- **コメントを `#` で書く。** `#` は ID の始まりに使います。`Studio #3` のような名前にも出てきます。
- **部屋の要素をどの順でも書けるようにする。** 書くのは楽ですが、同じ部屋の見た目がファイルごとに変わります。
- **知らないキーを無視するか、警告にする。** 新しいファイルを古いパーサーで開けますが、書き間違えたキーの内容が失われます。
- **`{floor}` や連番の形になっていない `{` と `..` を、普通の文字として読む。** `\` を付ける場面は減ります。しかし、あとで意味を足すと、すでにあるファイルの意味が変わります。
- **点を `mark` のような単語で表す。** 大きさのない部屋で同じことを表せるので、覚える単語を増やしません。
:::

:::kiritan{locale=en}
## Prior art

- [KDL](https://kdl.dev/) also uses statements that end at a line break or `;`, children in braces, and `//` comments. Layia has a fixed set of statements instead of general nodes.
- CSS writes IDs as `#id` and classes as `.class`. Layia uses both in the same way, so a program that draws the map can use kinds as CSS classes.
- SVG and CSS count X to the right and Y downward. Layia does the same.
- JSON has no comments, and variants such as JSONC and JSON5 add them. Layia includes comments from the start.
:::
:::kiritan{locale=ja}
## 前例

- [KDL](https://kdl.dev/) も、改行か `;` で終わる文、波括弧で囲む子、`//` のコメントを使います。KDL のノードは何にでも使えますが、Layia では文の種類を決めています。
- CSS は、ID を `#id`、クラスを `.class` と書きます。Layia も同じ書き方なので、地図を描くプログラムは、種類を CSS のクラスとして使えます。
- SVG と CSS は、X を右向き、Y を下向きに数えます。Layia も同じです。
- JSON にはコメントがなく、JSONC や JSON5 のような変種がコメントを足しています。Layia は最初からコメントを書けます。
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

- Writing one building as several files, one for each floor.
- Syntax highlighting for editors.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 1 つの建物を、階ごとのファイルに分けて書けるようにする。
- エディターで色を付けて表示できるようにする。
:::
