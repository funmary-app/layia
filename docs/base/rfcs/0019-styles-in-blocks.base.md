:::kiritan{locale=en}
# Layia RFC 0019: Styles in blocks
:::
:::kiritan{locale=ja}
# Layia RFC 0019: ブロックの中のスタイル
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-30
- Discussion: https://github.com/funmary-app/layia/pull/86
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-30
- 議論: https://github.com/funmary-app/layia/pull/86
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

A `style` can now be in the block of a floor or a room. It then only applies to this floor, or to this room and everything in it.
:::
:::kiritan{locale=ja}
## 概要

`style` を、階のブロックと部屋のブロックの中にも書けるようにします。適用されるのは、その階だけ、またはその部屋と中にあるものだけです。
:::

:::kiritan{locale=en}
## Motivation

Until now, every `style` is outside of the floors ([RFC 0016](0016-styles.md)). To color one garden, an author gives it a kind or an ID and writes a rule for it somewhere else. In a map with several floors, the two places are far apart. Someone who removes the garden easily forgets the rule, and someone who reads the rule has to search for the garden.

The same ID can be on several floors, so a rule for `#stairs` changes all of them. There is no way to give only one floor another background.
:::
:::kiritan{locale=ja}
## 動機

これまで、`style` はすべて階の外に書きました ([RFC 0016](0016-styles.md))。中庭の 1 つに色を付けるだけでも、種類か ID を付け、離れた場所に規則を書くことになります。階がいくつもある地図では、この 2 か所が遠く離れます。中庭を消す人は規則を消し忘れやすく、規則を読む人は中庭を探すことになります。

また、同じ ID を複数の階で使えるので、`#stairs` の規則はすべての階の階段を変えます。1 つの階だけ背景の色を変える方法もありません。
:::

:::kiritan{locale=en}
## Guide

Write a `style` in the block of the room that it is for:

```text
floor 1 {
  [Garden] at 12,4 8x8 round {
    style { .layia-room { fill: #dfeed8 } }
  }
  [Hall] at 0,0 10x9 {
    [Desk] at 1,1 3x2
    door at 10,4
    style {
      .layia-room { fill: #fbe6cd }
      .layia-door { stroke: crimson }
    }
  }
}
```

The garden needs no kind. In the hall, the CSS applies to the hall, the desk, and the door, but not to other rooms and doors.

In the block of a floor, the CSS applies to the drawing of this floor:

```text
floor B1 {
  [Parking] at 0,0 40x20
  style { .layia { --layia-floor: #dddddd } }
}
```

Every block can have several of them, so each can be right below the thing that it is about. Colors for the whole map still belong outside of the floors.
:::
:::kiritan{locale=ja}
## 使い方

見た目を変えたい部屋のブロックに `style` を書きます。

```text
floor 1 {
  [中庭] at 12,4 8x8 round {
    style { .layia-room { fill: #dfeed8 } }
  }
  [ホール] at 0,0 10x9 {
    [受付] at 1,1 3x2
    door at 10,4
    style {
      .layia-room { fill: #fbe6cd }
      .layia-door { stroke: crimson }
    }
  }
}
```

中庭に種類を付ける必要はありません。ホールに書いた CSS は、ホール、受付、扉に適用されます。ほかの部屋や扉は変わりません。

階のブロックに書いた CSS は、その階の図に適用されます。

```text
floor B1 {
  [駐車場] at 0,0 40x20
  style { .layia { --layia-floor: #dddddd } }
}
```

どのブロックにも `style` をいくつでも書けるので、それぞれを対象のすぐ下に置けます。地図全体で使う色は、これまでどおり階の外に書きます。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Styles in blocks" to the [specification](../../spec/en/layia.md). In the results of the conformance tests, floors and rooms can have `styles`.

The CSS of a room means the same as in the `@scope` of CSS. The drawing of the `layia` package puts the room into a `<g>` element with a `<style>` whose rules are in `@scope { }`. The room cannot be the root itself, because `.layia-room` does not match the root of its scope. Doors, windows, and points are drawn after all rooms, so they get another `<g>` with the same CSS.

The CSS of a floor is a normal style sheet in the drawing of this floor. It has no `@scope`, because `.layia` would not match the drawing.

A floor file cannot contain `style from`. A program calls `listFiles` with the file of the building to find out what else it has to read. If floor files could name more files, it would have to read them first and then ask again.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「ブロックの中のスタイル」の節を加えます。適合テストの結果では、階と部屋にも `styles` が入ることがあります。

部屋に書いた CSS の意味は、CSS の `@scope` の中と同じです。`layia` パッケージの図では、部屋を `<g>` 要素に入れ、規則を `@scope { }` で囲んだ `<style>` を同じ要素に置きます。部屋そのものは起点にできません。`.layia-room` が、スコープの起点には一致しないためです。扉、窓、点は、すべての部屋のあとに描くので、同じ CSS を持つ別の `<g>` に入れます。

階に書いた CSS は、その階の図の中の、ふつうのスタイルシートになります。`@scope` で囲まないのは、囲むと `.layia` が図に一致しなくなるためです。

