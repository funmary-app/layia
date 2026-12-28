:::kiritan{locale=en}
# Layia RFC 0011: Links to other buildings
:::
:::kiritan{locale=ja}
# Layia RFC 0011: 別の建物とのつながり
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/22
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/22
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC adds the key `link` to rooms. It names the file of another building, and optionally a room in it, where the room continues. Each building keeps its own file.
:::
:::kiritan{locale=ja}
## 概要

部屋に `link` というキーを加えます。部屋の続きがある別の建物のファイルと、必要ならその中の部屋を書きます。建物ごとにファイルを分けることは変わりません。
:::

:::kiritan{locale=en}
## Motivation

Buildings on a campus, a hospital site, or in a shopping district are often connected by bridges and tunnels. On the campus map that Layia started from, a corridor leads from floor 2 of one building to floor 3 of another. The same level has a different number in each building.

Today such a place can only be a point with a name, such as `[To the main building]`. A program cannot open the right floor of the other map when someone selects it, and a way ends there.
:::
:::kiritan{locale=ja}
## 動機

大学のキャンパス、病院、商店街などでは、建物どうしが渡り廊下や地下通路でつながっていることがよくあります。Layia のもとになった学内マップでは、ある建物の 2 階から別の建物の 3 階へ廊下が続いています。同じ高さの階でも、建物によって番号が違います。

今は、`[本部棟へ]` のような名前の点を置くしかありません。選んだときにプログラムが別の地図の正しい階を開くことはできず、通り道もそこで終わります。
:::

:::kiritan{locale=en}
## Guide

Both files say where their part of the bridge continues. In `research.layia`:

```text
floor 2 {
  [Bridge] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

In `main.layia`, in the same folder:

```text
floor 3 {
  [Bridge] #bridge at 0,12 8x2 { link: "research.layia" 2#bridge }
}
```

The bridge can also belong to one building only. The other file then has a point at its end. If all floors of two wings are connected, one line is enough, because the floor can be left out:

```text
floor 1..5 {
  [Passage] #passage at 20,0 2x4 { link: "east.layia" #passage }
}
```
:::
:::kiritan{locale=ja}
## 使い方

両方のファイルに、渡り廊下の続きがどこにあるかを書きます。`research.layia` には次のように書きます。

```text
floor 2 {
  [渡り廊下] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

同じフォルダーの `main.layia` には次のように書きます。

```text
floor 3 {
  [渡り廊下] #bridge at 0,12 8x2 { link: "research.layia" 2#bridge }
}
```

渡り廊下を片方の建物だけに書いてもかまいません。もう片方のファイルには、廊下の終わりに点を置きます。2 つの棟がすべての階でつながっているときは、階を省けるので 1 行で済みます。

```text
floor 1..5 {
  [連絡通路] #passage at 20,0 2x4 { link: "east.layia" #passage }
}
```
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Links to other buildings" to the [specification](../../spec/en/layia.md), with the key `link` and the rules for paths.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「別の建物とのつながり」の章を加え、`link` というキーとパスの決まりを定めます。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/links/`](../../tests/links).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/links/`](../../tests/links) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** Renaming a room in the other building does not change the link, because it uses the ID.
- **Little effort to write.** One line connects a room, or the same room on many floors.
- **Readable as text.** The name of the file and the floor say where the room leads.
- **Any building.** The buildings can have different floor numbers, scales, and orientations.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** つながりは ID で書くので、相手の部屋の名前が変わっても直す必要はありません。
- **書く手間が少ない:** 1 行で 1 つの部屋をつなげます。多くの階の同じ部屋も、1 行でつなげます。
- **テキストのまま読める:** ファイルの名前と階を見れば、どこに続くかが分かります。
- **どの建物も書ける:** 建物によって、階の番号、縮尺、向きが違っていてもかまいません。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `link` was an error before.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`link` はこれまでエラーでした。
:::

:::kiritan{locale=en}
## Drawbacks

- A wrong link is only found by a program that has both files. The parser and `check` look at one file.
- If a file is moved or renamed, every link to it has to be changed.
- How two buildings lie next to each other cannot be described, so a program cannot draw them on one map without more information.
- A route cannot have stops in two buildings.
:::
:::kiritan{locale=ja}
## 欠点

- 間違ったつながりは、両方のファイルを持つプログラムでしか見つけられません。パーサーと `check` は、1 つのファイルだけを調べます。
- ファイルを動かしたり名前を変えたりすると、それを指すすべての `link` を直すことになります。
- 建物どうしの位置関係は書けません。1 枚の地図に並べて描くには、ほかの情報が要ります。
- 1 つの経路で、2 つの建物の部屋に立ち寄ることはできません。
:::

:::kiritan{locale=en}
## Alternatives

- **Describe several buildings in one file.** Links could then be checked. However, a campus would become one very long file, and RFC 0002 limits a file to one building.
- **Give each building an ID instead of using the path.** Files could be moved freely, but something else would have to say which file has which ID.
- **Connect rooms that have the same ID in two files.** Nothing would have to be written, but common IDs such as `#stairs` would connect by accident.
- **Write everything in one string, as in `"main.layia#3#bridge"`.** It needs no new kind of value. The stop would look different from the one in a `route`, and `#` is allowed in the name of a file.
- **Allow `link` on doors.** Two buildings that touch can share a door. A point next to that door says the same, and only rooms and points need a `link`.
- **Allow the addresses of websites.** A program would then have to load files from the network, which not every program can or should do.
- **Let one link count in both directions.** A program that only reads the other file would not know about it.
- **Do nothing.** Points with a name remain the only way.
:::
:::kiritan{locale=ja}
## ほかの案

- **1 つのファイルに複数の建物を書く。** つながりを確かめられます。しかし、キャンパス全体が 1 つの長いファイルになります。1 つのファイルに 1 つの建物を書くことは、RFC 0002 で決めています。
- **パスではなく、建物ごとの ID で指す。** ファイルを自由に動かせます。しかし、どのファイルがどの ID かを、ほかのところに書くことになります。
- **2 つのファイルにある同じ ID の部屋をつなぐ。** 何も書かずに済みます。しかし、`#stairs` のようなよくある ID が、意図せずつながります。
- **`"main.layia#3#bridge"` のように、1 つの文字列に書く。** 新しい種類の値は要りません。しかし、`route` の立ち寄り先と書き方が変わります。`#` はファイルの名前にも使えるので、区切りにも向きません。
- **扉にも `link` を書けるようにする。** 接している 2 つの建物が、扉を共有することもあります。扉のそばに点を置けば同じことを表せるので、部屋と点だけにしました。
- **Web サイトのアドレスも書けるようにする。** プログラムは、ネットワークからファイルを読み込むことになります。それができないプログラムや、すべきでないプログラムもあります。
- **片方の `link` で、両方の向きをつなぐ。** 相手のファイルだけを読むプログラムには、つながりが分かりません。
- **何もしない。** 名前を付けた点で書くしかありません。
:::

:::kiritan{locale=en}
## Prior art

- HTML links to a place in another page with a relative address and an ID, as in `main.html#bridge`. Layia uses the same idea, with the floor in between.
- In [IMDF](https://docs.ogc.org/cs/20-094/), one archive describes a venue that can contain several buildings, so no links between files are needed.
:::
:::kiritan{locale=ja}
## 前例

- HTML では、`main.html#bridge` のように、相対的なアドレスと ID で別のページの中の場所を指します。Layia の `link` も同じ考え方で、間に階が入ります。
- [IMDF](https://docs.ogc.org/cs/20-094/) では、1 つのアーカイブで施設全体を表し、その中に複数の建物を含められます。そのため、ファイルの間をつなぐ必要がありません。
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

- A tool that checks all links in a folder.
- A file that says how several buildings lie next to each other.
:::
:::kiritan{locale=ja}
## 今後の可能性

- フォルダーの中のすべてのつながりを確かめるツール。
- 複数の建物の位置関係を書くファイル。
:::
