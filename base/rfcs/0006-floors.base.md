:::kiritan{locale=en}
# Layia RFC 0006: Floors
:::
:::kiritan{locale=ja}
# Layia RFC 0006: 階
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/11
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/11
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds `level`, which gives the floors of a building their vertical order. It also lets one block describe several floors with the same plan, in which `{floor}` stands for the label of each floor.
:::
:::kiritan{locale=ja}
## 概要

階の上下の順序を表す `level` を加えます。また、間取りが同じ階を、1 つのブロックにまとめて書けるようにします。その中の `{floor}` は、それぞれの階の記号に置き換わります。
:::

:::kiritan{locale=en}
## Motivation

RFC 0003 gives floors a label but no order. A program that shows buttons for `B1`, `G`, `M2`, and `3` cannot know which floor is on top.

A hotel with ten equal floors needs ten copies of the same block. The room numbers in every copy differ, and a change to the plan has to be repeated ten times.
:::
:::kiritan{locale=ja}
## 動機

RFC 0003 の階には記号がありますが、順序はありません。`B1`、`G`、`M2`、`3` のボタンを並べたいプログラムには、どの階が上にあるのか分かりません。

同じ間取りの階が 10 あるホテルでは、同じブロックを 10 回書くことになります。部屋の番号は階ごとに変え、間取りを変えるときは 10 か所を直さなければなりません。
:::

:::kiritan{locale=en}
## Guide

A floor whose label is a number needs nothing else. `B1` is below `1`, and `3` is above it. For any other label, `level` says where the floor is:

```text
floor 1 [Lobby]
floor M2 [Mezzanine] { level: 1.5 }
floor 2 [Offices]
```

Floors with the same plan are written together. This building has no floor 4:

```text
floor 3,5..10 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Hallway] at 0,5 24x2 .corridor
  [Stairs] #stairs at 24,0 2x5 .stairs
}
```

`{floor}` becomes the label, so the rooms on floor 5 are 501 to 508, and the map shows the floor as "5F". The stairs have the same ID on every floor, which means that they are one staircase.
:::
:::kiritan{locale=ja}
## 使い方

記号が数字の階には、何も書き足さなくてかまいません。`B1` は `1` の下、`3` は `1` の上になります。ほかの記号の階では、`level` で上下の位置を書きます。

```text
floor 1 [Lobby]
floor M2 [Mezzanine] { level: 1.5 }
floor 2 [Offices]
```

間取りが同じ階は、まとめて書けます。次の建物に 4 階はありません。

```text
floor 3,5..10 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Hallway] at 0,5 24x2 .corridor
  [Stairs] #stairs at 24,0 2x5 .stairs
}
```

`{floor}` は階の記号に置き換わります。5 階の部屋は 501 から 508 になり、地図には「5F」と表示されます。階段の ID はどの階でも同じなので、1 つの階段として扱われます。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the key `level`, the sections "Order of the floors" and "Several floors with the same plan", and the section "Limits" to the [specification](../../spec/en/layia.md).

Labels that differ only in uppercase and lowercase, such as `G` and `g`, are now errors. In the name of a file, `{floor}` would turn both into the same name on Windows and macOS.

It changes the limit of RFC 0005. That RFC counts properties, floors, rooms, and shapes. Now every statement counts, including runs and `skip to`, because a block that is repeated can contain many of those too.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に、`level` のキーと、「階の順序」「同じ間取りの階」「上限」の章を加えます。

`G` と `g` のように、大文字と小文字だけが違う記号は、一緒に使うとエラーになります。`{floor}` をファイルの名前に使うと、Windows と macOS では同じ名前になってしまうためです。

また、RFC 0005 の上限を変えます。RFC 0005 では、情報、階、部屋、形だけを数えます。繰り返されるブロックには並びや `skip to` もたくさん書けるので、これからはすべての文を数えます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/floors/`](../../tests/floors). All results in `tests/` now contain the `level` of each floor.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/floors/`](../../tests/floors) にあります。`tests/` のすべての結果に、階の `level` を加えます。
:::

:::kiritan{locale=en}
## Design goals

- **Reading.** Most floors need no `level`, because their label already says it. Where the label does not, the file has to say it, so nobody has to guess whether `G` is above or below `1`.
- **Diffs.** A change to a shared plan is one change in the file, and it cannot be forgotten on one of the floors.
- **Learning.** `{floor}` is the only placeholder. Labels use the same ranges as room names.
- **Any building.** Mezzanines, skipped floor numbers, and wings with different floors at the same height can all be written.
:::
:::kiritan{locale=ja}
## 目標との関係

- **読みやすさ:** ほとんどの階では、記号を見れば上下が分かるので、`level` は要りません。分からない記号には必ず `level` を書くので、`G` が `1` の上か下かを推測せずに済みます。
- **差分:** まとめて書いた階の間取りは、1 か所を直せば変わります。1 つの階だけ直し忘れることはありません。
- **覚えること:** 置き換えは `{floor}` だけです。階の記号の連番は、部屋の名前と同じ書き方です。
- **どの建物も書ける:** 中 2 階、飛ばされた階の番号、同じ高さに違う階がある棟も書けます。
:::

:::kiritan{locale=en}
## Compatibility

These files were valid with RFC 0005 and are now errors:

- A floor whose label is not a number, such as `G`, and that has no `level`. No earlier version could give it one.
- A file with more than 100,000 statements that stays within the limit of RFC 0005.

All other files keep their meaning. A parser that only supports RFC 0005 reports an error for `level`, for a list of labels, and for `{floor}`.
:::
:::kiritan{locale=ja}
## 互換性