階のファイルに `style from` は書けません。プログラムは、ほかに読むファイルを知るために、建物のファイルを `listFiles` に渡します。階のファイルからも別のファイルを指せると、階のファイルを読んでから、もう一度調べることになります。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/styles/`](../../../tests/styles), for example `styles-in-rooms.layia` and `style-in-a-floor.layia`.
:::
:::kiritan{locale=ja}
### テストケース

`styles-in-rooms.layia` や `style-in-a-floor.layia` など、[`tests/styles/`](../../../tests/styles) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** A room and its color are added, moved, and removed together.
- **Little effort to write.** There is no new word. A room that exists once needs no kind or ID for its color.
- **Readable as text.** CSS can now be between the rooms, which makes a floor longer to read. Authors can still keep all of it at the end of the file.
- **One format.** Where a `style` applies follows from the block that it is in, as for everything else in a block.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** 部屋と色を、まとめて足したり、動かしたり、消したりできます。
- **書く手間が少ない:** 新しい単語はありません。1 つしかない部屋なら、色のために種類や ID を付けなくて済みます。
- **テキストのまま読める:** 部屋の間に CSS が入ることがあり、そのぶん階の記述は長くなります。これまでどおり、CSS をファイルの最後にまとめることもできます。
- **形式は 1 つ:** `style` を適用する範囲は、書いたブロックで決まります。ブロックに書くほかのものと同じ決まりです。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. A `style` in a block was an error before.

Floors and rooms in the result of `parse` have a new list, `styles`. A program that draws the map on its own and only uses the `styles` of the building shows the map without the new ones. `listFiles` also returns the CSS files in the blocks.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。ブロックの中の `style` は、これまでエラーでした。

`parse` の結果では、階と部屋に `styles` という並びが増えます。自分で地図を描くプログラムが建物の `styles` だけを使っていると、ブロックの中のスタイルは図に出ません。`listFiles` は、ブロックの中で指している CSS ファイルも返します。
:::

:::kiritan{locale=en}
## Drawbacks

- `@scope` is younger than the rest of the CSS that drawings use. Programs that do not know it, such as some converters from SVG to PNG, ignore the styles of rooms.
- The CSS of a room can be in a drawing up to three times: for the rooms, for the doors and windows, and for the points.
- There are now three places for a color, and a reader has to know which one wins.
:::
:::kiritan{locale=ja}
## 欠点

- `@scope` は、図で使うほかの CSS より新しい機能です。SVG を PNG に変換するツールの一部のように、`@scope` に対応していないプログラムでは、部屋に書いたスタイルが無視されます。
- 部屋に書いた CSS は、部屋、扉と窓、点のために、図の中に最大で 3 回入ります。
- 色を書ける場所が 3 種類になります。読む人は、どれが優先されるかを知っておく必要があります。
:::

:::kiritan{locale=en}
## Alternatives

- **Only allow it in floors.** This needs no `@scope`. The color of a single room would still be away from the room.
- **Let a `style` in a block apply to the whole map.** It could be written below its room, but the room would still need an ID, and a rule for `.layia-room` would change every room.
- **Write the selectors of a room with nesting, as in `& { fill: green }`.** Programs would only need CSS nesting, which is older than `@scope`. The same CSS could then not be moved between a room and the file, and `@keyframes` and `@font-face` would not work.
- **Declarations without a selector, as in `style { fill: green }`.** This is shorter for one room. The text would no longer be a style sheet, and it would not say whether the name of the room gets the color too.
:::
:::kiritan{locale=ja}
## ほかの案

- **階の中だけに書けるようにする。** `@scope` は要りません。しかし、1 つの部屋の色は、部屋から離れた場所に書くことになります。
- **ブロックの中の `style` も、地図全体に適用する。** 部屋のすぐ下には書けます。しかし、部屋には ID が要り、`.layia-room` の規則はすべての部屋を変えてしまいます。
- **`& { fill: green }` のように、CSS の入れ子で部屋を指す。** 対応するプログラムは、`@scope` より古い機能である入れ子だけを知っていれば済みます。しかし、部屋とファイルの間で CSS をそのまま移せず、`@keyframes` と `@font-face` も使えません。
- **`style { fill: green }` のように、セレクターを書かない。** 1 つの部屋なら短く書けます。しかし、スタイルシートとしては正しくなくなり、部屋の名前にも色が付くのかどうかも読み取れません。
:::

:::kiritan{locale=en}
## Prior art

- A `<style>` element with `@scope` and no selector applies to the element that contains it.
- Styles in components of Astro, Svelte, and Vue only apply to the component that they are in.
:::
:::kiritan{locale=ja}
## 前例

- HTML の `<style>` の中でセレクターを付けずに `@scope` を使うと、`<style>` を含む要素の中だけに適用されます。
- Astro、Svelte、Vue では、コンポーネントに書いたスタイルを、そのコンポーネントだけに適用できます。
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

- `style from` in a floor file.
- A `style` in the block of a `row`, a `column`, or a `ring` that applies to all of its rooms.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 階のファイルの中の `style from`。
- `row`、`column`、`ring` のブロックに書き、その中のすべての部屋に適用する `style`。
:::
