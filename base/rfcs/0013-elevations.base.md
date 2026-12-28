:::kiritan{locale=en}
# LAYIA RFC 0013: Elevations
:::
:::kiritan{locale=ja}
# LAYIA RFC 0013: 床の高さ
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/24
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/24
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds the statement `elevation` to rooms. It says how high the floor of a room is, either everywhere, as for a stage, or at certain places with an even slope between them, as for a ramp.
:::
:::kiritan{locale=ja}
## 概要

部屋に書く `elevation` という文を加えます。部屋の床の高さを表します。舞台のように全体が同じ高さの部屋にも、スロープのように場所によって高さが変わる部屋にも使えます。
:::

:::kiritan{locale=en}
## Motivation

A plan shows a ramp, a stage, and the sloped floor of a lecture hall as plain rectangles. Whether there is a step at a door, and how steep a ramp is, matters most to people who use a wheelchair, push a stroller, or carry heavy things. A program that draws a building in three dimensions needs the same information. RFC 0002 includes the height of ramps and sloped floors in the first version.
:::
:::kiritan{locale=ja}
## 動機

平面図では、スロープも、舞台も、階段教室の傾いた床も、ただの長方形に見えます。扉のところに段差があるか、スロープがどのくらい急かは、車椅子を使う人、ベビーカーを押す人、重い物を運ぶ人にとって特に大事な情報です。建物を立体で描くプログラムにも、同じ情報が要ります。RFC 0002 は、スロープや傾いた床の高さを最初のバージョンに含めています。
:::

:::kiritan{locale=en}
## Guide

A stage that is 60 cm higher than the floor around it, in a building with `unit: "m"`:

```text
[Stage] at 3,1 6x4 { elevation 0.6 }
```

For a ramp, write the elevation at both ends. The room is 2 wide, so the places are in the middle of its short sides:

```text
[Ramp] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

It climbs 0.5 over a distance of 10, which is a slope of 5 percent.

In a lecture hall, the floor falls toward the front, and the stage at the front is flat again:

```text
[Lecture hall] at 12,0 20x20 {
  elevation 0 at 10,4 to 2 at 10,20
  [Stage] at 6,0 8x4 { elevation 0.5 }
}
```

A ramp around a round courtyard needs several places, one after another along its middle.
:::
:::kiritan{locale=ja}
## 使い方

`unit: "m"` の建物で、まわりの床より 60 cm 高い舞台は次のように書きます。

```text
[舞台] at 3,1 6x4 { elevation 0.6 }
```

スロープには、両端の高さを書きます。この部屋の幅は 2 なので、短い辺の真ん中を指しています。

```text
[スロープ] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

長さ 10 の間に 0.5 上がるので、勾配は 5% です。

次の階段教室では、床が前へ向かって下がり、前にある舞台は平らです。

```text
[階段教室] at 12,0 20x20 {
  elevation 0 at 10,4 to 2 at 10,20
  [舞台] at 6,0 8x4 { elevation 0.5 }
}
```

円い中庭を回るスロープでは、通り道の真ん中に沿って、いくつかの場所を順に書きます。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Elevations" to the [specification](../../spec/en/layia.md).
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「床の高さ」の章を加えます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/elevations/`](../../tests/elevations).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/elevations/`](../../tests/elevations) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Readable as text.** `elevation 0 at 1,0 to 0.5 at 1,10` can be read aloud as it is.
- **Little effort to write.** One line describes a ramp. The slope follows from it.
- **Any building.** Stages, ramps with landings, sloped halls, and spiral ramps use the same statement.
- **Small diffs.** The elevation moves and turns with its room.
:::
:::kiritan{locale=ja}
## 目標との関係

