:::kiritan{locale=en}
# Layia RFC 0016: Styles
:::
:::kiritan{locale=ja}
# Layia RFC 0016: スタイル
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Discussion: https://github.com/funmary-app/layia/pull/35
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 議論: https://github.com/funmary-app/layia/pull/35
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

A file can contain CSS for programs that draw the map, as in `style { .hall { fill: #cde } }`, or name a CSS file, as in `style from "map.css"`. The kinds and IDs of rooms are the classes and IDs in the CSS.
:::
:::kiritan{locale=ja}
## 概要

地図を描くプログラムのための CSS を、`style { .hall { fill: #cde } }` のようにファイルの中に書けるようにします。`style from "map.css"` と書けば、別の CSS ファイルも使えます。部屋の種類と ID は、CSS のクラスと ID になります。
:::

:::kiritan{locale=en}
## Motivation

The format says what a room is, and leaves the colors to the program that draws the map. An app for one campus can live with that, because its developers write the CSS. Someone who only writes a map cannot. They open it in an editor or draw it with a command, and every program shows it in its own colors. There is no place to say that the halls are blue and the storage rooms gray, and nothing to pass on with the map.

The kinds and IDs of rooms already look like selectors in CSS, and consist only of characters that CSS allows there. What is missing is a place for the CSS.
:::
:::kiritan{locale=ja}
## 動機

この形式で表すのは部屋が何であるかまでで、色は地図を描くプログラムに任せています。1 つの大学のためのアプリなら、開発者が CSS を書くので困りません。しかし、地図だけを書く人は困ります。エディターで開いてもコマンドで描いても、プログラムごとに違う色になるためです。ホールは青、倉庫は灰色と決めても、それを書く場所がなく、地図と一緒に渡すこともできません。

部屋の種類と ID は、もともと CSS のセレクターと同じ見た目で、CSS でそのまま使える文字だけでできています。足りないのは、CSS を書く場所です。
:::

:::kiritan{locale=en}
## Guide

Write CSS between the braces of a `style`:

```text
building: "Library"

floor 1 {
  [Lobby] #lobby at 0,0 12x8 .hall
  [Stock room] at 12,0 4x8 .storage
}

style {
  .hall { fill: #cfe3f5 }
  .storage { fill: #ddd }
  #lobby { stroke: crimson }
}
```

If several maps share their colors, put the CSS in a file and name it in each of them. A `style` after it can change some of the rules:

```text
style from "../shared/campus.css"
style { #lobby { stroke: crimson } }
```

A CSS file is only used if a `style` names it. A `map.css` beside `map.layia` has no effect on its own.

Some classes exist in every map. `.layia-room` stands for all rooms, and `.layia-name` for their names:

```text
style {
  .layia-name { font-family: serif }
}
```

The colors that a program uses on its own are in variables, which can be replaced one by one. This is also how a map gets other colors in a dark browser:

```text
style {
  @media (prefers-color-scheme: dark) {
    .layia {
      --layia-background: #1b1a18;
      --layia-floor: #2a2825;
      --layia-room: #37342f;
      --layia-text: #eee8df;
    }
  }
}
```
:::
:::kiritan{locale=ja}
## 使い方

`style` の波括弧の中に、CSS を書きます。

```text
building: "図書館"

floor 1 {
  [ロビー] #lobby at 0,0 12x8 .hall
  [倉庫] at 12,0 4x8 .storage
}

style {
  .hall { fill: #cfe3f5 }
  .storage { fill: #ddd }
  #lobby { stroke: crimson }
}
```

いくつかの地図で同じ色を使うときは、CSS を別のファイルに書き、それぞれの地図から指します。その後ろの `style` で、一部だけを変えられます。

```text
style from "../shared/campus.css"
style { #lobby { stroke: crimson } }
```

CSS ファイルが使われるのは、`style` に書いたときだけです。`map.layia` の隣に `map.css` を置いただけでは、何も変わりません。

どの地図にも共通のクラスもあります。`.layia-room` はすべての部屋、`.layia-name` は部屋の名前を表します。

```text
style {
  .layia-name { font-family: serif }
}
```

プログラムが自分で決めた色は変数に入っているので、1 つずつ置き換えられます。ブラウザーがダークモードのときだけ、別の色にすることもできます。

```text
style {
  @media (prefers-color-scheme: dark) {
    .layia {
      --layia-background: #1b1a18;
      --layia-floor: #2a2825;
      --layia-room: #37342f;
      --layia-text: #eee8df;
    }
  }
}
```
:::

:::kiritan{locale=en}
## Specification

This RFC adds the section "Styles" to the [specification](../../spec/en/layia.md). The path of a CSS file follows the rules for other paths, but ends with `.css`.

`layia` and words that start with `layia-` can no longer be kinds. A drawing uses them as classes, and a later version can add more of them without changing the look of a map that exists.

It also changes two places in [RFC 0002](0002-goals-and-scope.md): the list of what the first version includes, and the paragraph about appearance, which left colors to programs alone.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「スタイル」の章を加えます。CSS ファイルのパスは、`.css` で終わるほかは、ほかのパスと同じ決まりに従います。

`layia` と、`layia-` で始まる単語は、種類に使えなくなります。図のクラスに使うためです。あとのバージョンでクラスを増やしても、今ある地図の見た目は変わりません。

