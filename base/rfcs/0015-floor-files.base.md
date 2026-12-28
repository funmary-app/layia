:::kiritan{locale=en}
# Layia RFC 0015: One file for each floor
:::
:::kiritan{locale=ja}
# Layia RFC 0015: 階ごとのファイル
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/26
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/26
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

A floor can have its contents in a file of its own: `floor 1 from "1.layia"`. A building can still be written as one file.
:::
:::kiritan{locale=ja}
## 概要

階の中身を、`floor 1 from "1.layia"` のように、別のファイルに書けるようにします。建物を 1 つのファイルに書くことも、これまでどおりできます。
:::

:::kiritan{locale=en}
## Motivation

The file of a large building gets long. A hospital with twelve floors and a hundred rooms on each of them needs well over a thousand lines. To compare two floors, the reader scrolls back and forth, and when several people work on different floors, all of them change the same file.

One file for each floor solves this. Splitting must stay a choice, because a small building is easier to read in one file.
:::
:::kiritan{locale=ja}
## 動機

大きい建物のファイルは長くなります。12 階建てで、どの階にも 100 の部屋がある病院なら、1000 行を大きく超えます。2 つの階を見比べるには、ファイルの中を行き来することになります。何人かで別々の階を直すときも、全員が同じファイルを変更します。

階ごとのファイルに分ければ、こうした問題はなくなります。ただし、小さい建物は 1 つのファイルのほうが読みやすいので、分けるかどうかは選べるようにします。
:::

:::kiritan{locale=en}
## Guide

The file of the building says which floors there are and where their contents are. This is `museum.layia`:

```text
format: 0
building: "Museum"

floor 1 [Entrance] from "1.layia"
floor 2 [Paintings] from "2.layia"

route [Tour] 1#lobby 2#hall
```

A floor file starts with `format: 0` like every other file. After that comes what would be between the braces of the floor. This is `1.layia`, in the same folder:

```text
format: 0
[Lobby] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

If the files are named after the floors, one line is enough for all of them:

```text
format: 0
floor 1..12 from "floors/{floor}.layia"
```

To move a floor to a file of its own, cut everything between its braces and paste it below `format: 0` in a new file.

### For programs

A parser that only takes text cannot open files. The package has `listFiles` for this. It returns the paths, the program reads the files in its own way, and `parse` gets their texts:

```ts
const files = new Map(listFiles(source).map((path) => [path, read(path)]))
const building = parse(source, files)
```

A floor file cannot refer to other floor files, so one round is always enough. A program that loads the files over a network can load all of them at the same time.
:::
:::kiritan{locale=ja}
## 使い方

建物のファイルには、どの階があり、その中身がどこにあるかを書きます。次は `museum.layia` です。

```text
format: 0
building: "美術館"

floor 1 [入口] from "1.layia"
floor 2 [絵画] from "2.layia"

route [見学] 1#lobby 2#hall
```

階のファイルも、ほかのファイルと同じように `format: 0` から始めます。その後ろには、階の波括弧の中に書くものをそのまま書きます。次は、同じフォルダーにある `1.layia` です。

```text
format: 0
[ロビー] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

ファイルに階の記号と同じ名前を付ければ、全部の階を 1 行で書けます。

```text
format: 0
floor 1..12 from "floors/{floor}.layia"
```

すでにある階を別のファイルに移すときは、波括弧の中身を切り取り、新しいファイルの `format: 0` の下に貼り付けます。

### プログラムから使うとき

テキストだけを受け取るパーサーは、ファイルを開けません。そのため、パッケージに `listFiles` を用意します。これが返すパスのファイルをプログラムが読み込み、そのテキストを `parse` に渡します。

```ts
const files = new Map(listFiles(source).map((path) => [path, read(path)]))
const building = parse(source, files)
```

階のファイルから別の階のファイルは指せないので、この手順は必ず 1 回で済みます。ネットワークから読み込むプログラムは、すべてのファイルを同時に読み込めます。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "One file for each floor" to the [specification](../../spec/en/layia.md). Errors and warnings on a line of a floor file also say which file it is.

It also adds this item to the list in [RFC 0002](0002-goals-and-scope.md) of what the first version includes.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「階ごとのファイル」の章を加えます。階のファイルの行についてのエラーと警告では、どのファイルかも知らせます。