- **テキストのまま読める:** `elevation 0 at 1,0 to 0.5 at 1,10` は、左から読むだけで意味が分かります。
- **書く手間が少ない:** スロープは 1 行で書けます。勾配を計算して書く必要はありません。
- **どの建物も書ける:** 舞台、踊り場のあるスロープ、傾いた教室、らせんのスロープを、どれも同じ文で書けます。
- **差分が小さい:** 高さは、部屋と一緒に動き、一緒に回ります。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `elevation` was an error before.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`elevation` はこれまでエラーでした。
:::

:::kiritan{locale=en}
## Drawbacks

- The distance between two floors cannot be written, so a program does not know how high a whole building is.
- Where the lines of a ramp turn, the elevation jumps a little at the inner side of the bend. A landing with two places of the same elevation makes this jump smaller.
- The steps of a staircase are not described, only its slope.
- `check` does not report steps at doors.
:::
:::kiritan{locale=ja}
## 欠点

- 階と階の間の高さは書けません。そのため、建物全体の高さは分かりません。
- スロープの線が曲がるところでは、曲がり角の内側で高さが少し飛びます。同じ高さの場所を 2 つ書いて踊り場にすると、この差は小さくなります。
- 階段の 1 段ずつは書けません。書けるのは傾きだけです。
- 扉のところに段差があっても、`check` は知らせません。
:::

:::kiritan{locale=en}
## Alternatives

- **Call it `height`.** This is the more common word. It could also mean how high the ceiling is, or the second number of `4x3`.
- **Use a key, as in `elevation: 0.6`.** A key fits for a stage, but its value cannot hold the places of a ramp. Two ways to write an elevation would be harder to remember than one.
- **Write the slope in percent or degrees.** This is what road signs show. The direction would have to be written as well, and the elevation at the other end would have to be calculated to see whether it fits.
- **Give every corner of a room an elevation.** Four corners are rarely on one plane, so another rule would have to say what lies between them. Round rooms have no corners.
- **Write the elevation of a place in meters above sea level.** Maps of the outdoors do this. Few people know it for the rooms of a building.
- **Add the height of each floor as well.** It is useful for drawing buildings in three dimensions, but ramps and stages can be described without it. A later RFC can add it.
- **Do nothing.** A kind such as `.ramp` says that there is a slope, but not how steep it is.
:::
:::kiritan{locale=ja}
## ほかの案

- **`height` という名前にする。** こちらのほうがよく使われる単語です。しかし、天井の高さや、`4x3` の 2 つ目の数とも読めます。
- **`elevation: 0.6` のように、キーで書く。** 舞台ならキーで足りますが、スロープの場所は値に書けません。書き方が 2 つあるより、1 つのほうが覚えやすくなります。
- **勾配を % や度で書く。** 道路の標識と同じ書き方です。しかし、傾きの向きも書くことになります。反対側の高さが合っているかも、計算しないと分かりません。
- **部屋の角ごとに高さを書く。** 4 つの角が 1 つの平面に乗ることは少ないので、間の高さの決まりが別に要ります。円い部屋には角がありません。
- **海面からの高さをメートルで書く。** 屋外の地図の書き方です。建物の部屋についてそれを知っている人は、ほとんどいません。
- **階ごとの高さも書けるようにする。** 建物を立体で描くときに役立ちます。しかし、スロープや舞台は、それがなくても書けます。あとの RFC で足せます。
- **何もしない。** `.ramp` のような種類で傾いていることは分かりますが、どのくらい急かは分かりません。
:::

:::kiritan{locale=en}
## Prior art

- OpenStreetMap describes the slope of a way with [`incline`](https://wiki.openstreetmap.org/wiki/Key:incline), as a percentage or an angle. The sign says whether it goes up or down in the direction of the way.
:::
:::kiritan{locale=ja}
## 前例

- OpenStreetMap では、道の傾きを [`incline`](https://wiki.openstreetmap.org/wiki/Key:incline) に % か角度で書きます。道の向きに上るか下るかは、符号で表します。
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

- The height of each floor and of its ceiling.
- A warning for a door between two rooms with different elevations.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 階と天井の高さ。
- 高さの違う 2 つの部屋の間に扉があるときの警告。
:::