[RFC 0002](0002-goals-and-scope.md) も 2 か所を変えます。最初のバージョンに入れるものの一覧と、色をプログラムだけに任せていた「見た目」の説明です。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/styles/`](../../../tests/styles).
:::
:::kiritan{locale=ja}
### テストケース

[`tests/styles/`](../../../tests/styles) にあります。
:::

:::kiritan{locale=en}
## Design goals

- **Small diffs.** A new color changes one line of CSS, and not every room.
- **Little effort to write.** There is one new word. `from` works as it does after a floor.
- **Readable as text.** The rooms stay free of colors. The CSS is in one place, which a reader can skip.
- **One format.** Colors are written in CSS and nowhere else, so no second language for them can grow inside Layia.
:::
:::kiritan{locale=ja}
## 目標との関係

- **差分が小さい:** 色を変えても、変わるのは CSS の 1 行だけです。部屋の行は変わりません。
- **書く手間が少ない:** 新しい単語は `style` の 1 つだけです。`from` は、階の後ろと同じように使えます。
- **テキストのまま読める:** 部屋の行に色は入りません。CSS は 1 か所にまとまっているので、読み飛ばせます。
- **形式は 1 つ:** 色は CSS だけで書きます。色を書くための別の言葉が、Layia の中に増えることはありません。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning. `style` was an error before.

Programs that do not draw maps can ignore the new entry in the result. `listFiles` now returns CSS files as well, so a program that reads every file in its list also reads the CSS. `parse` and `check` work without it.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。`style` は、これまでエラーでした。

地図を描かないプログラムは、結果に加わった項目を無視できます。`listFiles` は CSS ファイルも返すようになるので、一覧のファイルをすべて読むプログラムは、CSS も読み込みます。`parse` と `check` は、CSS がなくても動きます。
:::

:::kiritan{locale=en}
## Drawbacks

- A parser has to know enough CSS to find the `}` that ends it, and an editor has to highlight two languages in one file.
- CSS can load files from the network and change the page around the map. A program that shows maps from strangers has to protect itself, which was not necessary before.
- The colors that an author chooses may not suit every program, for example one with a dark background.
- Programs that do not draw SVG can only use a part of the CSS, or none of it.
:::
:::kiritan{locale=ja}
## 欠点

- パーサーは、CSS の終わりの `}` を見つけられるだけの CSS の知識を持つことになります。エディターも、1 つのファイルの中で 2 つの言語を色分けすることになります。
- CSS は、ネットワークからファイルを読み込んだり、地図のまわりのページを変えたりできます。知らない人の地図を表示するプログラムには、これまで要らなかった備えが要ります。
- 書き手が選んだ色が、どのプログラムにも合うとは限りません。背景が暗いプログラムなどです。
- SVG を描かないプログラムでは、CSS の一部しか使えないか、まったく使えません。
:::

:::kiritan{locale=en}
## Alternatives

- **Keep CSS out of the file, and pass it to the program.** The format would not change, and a map would look right in every app. The author of a map could not choose its colors, though, and each program would need its own setting for the CSS.
- **A separate word for files, as in `import "map.css"`.** It is familiar from JavaScript and CSS. The format would then have two ways to refer to a file, because floors use `from`.
- **`<style>` and `</style>`, as in HTML.** The end is easier to find. Tags would be a second kind of block next to the braces.
- **Properties for colors, as in `fill: "#cde"` in the block of a room.** They would be repeated in every room, and the list of properties would never be complete.
- **Use a CSS file with the same name as the map by itself.** Nothing would have to be written, but nobody could tell from the map why it is blue.
:::
:::kiritan{locale=ja}
## ほかの案

- **CSS はファイルに書かず、プログラムに渡す。** 形式を変えずに済み、どのアプリでもアプリに合った見た目になります。しかし、地図の書き手は色を選べず、プログラムごとに CSS の設定が要ります。
- **`import "map.css"` のように、ファイル用の別の単語を使う。** JavaScript や CSS で見慣れた形です。しかし、階では `from` を使うので、ファイルの指し方が 2 種類になります。
- **HTML のように `<style>` と `</style>` で囲む。** 終わりを見つけやすくなります。しかし、波括弧のほかに、もう 1 種類の囲み方が増えます。
- **部屋のブロックに `fill: "#cde"` のような色のキーを書く。** すべての部屋に同じことを書くことになります。キーをいくつ足しても、足りないものが残ります。
- **地図と同じ名前の CSS ファイルを自動で使う。** 何も書かずに済みます。しかし、地図のファイルを見ても、なぜ青いのかが分かりません。
:::

:::kiritan{locale=en}
## Prior art

- HTML has `<style>` for CSS in the page and `<link>` for CSS files. SVG has `<style>` too.
- Components of Astro, Svelte, and Vue contain their CSS in a `<style>` next to the markup. Astro imports CSS files with a statement of their own.
:::
:::kiritan{locale=ja}
## 前例

- HTML では、ページの中の CSS を `<style>` に書き、CSS ファイルを `<link>` で指します。SVG にも `<style>` があります。
- Astro、Svelte、Vue のコンポーネントでは、マークアップと同じファイルの `<style>` に CSS を書きます。Astro では、CSS ファイルを専用の文で読み込みます。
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

- A `style` in the block of a floor that only applies to this floor. [RFC 0019](0019-styles-in-blocks.md) adds it.
- Formatting the CSS together with the rest of the file.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 階のブロックに書き、その階だけに使う `style`。[RFC 0019](0019-styles-in-blocks.md) で加えました。
- ファイルのほかの部分と一緒に、CSS も整形すること。
:::