次のファイルは、RFC 0005 では正しく、これからはエラーになります。

- `G` のように数字でない記号の階があり、`level` がないファイル。これまでは `level` を書く方法がありませんでした。
- RFC 0005 の上限には収まっていて、文が 100,000 個を超えるファイル。

ほかのファイルの意味は変わりません。RFC 0005 だけに対応するパーサーは、`level`、並べた記号、`{floor}` をエラーにします。
:::

:::kiritan{locale=en}
## Drawbacks

- If one of the shared floors changes, it has to be taken out of the list and written in full.
- An ID in a shared plan always stands for one thing on all of these floors. Rooms that only have the same place on each floor have to go without an ID.
- Labels such as `1F` need a `level`, although people can see the number in them. Writing the label `1` and the name `[1F]` avoids this.
- In a building where the ground floor is `G` and the floor above it is `1`, the author has to know that `G` is level 0.
:::
:::kiritan{locale=ja}
## 欠点

- まとめて書いた階のうち 1 つだけ間取りが変わったら、その階を外して、全体を別に書くことになります。
- まとめて書いた階の中の ID は、必ず、すべての階にまたがる 1 つのものを表します。どの階でも同じ場所にあるだけの部屋には、ID を付けられません。
- `1F` のような記号は、人が見れば数が分かるのに、`level` を書く必要があります。記号を `1`、名前を `[1F]` にすれば避けられます。
- 地上階が `G`、その上が `1` の建物では、`G` の `level` が 0 であることを、書き手が知っている必要があります。
:::

:::kiritan{locale=en}
## Alternatives

- **Use the order of the file.** It needs no key. However, moving a floor in the file would change the building, and authors disagree on whether to start at the top or at the bottom.
- **Require `level` on every floor.** The rule is simpler, but `floor 3 { level: 3 }` says the same thing twice in almost every file.
- **Allow a label without a known level.** The parser would accept more files, and each program would then have to guess the place of the floor.
- **Give floors a height in meters.** Few authors know it, and a map does not need it to put the floors in order.
- **Read a level from more labels, such as `1F`, `G`, or `M2`.** `G` and `M2` do not have the same meaning everywhere, and a longer list of rules is harder to remember.
- **Copy a floor and change some of its rooms.** It would cover floors that differ in one room. It also needs rules for replacing and removing rooms, and the reader would have to combine two places in the file.
- **Write the floors in a separate statement, such as `repeat 3..10`.** It would look like a loop in a programming language, which RFC 0002 rules out.
- **Replace `{floor}` before reading a range.** Then `[{floor}1..{floor}12]` on floor 3 would mean 31 to 312, which is 282 rooms instead of 12.
- **Allow `{floor}` in IDs.** Rooms at the same place could then have different IDs. IDs would no longer be plain words, and it would be harder to find one by searching the file.
:::
:::kiritan{locale=ja}
## ほかの案

- **ファイルに書かれた順を階の順序にする。** キーは要りません。しかし、ファイルの中で階を移すと建物が変わってしまいます。上の階から書くか、下の階から書くかも、人によって違います。
- **すべての階に `level` を書かせる。** 決まりは単純になります。しかし、ほとんどのファイルで `floor 3 { level: 3 }` のように同じことを 2 回書くことになります。
- **`level` が分からない記号も許す。** 読めるファイルは増えますが、階の位置を、それぞれのプログラムが推測することになります。
- **階の高さをメートルで書く。** 高さを知っている書き手は少なく、階を順に並べるだけなら要りません。
- **`1F`、`G`、`M2` のような記号からも `level` を決める。** `G` と `M2` の意味は場所によって違います。決まりが増えると、覚えるのも難しくなります。
- **ある階を写して、一部の部屋だけ変える。** 1 部屋だけ違う階も短く書けます。しかし、部屋を置き換えたり消したりする決まりが必要です。読む人も、ファイルの 2 か所を合わせて考えることになります。
- **`repeat 3..10` のような別の文で書く。** プログラミング言語の繰り返しに近い書き方になります。RFC 0002 は、プログラミングの機能を入れないと決めています。
- **`{floor}` を置き換えてから連番を読む。** 3 階の `[{floor}1..{floor}12]` が 31 から 312 までになり、12 部屋のつもりが 282 部屋になります。
- **ID の中でも `{floor}` を使えるようにする。** 同じ場所の部屋に、階ごとに違う ID を付けられます。しかし、ID が普通の単語ではなくなり、ファイルの中を検索して見つけるのも難しくなります。
:::

:::kiritan{locale=en}
## Prior art

- GTFS has a `level_index` for the floors of a station. It is also a number that only gives the order, with 0 for the ground floor.
- OpenStreetMap separates `level`, a number that gives the order, from `level:ref`, the label that the building uses.
:::
:::kiritan{locale=ja}
## 前例

- GTFS は、駅の階に `level_index` という数を付けます。これも順序だけを表す数で、地上階を 0 とします。
- OpenStreetMap も、順序を表す数の `level` と、建物で使われている記号の `level:ref` を分けています。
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

- A short way to write a floor that differs from a shared plan in a few rooms.
- One file for each floor of a large building.
- Connections between floors, so that a program can tell a staircase from an opening in the floor.
:::
:::kiritan{locale=ja}
## 今後の可能性

- まとめて書いた階と、いくつかの部屋だけが違う階を短く書く方法。
- 大きな建物を、階ごとのファイルに分ける方法。
- 階どうしのつながり。階段と吹き抜けを、プログラムが見分けられるようになります。
:::