[RFC 0002](0002-goals-and-scope.md) の、最初のバージョンに入れるものの一覧にも、この項目を足します。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/floor-files/`](../../tests/floor-files), with a folder for each test. `main.layia` is the file of the building.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/floor-files/`](../../tests/floor-files) に、テストごとのフォルダーがあります。`main.layia` が建物のファイルです。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** A change to a floor only touches the file of this floor.
- **Readable as text.** The file of the building becomes an overview of its floors.
- **Little effort to write.** One line can cover every floor.
- **One format.** A floor means the same in a block and in a file. There is only one way to refer to a file.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** 階を直しても、変わるのはその階のファイルだけです。
- **テキストのまま読める:** 建物のファイルを見れば、どの階があるかが一目で分かります。
- **書く手間が少ない:** すべての階を 1 行で書けます。
- **形式は 1 つ:** 階の意味は、ブロックに書いてもファイルに書いても同じです。ファイルの指し方も 1 つだけです。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `from` after a floor was an error before.

Programs have to call `listFiles` and pass the texts before they can read a building with floor files. Until they do, they get an error that names the missing file.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。階の後ろの `from` は、これまでエラーでした。

階のファイルがある建物を読むプログラムは、`listFiles` を呼んで、テキストを渡す必要があります。渡さないと、足りないファイルの名前が入ったエラーになります。
:::

:::kiritan{locale=en}
## Drawbacks

- A building with floor files can only be passed on as a folder.
- Programs have more to do than with one file, and web pages have more to load.
- A floor file does not say to which building or floor it belongs.
- Stairs and elevators on several floors are in several files, so their IDs are harder to compare.
:::
:::kiritan{locale=ja}
## 欠点

- 階ごとのファイルに分けた建物は、フォルダーごと渡すことになります。
- 1 つのファイルのときより、プログラムの手順が増えます。Web ページでは、読み込むファイルも増えます。
- 階のファイルを見ても、どの建物のどの階かは分かりません。
- 階段やエレベーターは複数のファイルに分かれるので、ID が合っているかを見比べにくくなります。
:::

:::kiritan{locale=en}
## Alternatives

- **Allow a file at any place, as in `include "rooms.layia"`.** This is more general. Files could include each other in a circle, a program would need several rounds to load them, and a reader would have to look for the parts of a floor. Floors are the parts that a building already has.
- **Let the floor files name the building, as in `building: "main.layia"`.** The file of the building would then not say which floors there are, and a program would have to search the folder.
- **Find the files by their names, without `from`.** Nothing would have to be written, but a file with a wrong name would be ignored without a message.
- **Leave out `format: 0` in floor files.** This saves a line. A program that opens the file alone could not tell which version it has, and the rule that every file starts with `format` would have an exception.
- **Put the `floor` statement with its braces into the floor file.** The file would say which floor it is. The label would then be written twice, and everything in the file would be indented without need.
- **Let the parser open the files itself.** The parser would no longer work the same way in browsers and in other languages.
- **Do nothing.** Large buildings would stay in one file, or programs would join pieces of text in ways of their own.
:::
:::kiritan{locale=ja}
## ほかの案

- **`include "rooms.layia"` のように、どこにでもファイルを入れられるようにする。** できることは増えます。しかし、ファイルが互いを指して終わらなくなることがあり、読み込みも何回かに分かれます。読む人も、階の中身を探し回ることになります。階は、建物にもともとある区切りです。
- **階のファイルに `building: "main.layia"` のように建物を書く。** 建物のファイルを見ても、どの階があるか分かりません。プログラムは、フォルダーの中を探すことになります。
- **`from` を書かず、ファイルの名前で見つける。** 何も書かずに済みます。しかし、名前を間違えたファイルは、何の知らせもなく無視されます。
- **階のファイルでは `format: 0` を省く。** 1 行減ります。しかし、そのファイルだけを開いたプログラムには、バージョンが分かりません。どのファイルも `format` から始まるという決まりにも、例外ができます。
- **階のファイルに、`floor` の文を波括弧ごと書く。** どの階のファイルかが分かります。しかし、階の記号を 2 か所に書くことになり、ファイル全体に要らない字下げが付きます。
- **パーサーが自分でファイルを開く。** ブラウザーやほかの言語で、同じようには動かせなくなります。
- **何もしない。** 大きい建物も 1 つのファイルに書くか、プログラムごとに違う方法でテキストをつなぎ合わせることになります。
:::

:::kiritan{locale=en}
## Prior art

- In [IMDF](https://docs.ogc.org/cs/20-094/), a venue is always an archive with one file for each kind of thing, such as units and openings. All floors are in the same files.
- HTML and CSS refer to other files with paths relative to the current one.
:::
:::kiritan{locale=ja}
## 前例

- [IMDF](https://docs.ogc.org/cs/20-094/) の施設は、必ずアーカイブになります。中のファイルは、部屋や扉などの種類ごとに分かれていて、すべての階が同じファイルに入ります。
- HTML と CSS では、今のファイルを基準にした相対的なパスで、ほかのファイルを指します。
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

- A tool that splits a file into floor files, or joins them.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 1 つのファイルを階ごとのファイルに分けるツールや、逆に 1 つにまとめるツール。
:::
