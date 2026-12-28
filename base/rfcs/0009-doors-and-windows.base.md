:::kiritan{locale=en}
# Layia RFC 0009: Doors and windows
:::
:::kiritan{locale=ja}
# Layia RFC 0009: 扉と窓
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/20
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/20
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds the statements `door` and `window`. Both only need a position. Which rooms a door connects follows from that position, so the author does not write it down. Two new warnings find doors and windows that are not on a wall and doors where more than two places meet.
:::
:::kiritan{locale=ja}
## 概要

`door` と `window` という文を加えます。どちらも、位置だけを書けば足ります。扉がどの部屋をつなぐかはその位置から決まるので、書き手が書く必要はありません。壁の上にない扉や窓と、3 つ以上の場所が集まるところにある扉は、新しい 2 つの警告で見つけます。
:::

:::kiritan{locale=en}
## Motivation

A map without doors shows where a room is, but not how to get into it. On a long corridor, a visitor wants to know on which side the entrance is. A program cannot find a way through the building either, because two rooms that share a wall may have no door between them.

Today a door can only be written as a point with a kind, such as `[] at 4,2 .door`. No program knows what such a point connects, and a parser cannot tell whether it is on a wall at all.
:::
:::kiritan{locale=ja}
## 動機

扉のない地図では、部屋がどこにあるかは分かっても、どこから入るかが分かりません。長い廊下に面した部屋なら、来訪者は入口がどちら側にあるかを知りたくなります。プログラムも、建物の中の経路を見つけられません。壁を共有する 2 つの部屋の間に、扉があるとは限らないためです。

今は、`[] at 4,2 .door` のように、種類を付けた点で書くしかありません。その点が何をつなぐかはどのプログラムにも分からず、壁の上にあるかどうかも確かめられません。
:::

:::kiritan{locale=en}
## Guide

Write a door where it is on the map:

```text
[Office] at 0,0 4x4
[Hall] at 4,0 8x4
door at 4,2
```

The position 4,2 is on the wall that both rooms share, so the door connects the office with the hall. `door at 4,1 to 4,3` says how wide it is.

A door can also be written in the block of a room. Its position then counts from that room, and the door moves with it. In a run, one door is enough for all rooms with the same block:

```text
row at 0,0 each 3x4 .guest-room {
  [101..108] { door at 1,4 }
}
[Corridor] at 0,4 24x2 .corridor
```

An opening without a door in it is written as a `door` as well, because people can go through it. A kind tells them apart, such as `.automatic`, `.emergency`, or `.open`. The words are up to the author, like the kinds of rooms.

Windows work in the same way, but nobody can go through them:

```text
[Reading room] at 0,0 12x8 { window at 2,0 to 10,0 }
```

If a corridor is not written as a room, a door leads to "the floor", which is everything on the floor that is in no room. If the floor has an outline, a door on it leads outside.
:::
:::kiritan{locale=ja}
## 使い方

扉は、地図の上の位置に書きます。

```text
[事務室] at 0,0 4x4
[ホール] at 4,0 8x4
door at 4,2
```

4,2 は 2 つの部屋が共有する壁の上にあるので、この扉は事務室とホールをつなぎます。`door at 4,1 to 4,3` と書くと、扉の幅も表せます。

扉は、部屋のブロックにも書けます。位置はその部屋から数え、部屋を動かすと扉も一緒に動きます。並びの中では、同じブロックを持つすべての部屋の扉を 1 つで書けます。

```text
row at 0,0 each 3x4 .guest-room {
  [101..108] { door at 1,4 }
}
[廊下] at 0,4 24x2 .corridor
```

扉の付いていない開口部も、人が通れるので `door` と書きます。違いは、`.automatic`、`.emergency`、`.open` のような種類で表します。部屋の種類と同じく、どんな単語を使うかは書き手が決めます。

窓も同じように書きます。ただし、人は通れません。

```text
[閲覧室] at 0,0 12x8 { window at 2,0 to 10,0 }
```

