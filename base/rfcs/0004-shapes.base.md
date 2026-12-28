:::kiritan{locale=en}
# Layia RFC 0004: Shapes
:::
:::kiritan{locale=ja}
# Layia RFC 0004: 形
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/7
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/7
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds shapes other than rectangles: circles, ellipses, polygons, and arcs. It also defines how to turn a room, how to add a shape to a room or cut one out of it, how to give the shape of the floor itself, and how to state the real length of 1.
:::
:::kiritan{locale=ja}
## 概要

長方形以外の形として、円、楕円、多角形、円弧を加えます。あわせて、部屋の回し方、部屋に形を足す方法と切り取る方法、階そのものの形の書き方、1 の実際の長さの書き方を定めます。
:::

:::kiritan{locale=en}
## Motivation

With RFC 0003, every room is a rectangle with horizontal and vertical sides. That is enough for most of a school, but not for a round hall, a wing at an angle to the main building, an L-shaped apartment, or a courtyard in the middle of a gallery. RFC 0002 promises that no type of building is left out.

Without shapes, the author has to draw a round hall as a square, or approximate it with many small rooms.
:::
:::kiritan{locale=ja}
## 動機

RFC 0003 だけでは、どの部屋も、辺が縦と横にそろった長方形になります。学校のほとんどはそれで書けますが、丸いホール、本館に対して斜めに建つ棟、L 字のマンション、展示室の真ん中にある中庭は書けません。RFC 0002 では、どの種類の建物も書けることを目標にしています。

この RFC がなければ、丸いホールは正方形で書くか、小さな部屋をたくさん並べて近い形にするしかありません。
:::

:::kiritan{locale=en}
## Guide

Write `round` after the size to get the circle or ellipse that fits in the rectangle:

```text
[Hall] at 1,1 8x8 round .hall
```

For other shapes, list the corners after `shape`. They count from the position of the room:

```text
[Living room] at 6,2 shape 0,0 6,0 6,6 2,6 2,3 0,3 .living
```

A `~` in front of a point means that the wall curves through it. This room has a bay window on its right side:

```text
[Bay window] at 1,18 shape 0,0 6,0 ~8,2.5 6,5 0,5 .office
```

`turn` turns a room and everything in it clockwise around its position:

```text
[East wing] at 44,2 turn 30deg 16x8 .wing {
  [Office] at 0,0 4x4 .office
}
```

A simple L or a room with a pillar is easier to write by adding or cutting a shape:

```text
[Reception] at 11,1 3x2 .counter { add at 0,2 1x2 }
[Gallery] at 28,13 10x9 .hall { cut at 4,3 2x2 round }
```

`outline` gives the shape of the floor, and `unit` says how long 1 is:

```text
format: 0
unit: "1m"

floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
}
```
:::
:::kiritan{locale=ja}
## 使い方

大きさの後ろに `round` を書くと、その長方形にちょうど収まる円か楕円になります。

```text
[Hall] at 1,1 8x8 round .hall
```

ほかの形は、`shape` の後ろに角を並べて書きます。角の位置は、部屋の位置から数えます。

```text
[Living room] at 6,2 shape 0,0 6,0 6,6 2,6 2,3 0,3 .living
```

点の前に `~` を付けると、その点を通って壁が曲がります。次の部屋は、右側に弓形の出窓があります。

```text
[Bay window] at 1,18 shape 0,0 6,0 ~8,2.5 6,5 0,5 .office
```

`turn` を書くと、部屋とその中身が、部屋の位置を中心に時計回りに回ります。

```text
[East wing] at 44,2 turn 30deg 16x8 .wing {
  [Office] at 0,0 4x4 .office
}
```

単純な L 字の部屋や柱のある部屋は、形を足すか切り取るほうが簡単に書けます。

```text
[Reception] at 11,1 3x2 .counter { add at 0,2 1x2 }
[Gallery] at 28,13 10x9 .hall { cut at 4,3 2x2 round }
```

`outline` は階の形を、`unit` は 1 の長さを表します。

```text
format: 0
unit: "1m"

floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
}
```
:::

:::kiritan{locale=en}
## Specification

This RFC adds the sections "Shapes", "Adding and cutting", and "Outlines" to the [specification](../../spec/en/layia.md), and the key `unit`. The order of the parts of a room becomes `[NAME] #ID at X,Y turn ANGLE SHAPE .KIND`.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に、「形」「形を足す、切り取る」「階の輪郭」の章と、`unit` のキーを加えます。部屋の要素の順は、`[名前] #ID at X,Y turn 角度 形 .種類` になります。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/shapes/`](../../tests/shapes).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/shapes/`](../../tests/shapes) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Diffs.** Corners count from the position of the room, so moving a room of any shape changes one line. Turning a wing changes one line, no matter how many rooms it has.
- **Learning.** A circle is written like a rectangle, plus one word. An arc needs one point that the wall passes, not a radius, a center, or a direction.
- **Reading.** `8x8 round` and `cut at 4,3 2x2` can be read without a drawing. A long `shape` cannot. It is meant for rooms that nothing simpler can describe.
- **One format.** An L can be written as a polygon or with `add`. RFC 0002 accepts this, because each way suits a different kind of room.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分:** 角の位置は部屋の位置から数えるので、どんな形の部屋でも、動かすと変わるのは 1 行だけです。棟を回すときも、中に部屋がいくつあっても変わるのは 1 行です。
- **覚えること:** 円の書き方は、長方形に 1 語を足すだけです。円弧には、壁が通る点を 1 つ書きます。半径、中心、向きは要りません。
- **読みやすさ:** `8x8 round` や `cut at 4,3 2x2` は、図がなくても読めます。長い `shape` は、図がないと形が分かりません。ほかの書き方では表せない部屋に使います。
- **1 つの形式:** L 字の部屋は、多角形でも `add` でも書けます。部屋によって向く書き方が違うので、RFC 0002 はこれを認めています。
:::

