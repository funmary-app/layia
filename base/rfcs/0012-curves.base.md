:::kiritan{locale=en}
# Layia RFC 0012: Curved walls
:::
:::kiritan{locale=ja}
# Layia RFC 0012: 曲線の壁
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/23
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/23
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

Several points with `~` in a row make a smooth curve that passes through all of them. Before, only a single `~` between two corners was allowed. If every point of a shape has `~`, the shape has no corners.
:::
:::kiritan{locale=ja}
## 概要

`~` の付いた点を続けて書くと、そのすべてを通るなめらかな曲線になります。これまで書けたのは、2 つの角の間の 1 つだけでした。すべての点に `~` を付けると、角のない形になります。
:::

:::kiritan{locale=en}
## Motivation

Some buildings have walls that are neither straight nor part of one circle, such as a wavy facade, a freely shaped lobby, or a pond in a courtyard. With arcs alone, the author has to find the places where one arc ends and the next begins, and has to calculate points there so that no corner is left. RFC 0002 includes free-form curves in the first version.
:::
:::kiritan{locale=ja}
## 動機

壁が直線でも 1 つの円の一部でもない建物があります。波打つ外壁、自由な形のロビー、中庭の池などです。円弧だけでこれを書くには、円弧の切れ目を見つけて、そこに角が残らないように点を計算することになります。RFC 0002 は、自由曲線を最初のバージョンに含めています。
:::

:::kiritan{locale=en}
## Guide

Put points along the wall, about as many as you need to describe it to someone, and write `~` in front of each point that is not a corner:

```text
[Lobby] at 0,2 shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6
```

The wall at the top is a wave from the corner `0,0` to the corner `8,0`. The other three walls are straight.

A pond has no corners, so every point has `~`:

```text
[Pond] at 12,2 shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7 .water
```

If the parser says that the curve turns too sharply at a point, the points around it are too far apart for the bend. Add one, or remove the `~` if the wall has a corner there.
:::
:::kiritan{locale=ja}
## 使い方

壁に沿って、形が伝わる程度の数の点を置きます。角でない点の前には `~` を付けます。

```text
[ロビー] at 0,2 shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6
```

上の壁は、角 `0,0` から角 `8,0` まで波打ちます。ほかの 3 つの壁は直線です。

池には角がないので、すべての点に `~` を付けます。

```text
[池] at 12,2 shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7 .water
```

曲がり方が急すぎるというエラーが出たら、その点のまわりの点が、曲がり方のわりに離れすぎています。点を足してください。そこが壁の角なら、`~` を消してください。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Curves" to the [specification](../../spec/en/layia.md). It replaces two rules of [RFC 0004](0004-shapes.md): that two points with `~` cannot be neighbors, and that the first point never has `~`.

A curve with one `~` would be the same arc as before, so the rules for a single `~` stay. They also allow an arc that is longer than half a circle.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「曲線」の章を加えます。[RFC 0004](0004-shapes.md) の決まりのうち、`~` の付いた点を 2 つ続けて書けないことと、最初の点に `~` を付けられないことの 2 つを置き換えます。

曲線の決まりを `~` が 1 つのときに当てはめても、これまでと同じ円弧になります。そのため、`~` が 1 つのときの決まりは変えません。こちらでは、半円より長い円弧も書けます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/shapes/`](../../tests/shapes). Their names contain `curve`.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/shapes/`](../../tests/shapes) にある、名前に `curve` が入ったファイルです。
:::

:::kiritan{locale=en}
## Design goals

- **Little effort to write.** The author only writes points on the wall. Nothing has to be calculated.
- **Readable as text.** Every number is a place where the wall really is.
- **Small diffs.** Moving one point changes the curve near it. The rest stays as it is.
- **Any building.** Walls no longer have to be straight or part of a circle.
:::
:::kiritan{locale=ja}
## 目標との関係

- **書く手間が少ない:** 壁の上の点を書くだけです。計算は要りません。
- **テキストのまま読める:** 書いてある数は、どれも壁が実際に通る場所です。
- **差分が小さい:** 点を 1 つ動かしても、変わるのはその近くの曲線だけです。
- **どの建物も書ける:** 壁が直線や円の一部でなくても書けます。
:::

:::kiritan{locale=en}
## Compatibility

All valid files keep their meaning. Files with two neighboring `~` points, or with `~` at every point, were errors before. Someone who writes `~` twice by mistake no longer gets an error.

