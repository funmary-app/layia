:::kiritan{locale=en}
# Layia RFC 0018: Places for names
:::
:::kiritan{locale=ja}
# Layia RFC 0018: 名前を置く場所
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/75
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-30
- 議論: https://github.com/funmary-app/layia/pull/75
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds the statement `name` to rooms. It gives a rectangle in which programs write the name of the room.
:::
:::kiritan{locale=ja}
## 概要

部屋に書く `name` という文を加えます。部屋の名前を書き込む場所を、長方形で決めます。
:::

:::kiritan{locale=en}
## Motivation

A program can find a place for a name by itself, and in a rectangular room this works well. In other rooms, it is a matter of taste. A room that is narrow at the top and wide at the bottom has enough height for a name that is turned by 90 degrees, but the author may prefer two lines in the wide part. The file cannot say so.

Programs that only use the center of a room have a larger problem. In an L-shaped or ring-shaped room, the center can be outside of the room.
:::
:::kiritan{locale=ja}
## 動機

名前を置く場所は、プログラムが自分で決められます。長方形の部屋なら、それで十分です。ほかの形の部屋では、好みが分かれます。たとえば、上が狭く下が広い部屋には、90 度回した名前が入ります。しかし、広いところに 2 行で書くほうがよいと考える人もいます。今の形式では、それをファイルに書けません。

部屋の中心に名前を書くだけのプログラムでは、もっと困ります。L 字型や輪の形の部屋では、中心が部屋の外になることがあるからです。
:::

:::kiritan{locale=en}
## Guide

This room is 2 wide at the top and 4 wide at the bottom. Its name goes into the lower part:

```text
[Delta vista] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

The position is counted from the position of the room, and the size is written as for a room. Most rooms do not need this.
:::
:::kiritan{locale=ja}
## 使い方

次の部屋の幅は、上が 2、下が 4 です。名前は下のほうに書きます。

```text
[デルタビスタ] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

位置は部屋の位置から数えます。大きさの書き方は、部屋と同じです。ほとんどの部屋には、書く必要がありません。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Places for names" to the [specification](../../spec/en/layia.md).
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「名前を置く場所」の章を加えます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/name-places/`](../../../tests/name-places).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/name-places/`](../../../tests/name-places) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Readable as text.** `name at 0.5,6 2.5x4` uses the same `at` and the same size as a room.
- **Little effort to write.** There is nothing to write unless the place that the program chooses is a bad one.
- **Any building.** The place belongs to one room, so it also works in turned rooms and in rooms inside other rooms.
- **Small diffs.** The place moves and turns with its room.
:::
:::kiritan{locale=ja}
## 目標との関係

- **テキストのまま読める:** `name at 0.5,6 2.5x4` は、部屋と同じ `at` と大きさで書きます。
- **書く手間が少ない:** プログラムが選んだ場所がよくないときにだけ書きます。
- **どの建物も書ける:** 場所は部屋ごとに決めるので、回した部屋や、部屋の中の部屋でも使えます。
- **差分が小さい:** 場所は、部屋と一緒に動き、一緒に回ります。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `name` as the first word of a statement was an error before. `name-en: "..."` is still a property, because it has a colon.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。文の先頭の `name` はこれまでエラーでした。`name-en: "..."` は `:` が付くので、これまでどおり情報として読みます。
:::

:::kiritan{locale=en}
## Drawbacks

- When the size of a room changes, its place for the name may have to change too.
- `check` does not report a place that is outside of the room, because this can be intended.
- A place that suits a long name in one language can be too small in another.
:::
:::kiritan{locale=ja}
## 欠点

- 部屋の大きさを変えると、名前の場所も直すことがあります。
- 場所が部屋の外にあっても、`check` は知らせません。わざとそうする場合があるからです。
- ある言語の名前に合う場所が、ほかの言語の名前には狭いことがあります。
:::

:::kiritan{locale=en}
## Alternatives

- **Only a point, as in `name at 1,7`.** It says where the name is, but not how much space it has. A program would still have to work out the size of the text and the number of lines from the shape around the point.
- **A key such as `name-place: "1,7 3x4"`.** Numbers inside a string are not checked with the rest of the syntax, and no other key contains a position.
- **Any shape instead of a rectangle.** Text is written in rectangles.
- **An angle for the text.** A place that is high and narrow already leads to a turned name. Other angles are hard to read.
- **Return the place that `draw` chooses from `parse`.** It depends on the font and on the names of the other languages, and it would make `parse` slower for everyone. The drawing contains the place.
- **Do nothing.** An author can only change the shape of the room or use a key that other programs do not understand.
:::
:::kiritan{locale=ja}
## ほかの案

- **`name at 1,7` のように、点だけを書く。** 名前の位置は分かりますが、使える広さが分かりません。文字の大きさと行の数を、プログラムがまわりの形から求めることになります。
- **`name-place: "1,7 3x4"` のようなキーにする。** 文字列の中の数は、ほかの文法と一緒には検査されません。位置を値にするキーは、ほかにありません。
- **長方形のほかの形も書けるようにする。** 文字は長方形の中に並びます。
- **文字の角度を書く。** 縦に細長い場所なら、名前は今でも縦向きになります。ほかの角度は読みにくくなります。
- **`draw` が選んだ場所を `parse` が返す。** 場所は、フォントと、どの言語の名前を使うかによって変わります。使わない人にとっても `parse` が遅くなります。場所は図の中に書いてあります。
- **何もしない。** 書く人は、部屋の形を変えるか、ほかのプログラムには読めないキーを使うしかありません。
:::

:::kiritan{locale=en}
## Prior art

- In [Indoor Mapping Data Format](https://docs.ogc.org/cs/20-094/index.html), a unit can have a `display_point`, which is a point for its label.
- In SVG, `<text>` has a point and a font size, and does not say how much space there is.
:::
:::kiritan{locale=ja}
## 前例

- [Indoor Mapping Data Format](https://docs.ogc.org/cs/20-094/index.html) の部屋には、ラベルを置く点の `display_point` を付けられます。
- SVG の `<text>` では、点と文字の大きさを書きます。使える広さは書けません。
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

- A place for the name of a point.
- A warning for a place that does not touch its room.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 点の名前を置く場所。
- 部屋から離れた場所への警告。
:::
