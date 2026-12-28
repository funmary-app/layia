:::kiritan{locale=en}
# LAYIA RFC 0010: Routes
:::
:::kiritan{locale=ja}
# LAYIA RFC 0010: 経路
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/21
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/21
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC defines which ways lead through a building, so that every program finds the same ones. They follow from the doors, from rooms with the same ID on several floors, and from the new key `pass`, which closes a door or a room or limits it to one direction. A new statement `route` names a route that the author recommends.
:::
:::kiritan{locale=ja}
## 概要

建物の中をどう通れるかを定め、どのプログラムでも同じ結果になるようにします。通れるところは、扉、違う階にある同じ ID の部屋、新しいキー `pass` から決まります。`pass` は、扉や部屋を通れなくしたり、一方向にだけ通れるようにしたりします。また、`route` という文で、書き手が勧める経路に名前を付けられます。
:::

:::kiritan{locale=en}
## Motivation

"How do I get there?" is the question that a guide map is made for. With the doors of [RFC 0009](./0009-doors-and-windows.md), most of the answer is already in the file. What is missing is how floors are connected, and where a door or a room does not let people through. If each program guessed this, one would send visitors up a down escalator and another through the air above a hall.

Some routes do not follow from the building at all. A museum has an order in which an exhibition is meant to be seen, and a hospital may want visitors to take a certain way. Only the author knows these.
:::
:::kiritan{locale=ja}
## 動機

「そこへはどう行けばよいか」は、案内図がまず答えるべき問いです。[RFC 0009](./0009-doors-and-windows.md) の扉があれば、答えのほとんどはもうファイルにあります。足りないのは、階どうしがどうつながっているかと、どの扉や部屋が通れないかです。これをプログラムがそれぞれ推測すると、下りのエスカレーターを上らせるものや、ホールの上の空中を通らせるものが出てきます。

建物からは決まらない経路もあります。美術館には展示を見てほしい順番があり、病院には来訪者に通ってほしい道があるかもしれません。それを知っているのは書き手だけです。
:::

:::kiritan{locale=en}
## Guide

Nothing has to be written for ordinary ways. If the rooms have doors, and the stairs have the same ID on every floor, a program can find a way:

```text
floor 1,2 {
  row at 0,0 each 4x4 .office { [{floor}01..{floor}04] { door at 2,4 } }
  [Stairs] #stairs at 16,0 2x4 .stairs { door at 1,4 }
  [Corridor] #corridor at 0,4 18x2 .corridor
}
```

`pass` marks the exceptions:

```text
[Exit gate] at 0,0 2x2 { door at 2,1 { pass: "out" } }
[Escalator] #escalator at 4,0 2x6 { pass: "up" }
[Lecture hall] at 8,0 8x6 { pass: "none" }
```

People can only leave the exit gate through its door, and the escalator only goes up. Visitors can go to the lecture hall, but no way leads through it to somewhere else.

A route has a name and a list of stops. A stop is a floor and an ID:

```text
route [Highlights] 1#lobby #sculptures #stairs 2#stairs #paintings .tour
```

The floor only has to be written when it changes. Between two stops, the program finds the way. If there is none, a checker reports `route-broken`.
:::
:::kiritan{locale=ja}
## 使い方

ふつうの通り道のために書くことはありません。部屋に扉があり、階段の ID がどの階でも同じなら、プログラムが行き方を見つけられます。

```text
floor 1,2 {
  row at 0,0 each 4x4 .office { [{floor}01..{floor}04] { door at 2,4 } }
  [階段] #stairs at 16,0 2x4 .stairs { door at 1,4 }
  [廊下] #corridor at 0,4 18x2 .corridor
}
```

例外には `pass` を書きます。

```text
[出口] at 0,0 2x2 { door at 2,1 { pass: "out" } }
[エスカレーター] #escalator at 4,0 2x6 { pass: "up" }
[講堂] at 8,0 8x6 { pass: "none" }
```

出口の扉は出る向きにだけ通れ、エスカレーターは上りだけです。講堂には行けますが、通り抜けてほかの場所へ行くことはできません。

経路には、名前と立ち寄り先を書きます。立ち寄り先は、階と ID の組です。

```text
route [見どころ] 1#lobby #sculptures #stairs 2#stairs #paintings .tour
```