廊下を部屋として書いていなければ、扉は「階」につながります。階のうち、どの部屋でもないところ全体のことです。階に輪郭があれば、輪郭の上の扉は外につながります。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Doors and windows" to the [specification](../../spec/en/layia.md). It also adds the warnings `wall-missing` and `door-unclear`, and lets the keys `alt`, `allow`, and those that start with `x-` be used in the new blocks.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「扉と窓」の章を加えます。警告には `wall-missing` と `door-unclear` を加えます。`alt`、`allow`、`x-` で始まるキーは、扉と窓のブロックでも使えるようにします。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/openings/`](../../tests/openings), and those for the warnings are in [`tests/warnings/`](../../tests/warnings).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/openings/`](../../tests/openings) にあります。警告のテストは [`tests/warnings/`](../../tests/warnings) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** A door is one line. When a room is renamed or gets an ID, its doors stay the same. When a room moves, the doors in its block move with it, but those written on the floor have to be changed too.
- **Little effort to write.** Only a position is required. The connection does not repeat what the positions already say.
- **Readable as text.** A door in the block of a room clearly belongs to that room. The other side is not visible in the text.
- **Any building.** An opening without a door, a gate, and a door on a round wall are all written in the same way.
- **No dialects.** The specification says exactly how to find the rooms on both sides, so programs do not have to guess.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** 扉は 1 行です。部屋の名前を変えても、ID を付けても、扉は変わりません。部屋を動かすと、そのブロックの扉も一緒に動きます。階に書いた扉は、別に直す必要があります。
- **書く手間が少ない:** 必須なのは位置だけです。位置から分かるつながりを、もう一度書く必要はありません。
- **テキストのまま読める:** 部屋のブロックに書いた扉は、その部屋のものだと分かります。反対側がどこかは、テキストを読むだけでは分かりません。
- **どの建物も書ける:** 扉のない開口部、門、丸い壁の扉を、どれも同じように書けます。
- **方言を作らない:** 両側の部屋の見つけ方を仕様で定めるので、プログラムが推測する必要はありません。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `door` and `window` were errors before, so parsers for the earlier rules report an error for a file that uses them.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`door` と `window` はこれまでエラーだったので、これまでの決まりで作ったパーサーは、扉や窓のあるファイルをエラーにします。
:::

:::kiritan{locale=en}
## Drawbacks

- A parser has to calculate with shapes to say what a door connects. So far only a checker had to.
- Rooms that are drawn with a gap between them, for example for a thick wall, are not connected by one door. The door is then between a room and the floor, or on no wall.
- Next to a very large room, a door can be a little away from the wall without a warning. For a hall that is 50 wide and high, this is 0.5.
- All parts of a floor that are in no room count as one place. Two courtyards that are not written as rooms look as if one could walk from one to the other.
- The rooms of a `ring` share one position, so one door cannot be written for all of them.
:::
:::kiritan{locale=ja}
## 欠点

- 扉が何をつなぐかを調べるには、パーサーにも図形の計算が要ります。これまでは検査ツールにしか要りませんでした。
- 厚い壁などを表すために部屋と部屋の間を空けて書くと、1 つの扉ではつながりません。扉は、部屋と階の間にあるか、壁の上にないことになります。
- とても大きな部屋では、扉が壁から少し離れていても警告が出ません。縦と横が 50 のホールなら、0.5 まで離れられます。
- 階のうちどの部屋でもないところは、すべて 1 つの場所とみなします。部屋として書いていない 2 つの中庭は、行き来できるように見えます。
- `ring` の中の部屋はどれも同じ位置を持つので、全部の部屋の扉を 1 つで書くことはできません。
:::

:::kiritan{locale=en}
## Alternatives