Results do not get a new kind of side. A curve consists of arcs, so programs that draw arcs can already draw it.
:::
:::kiritan{locale=ja}
## 互換性

これまで正しかったファイルの意味は変わりません。`~` を 2 つ続けたファイルと、すべての点に `~` を付けたファイルは、これまでエラーでした。間違えて `~` を 2 つ続けても、エラーにはならなくなります。

結果に、新しい種類の辺は増えません。曲線は円弧の並びになるので、円弧を描けるプログラムなら、そのまま描けます。
:::

:::kiritan{locale=en}
## Drawbacks

- The author cannot say how strongly the curve bends between two points, except by adding a point.
- Points at very different distances from each other are refused where the curve turns.
- The curve is smooth, but its bend changes suddenly where two arcs meet. This can be measured, but is hard to see on a map.
- An implementation has to follow four steps of geometry.
:::
:::kiritan{locale=ja}
## 欠点

- 2 つの点の間の曲がり具合は、点を足す以外の方法では調整できません。
- 曲がっているところで点の間隔が極端に違うと、エラーになります。
- 曲線はなめらかですが、円弧のつなぎ目で曲がり具合が急に変わります。計算すれば分かりますが、地図の上ではほとんど見えません。
- パーサーを作る人は、4 段階の幾何の計算を実装することになります。
:::

:::kiritan{locale=en}
## Alternatives

- **Bézier curves with control points, as in SVG.** Drawing programs use them, and they can describe more shapes. The control points are not on the wall, though. Nobody can read them off a floor plan, and the text no longer shows where the wall is.
- **A spline made of cubic curves, such as Catmull-Rom.** It also passes through all points. Results would need a second kind of curved side, and every program that draws a map or looks for overlaps would have to handle it.
- **A keyword such as `curve` for the whole shape.** Shapes with both corners and curves would need another sign for one of them.
- **Accept sharp turns.** With arcs, the curve would then leave its points in the wrong direction and make a loop. An error with the name of the point is easier to understand than a strange shape.
- **Only allow chains of single arcs.** This works today, but the author has to find a corner between two arcs that does not look like one.
- **Do nothing.** Curves would be written as polygons with many points.
:::
:::kiritan{locale=ja}
## ほかの案

- **SVG のように、制御点のあるベジェ曲線で書く。** 描画ソフトで使われていて、書ける形も多くなります。しかし、制御点は壁の上にありません。見取り図から読み取れず、テキストを見ても壁の場所が分からなくなります。
- **Catmull-Rom のような、3 次曲線のスプラインにする。** これもすべての点を通ります。しかし、結果に 2 種類目の曲がった辺が増えます。地図を描くプログラムも、重なりを調べるプログラムも、その両方を扱うことになります。
- **形の全体に `curve` のような単語を付ける。** 角と曲線の両方がある形では、どちらかを示す別の記号が要ります。
- **急な曲がり方も受け付ける。** 円弧では、曲線が点から逆の向きに出て、輪を描いてしまいます。おかしな形になるより、どの点かが分かるエラーのほうが理解しやすくなります。
- **1 つずつの円弧をつなぐ書き方だけにする。** 今でも書けます。しかし、円弧と円弧の間に、角に見えない角を見つけて書くことになります。
- **何もしない。** 曲線は、点の多い多角形で書くことになります。
:::

:::kiritan{locale=en}
## Prior art

- In AutoCAD, the Fit option of the [`PEDIT`](https://help.autodesk.com/cloudhelp/2024/ENU/AutoCAD-MAC-Core/files/GUID-648BDC21-E835-478F-A318-9D201479998D.htm) command turns a line with corners into a smooth curve through all of its points, made of pairs of arcs. Layia also joins each pair of points with two arcs.
- SVG describes curves with Bézier control points, in the commands `C` and `Q` of a path.
:::
:::kiritan{locale=ja}
## 前例

- AutoCAD の [`PEDIT`](https://help.autodesk.com/cloudhelp/2024/ENU/AutoCAD-MAC-Core/files/GUID-648BDC21-E835-478F-A318-9D201479998D.htm) コマンドの Fit は、折れ線を、すべての点を通るなめらかな曲線に変えます。その曲線は、2 つずつの円弧でできています。Layia も、点と点の間を 2 つの円弧で結びます。
- SVG では、path の `C` と `Q` のコマンドで、ベジェ曲線を制御点で書きます。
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

- Curved rows of rooms that follow a line of points.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 点の並びに沿って曲がる、部屋の並び。
:::