階は、変わるときにだけ書けば足ります。立ち寄り先から次の立ち寄り先までの行き方は、プログラムが見つけます。行き方がなければ、検査ツールが `route-broken` を知らせます。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Routes" to the [specification](../../spec/en/layia.md), with the key `pass` and the statement `route`. It adds the warning `route-broken` and a second condition to `door-unclear`. In results, a point now has `between`, which says where it is.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「経路」の章を加え、`pass` というキーと `route` という文を定めます。警告には `route-broken` を加え、`door-unclear` の条件を 1 つ増やします。結果では、点がどの場所にあるかを `between` で表します。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/routes/`](../../tests/routes). Which ways there are is tested by `route-broken`, in [`tests/warnings/`](../../tests/warnings).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/routes/`](../../tests/routes) にあります。どこを通れるかは、[`tests/warnings/`](../../tests/warnings) で `route-broken` が出るかどうかによって確かめます。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** A closed door is one more word on its line. Moving a room does not change the routes that stop there.
- **Little effort to write.** Most buildings need no `pass`. A route lists only the stops, not the corridors and stairs between them.
- **Readable as text.** The stops of a route can be read in order. The IDs only help if they are chosen well.
- **Any building.** Escalators, ticket gates, open halls, and one-way tours can be described without a special statement for each.
- **No dialects.** The specification says where a way can go. It does not say which one is the best, because this depends on the visitor.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** 扉を通れなくするときに変わるのは、その扉の 1 行だけです。部屋を動かしても、そこに立ち寄る経路は変わりません。
- **書く手間が少ない:** ほとんどの建物では `pass` が要りません。経路には立ち寄り先だけを書き、間の廊下や階段は書かなくてかまいません。
- **テキストのまま読める:** 立ち寄り先を順に読めます。ただし、分かりやすい ID を付けておく必要があります。
- **どの建物も書ける:** エスカレーター、改札、吹き抜け、一方通行の順路を、それぞれに専用の文を設けずに書けます。
- **方言を作らない:** どこを通れるかを仕様で定めます。どれがいちばんよいかは来訪者によって違うので、定めません。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning, and `pass` and `route` were errors before. In a file with doors or shared IDs, programs can now rely on what these mean for a way through the building. A checker reports `door-unclear` in one more case, which only concerns the new key.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`pass` と `route` はこれまでエラーでした。扉や、階をまたぐ ID のあるファイルでは、それらが通り道としてどんな意味を持つかを、プログラムが仕様から知ることができます。`door-unclear` の条件が 1 つ増えますが、新しいキーを使ったときにだけ関係します。
:::

:::kiritan{locale=en}
## Drawbacks

- A room without a door counts as open to the floor around it. If the author forgot the door, a way can lead through a wall. If a corridor is a room and has doors, a room that lacks one cannot be reached from it, and only a `route` shows this.
- Everything on a floor that is in no room is one place, so a way can jump between two parts of it that do not touch.
- There are no distances in the rules. A program has to measure them itself, and the result can differ between programs.
- A route needs IDs, so rooms in a run with one statement cannot be stops.
- Opening hours and doors that only staff can use cannot be described, except with kinds or `x-` keys.
:::
:::kiritan{locale=ja}
## 欠点

- 扉のない部屋は、まわりの階から自由に入れるものとみなします。扉を書き忘れると、壁を通り抜ける行き方が見つかることがあります。廊下を扉のある部屋として書いたときは、扉を書き忘れた部屋へ廊下から行けなくなります。これに気づけるのは、`route` を書いたときだけです。
- 階のうちどの部屋でもないところは 1 つの場所なので、離れた部分の間を飛び越える行き方が見つかることがあります。
- 距離の決まりはありません。プログラムがそれぞれ測るので、選ぶ道が違うことがあります。
- 経路には ID が要ります。1 つの文でまとめて書いた並びの部屋は、立ち寄り先にできません。
- 開いている時間や、職員だけが使える扉は、種類か `x-` のキーでしか表せません。
:::

:::kiritan{locale=en}
## Alternatives