:::kiritan{locale=en}
## Compatibility

Files that follow RFC 0003 keep their meaning. A parser that only supports RFC 0003 reports an error for the new statements.
:::
:::kiritan{locale=ja}
## 互換性

RFC 0003 に従って書いたファイルの意味は変わりません。RFC 0003 だけに対応するパーサーは、新しい文をエラーにします。
:::

:::kiritan{locale=en}
## Drawbacks

- A parser needs geometry: rotation, and the circle through three points.
- Positions inside a turned room follow the turned axes. This is convenient for a wing, but the numbers no longer match what the map shows.
- The position in an `add` or `cut` counts from the room and not from the floor, which is easy to get wrong. A later RFC on warnings covers the case where a cut misses its room.
:::
:::kiritan{locale=ja}
## 欠点

- パーサーに、回転と、3 点を通る円の計算が要ります。
- 回した部屋の中の位置は、回したあとの向きで数えます。棟の中を書くには便利ですが、地図で見える位置と数が合わなくなります。
- `add` と `cut` の位置は、階ではなく部屋から数えるので、書き間違えやすいところです。`cut` が部屋に当たっていない場合は、あとの警告の RFC で扱います。
:::

:::kiritan{locale=en}
## Alternatives

- **Give the center and the radius of a circle.** This is common in geometry, but `at` would mean the center for one shape and the corner for the others.
- **Write arcs with a radius and a direction, as SVG paths do.** The author would have to choose between up to four arcs by flags. A point on the wall leaves no choice to make.
- **Write the angle without `deg`.** `turn 30` is shorter. However, the unit makes the number readable without knowing the format, and it leaves one way to write an angle everywhere.
- **Turn a room around its center.** The room would stay in place when it turns, but the center of a wing is rarely a known number, while a corner usually is.
- **Count the corners of a `shape` from the origin of the floor.** The numbers would match the map, but moving the room would change all of them.
- **Allow several `cut` and `add` to depend on their order.** This allows more shapes, such as an island in a courtyard. However, moving a line would change the map. An island can be a room of its own.
- **Make a shape that crosses itself an error.** Every parser would need to find crossings of arcs in exactly the same way. A later RFC can make it a warning.
- **Let `unit` be a number of meters.** `unit: 0.3048` would need no list of units, but nobody writes feet that way.
:::
:::kiritan{locale=ja}
## ほかの案

- **円を中心と半径で書く。** 幾何では普通の書き方ですが、`at` の意味が、円では中心、ほかの形では角になってしまいます。
- **SVG の path のように、円弧を半径と向きで書く。** 同じ半径の円弧は最大で 4 つあり、書き手がフラグで選ぶことになります。壁の上の点を書けば、円弧は 1 つに決まります。
- **角度に `deg` を付けない。** `turn 30` のほうが短く書けます。しかし、単位があれば形式を知らない人にも意味が分かります。角度の書き方も、どこでも 1 つにそろいます。
- **部屋を中心で回す。** 回しても部屋の場所は変わりません。しかし、棟の角の位置は分かっていることが多いのに対し、中心の位置は計算しないと分かりません。
- **`shape` の角を階の原点から数える。** 数が地図と合いますが、部屋を動かすとすべての数が変わります。
- **`add` と `cut` を、書いた順に当てはめる。** 中庭の中の離れのような形も書けるようになります。しかし、行を入れ替えるだけで地図が変わります。離れは、別の部屋として書けます。
- **自分自身と交わる形をエラーにする。** どのパーサーも、円弧どうしの交わりをまったく同じように見つける必要が出ます。あとの RFC で警告にできます。
- **`unit` をメートルの数で書く。** `unit: 0.3048` なら単位の一覧は要りませんが、フィートをそのように書く人はいません。
:::

:::kiritan{locale=en}
## Prior art

- SVG and CSS turn elements with angles in degrees, clockwise when Y grows downward. CSS also requires a unit, as in `rotate(30deg)`.
- SVG draws an ellipse arc with the `A` command. The results in the conformance tests use the same values.
:::
:::kiritan{locale=ja}
## 前例

- SVG と CSS は、Y が下向きに増える座標で、角度を度で書いて時計回りに回します。CSS では `rotate(30deg)` のように単位が必須です。
- SVG は、楕円の円弧を `A` コマンドで描きます。適合テストの結果でも、同じ値を使います。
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

- Walls that follow free-form curves, which RFC 0002 includes in the first version.
- Warnings for shapes that cross themselves, cuts that miss, and rooms that overlap.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 自由曲線の壁。RFC 0002 が、最初のバージョンに含めています。
- 自分自身と交わる形、部屋に当たらない `cut`、重なる部屋への警告。
:::