- **Name the rooms, as in `door #office #hall`.** The text would say what the door connects. However, both rooms would need an ID, the position would still be needed to draw the door, and the two could contradict each other. The rooms of a run cannot have IDs with one statement.
- **Name a wall and a distance along it, as in `door south at 1`.** This works well for rectangles. Round rooms, polygons, and turned rooms have no south wall.
- **Give a width instead of a second position.** It is shorter, but every program that draws the map would have to find the direction of the wall. A turned room turns both positions with it.
- **Require a door to be exactly on the wall.** Positions on a round wall usually have endless decimals, so such a door could not be written.
- **Use the nearest wall, however far away it is.** Then a mistake in a position connects two rooms that have no door.
- **Use one tolerance for the whole file.** The right distance depends on `unit`, which can be left out, and on the size of the rooms.
- **Give doors names and IDs.** A sign with a name can already be written as a point next to the door. An ID can be added later, when something refers to a door.
- **Add a statement for openings without a door.** The two would follow the same rules, and a kind says the same.
- **Make a door that is not on a wall an error.** Like other wrong positions, it is still a readable map, and a program can show it.
- **Do nothing.** Points with a kind stay the only way, and no program can find a route.
:::
:::kiritan{locale=ja}
## ほかの案

- **`door #office #hall` のように部屋を書く。** 何をつなぐかをテキストで読めます。しかし、両方の部屋に ID が要り、扉を描くための位置もやはり要ります。位置と部屋の指定が食い違うこともあります。並びの中の部屋には、1 つの文で ID を付けられません。
- **`door south at 1` のように、壁の向きと、壁に沿った距離を書く。** 長方形には向いています。しかし、丸い部屋、多角形、回した部屋には「南の壁」がありません。
- **2 つ目の位置の代わりに幅を書く。** 短くなりますが、地図を描くプログラムがそれぞれ壁の向きを調べることになります。位置を 2 つ書けば、部屋を回したときに両方とも一緒に回ります。
- **扉を壁の真上に置かなければならないことにする。** 丸い壁の上の位置は、ふつう小数が終わりません。そのような扉を書けなくなります。
- **どれだけ離れていても、いちばん近い壁の扉とみなす。** 位置を間違えると、扉のない部屋どうしがつながります。
- **ファイル全体で 1 つの許容範囲を使う。** ちょうどよい距離は、部屋の大きさと、省くこともできる `unit` によって変わります。
- **扉に名前と ID を付ける。** 案内板にある名前は、扉のそばの点として書けます。ID は、扉を指すものができたときに足せます。
- **扉のない開口部に別の文を用意する。** 決まりは `door` とまったく同じになり、違いは種類で表せます。
- **壁の上にない扉をエラーにする。** ほかの位置の間違いと同じで、地図としては読め、プログラムも表示できます。
- **何もしない。** 種類を付けた点で書くしかなく、どのプログラムも経路を見つけられません。
:::

:::kiritan{locale=en}
## Prior art

- [IMDF](https://docs.ogc.org/cs/20-094/Opening/index.html) has a feature called `opening`, which is a line. Its category says who uses it, such as pedestrians or cars, and a separate property describes the door. Layia uses kinds for both.
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) tags doors in OpenStreetMap, and entrances to the building differently from doors inside it. In Layia, the outline of the floor shows the difference.
- [ArchLang](https://github.com/ChanMeng666/archlang) places a door at a position, on a side of a room, or between two rooms, and has a statement `opening` for one without a door. It also covers hinges and the direction in which a door swings, which Layia leaves out.
:::
:::kiritan{locale=ja}
## 前例

- [IMDF](https://docs.ogc.org/cs/20-094/Opening/index.html) には、線で表す `opening` があります。歩行者用か車用かといった使い手を分類で表し、扉そのものは別の項目で説明します。Layia では、どちらも種類で表します。
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) は、OpenStreetMap で扉をタグで表します。建物の出入口には、中の扉とは違うタグを付けます。Layia では、階の輪郭の上にあるかどうかで見分けられます。
- [ArchLang](https://github.com/ChanMeng666/archlang) では、扉の場所を、位置、部屋の辺、2 つの部屋の間のどれかで書きます。扉のない開口部には `opening` という文があります。蝶番や開く向きも書けますが、Layia では扱いません。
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

- Routes from one place to another, which use the connections.
- Doors that lead to another building.
- A door that people can only go through in one direction, or that is closed to visitors.
:::
:::kiritan{locale=ja}
## 今後の可能性

- つながりを使った、ある場所から別の場所への経路。
- 別の建物につながる扉。
- 一方向にしか通れない扉や、来訪者が通れない扉。
:::