- **Only compute ways, without `route`.** The format would be smaller. The order of an exhibition does not follow from the building, so it would have to be kept somewhere else.
- **Only write routes, without rules for ways.** A program could then only show the routes that the author thought of. A building with 100 rooms has thousands of pairs.
- **Write every room that a route goes through.** This would need no rules, but a new door or a moved staircase would change many routes.
- **Write a route as a line with coordinates.** It could be drawn at once, but it would not follow a room that is moved, and it would not say where it leads.
- **Write the stops one below the other in a block.** A new stop would be a line of its own. Short routes would take several lines, though, and most routes have only a few stops.
- **Let a route start with an ID alone, if only one floor has it.** An ID that is added on another floor would then make the route an error.
- **Tell stairs and open halls apart by their kind.** Any word can be a kind, and no kind has a meaning in the format. A program would have to know the words for stairs in every language.
- **Let rooms with the same ID be connected only if a key says so.** Stairs and elevators are far more common than open halls, so most files would need the key.
- **Use words such as `one-way` instead of `"in"` and `"out"`.** A one-way door needs a direction, and the block it is in already gives one.
- **Treat a room without a door as closed.** A map without any doors would then have no ways at all, and a counter inside a hall would need a door.
:::
:::kiritan{locale=ja}
## ほかの案

- **行き方の計算だけにし、`route` は設けない。** 形式は小さくなります。しかし、展示を見る順番は建物からは決まらないので、ほかのところに書くことになります。
- **経路を書くだけにし、通り方は定めない。** プログラムは、書き手が思いついた経路しか示せません。部屋が 100 ある建物では、出発点と行き先の組が何千にもなります。
- **経路が通る部屋をすべて書く。** 通り方の決まりは要りません。しかし、扉を足したり階段を動かしたりすると、多くの経路を直すことになります。
- **経路を座標の線で書く。** そのまま描けます。しかし、部屋を動かしても線は動かず、どこへ行く経路かも分かりません。
- **立ち寄り先をブロックの中に 1 行ずつ書く。** 立ち寄り先を足すと、差分が 1 行になります。しかし、短い経路にも何行も要ります。ほとんどの経路では、立ち寄り先は数か所です。
- **1 つの階にしかない ID なら、経路を ID だけで始められるようにする。** ほかの階に同じ ID を足したときに、経路がエラーになります。
- **階段と吹き抜けを種類で見分ける。** 種類にはどんな単語でも使え、形式の中では意味を持ちません。プログラムは、階段を表す単語をあらゆる言語で知っておくことになります。
- **同じ ID の部屋は、キーを書いたときだけつながるようにする。** 階段やエレベーターは吹き抜けよりずっと多いので、ほとんどのファイルでキーが必要になります。
- **`"in"` と `"out"` の代わりに `one-way` のような単語を使う。** 一方通行の扉には向きが要ります。扉を書いたブロックを基準にすれば、向きが決まります。
- **扉のない部屋には入れないことにする。** 扉を 1 つも書いていない地図では、どこへも行けなくなります。ホールの中の受付にも扉が要ります。
:::

:::kiritan{locale=en}
## Prior art

- [IMDF](https://docs.ogc.org/cs/20-094/Relationship/index.html) has a feature called `relationship`. It connects two places, directed or undirected, and also describes elevators between floors. LAYIA derives most of this from positions and IDs, and `pass` covers the direction.
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) gives stairs and elevators a list of the levels that they serve. In LAYIA, they appear on each floor with the same ID.
- [ArchLang](https://github.com/ChanMeng666/archlang) has a statement `route` with coordinates, for example for fire engines. The routes in this RFC go from room to room instead.
:::
:::kiritan{locale=ja}
## 前例

- [IMDF](https://docs.ogc.org/cs/20-094/Relationship/index.html) には `relationship` があります。2 つの場所を、向きのあるつながりか、向きのないつながりで結びます。階の間のエレベーターもこれで表します。LAYIA では、ほとんどが位置と ID から決まり、向きは `pass` で表します。
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) では、階段やエレベーターに、行ける階の一覧を付けます。LAYIA では、それぞれの階に同じ ID で書きます。
- [ArchLang](https://github.com/ChanMeng666/archlang) には、消防車などの経路を座標で書く `route` という文があります。この RFC の経路は、部屋から部屋へ進みます。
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

- Ways that lead to another building.
- A warning for rooms that cannot be reached at all.
- A function in the `layia` package that finds the shortest way between two rooms.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 別の建物への通り道。
- どこからも行けない部屋への警告。
- 2 つの部屋の間のいちばん短い行き方を見つける、`layia` パッケージの関数。
:::
