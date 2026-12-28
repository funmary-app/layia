:::kiritan{locale=en}
# LAYIA RFC 0007: Warnings and conformance
:::
:::kiritan{locale=ja}
# LAYIA RFC 0007: 警告と適合の条件
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/12
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Implemented
- 作成日: 2026-12-28
- 対象の形式のバージョン: 0
- 議論: https://github.com/funmary-app/layia/pull/12
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

This RFC defines five warnings for files that are valid but probably contain a mistake, such as two rooms that overlap. It also says what a parser, a checker, and a formatter have to do to conform to the specification.
:::
:::kiritan{locale=ja}
## 概要

2 つの部屋が重なっているような、書き方は正しくても間違いの疑いが強いファイルのために、5 種類の警告を定めます。また、パーサー、検査ツール、整形ツールがこの仕様に適合するための条件も定めます。
:::

:::kiritan{locale=en}
## Motivation

A wrong number in a position is still a number. The file is valid, and the mistake only shows when someone looks at the map. An AI model that writes a file may not look at it at all.

One mistake is especially easy to make: the position in an inner room, an `add`, or a `cut` counts from the room around it, but the author counts from the floor. Then the `cut` removes nothing, and no error says so.

If each tool chose its own warnings, a file could pass in one editor and fail in another. The same is true for errors: the specification says what an error is, but so far it does not say what a program has to do to support LAYIA.
:::
:::kiritan{locale=ja}
## 動機

位置の数を間違えても、数であることに変わりはありません。ファイルは正しいままで、地図を見て初めて間違いに気づきます。AI がファイルを書くときは、地図をまったく見ないかもしれません。

特に起こりやすい間違いが 1 つあります。中の部屋、`add`、`cut` の位置は外側の部屋から数えますが、階の原点から数えて書いてしまうことです。すると `cut` は何も切り取らず、エラーも出ません。

警告の条件をツールごとに決めると、あるエディターでは問題のないファイルが、別のエディターでは問題になります。エラーにも似た問題があります。何がエラーかは仕様にありますが、LAYIA に対応するプログラムが何をしなければならないかは、まだ書かれていません。
:::

:::kiritan{locale=en}
## Guide

A checker reads a file and lists what looks wrong:

```text
floor 1 {
  [Hall] at 20,10 12x8 .hall {
    cut at 24,12 2x2
  }
  [Office] at 31,10 6x8 .office
}
```

- Line 3, `cut-misses`: the `cut` is at 44,22 of the floor, far away from the hall. `cut at 4,2 2x2` was meant.
- Line 5, `rooms-overlap`: the hall ends at X 32, but the office starts at 31.

The file is still valid, and a program can show it. If the overlap is intended, the author can leave it.

A room that lies inside another on purpose, such as a counter in a hall, belongs in the block of the hall. It then causes no warning.
:::
:::kiritan{locale=ja}
## 使い方

検査ツールは、ファイルを読んで、疑わしいところを一覧にします。

```text
floor 1 {
  [Hall] at 20,10 12x8 .hall {
    cut at 24,12 2x2
  }
  [Office] at 31,10 6x8 .office
}
```

- 3 行目の `cut-misses`: `cut` は階の 44,22 にあり、ホールから遠く離れています。書きたかったのは `cut at 4,2 2x2` です。
- 5 行目の `rooms-overlap`: ホールは X が 32 のところまでありますが、オフィスは 31 から始まっています。

それでもファイルは正しいので、プログラムは地図を表示できます。わざと重ねたのなら、そのままでかまいません。

ホールの中の受付のように、ほかの部屋の中に置く部屋は、外側の部屋のブロックに書きます。そうすれば警告は出ません。
:::

:::kiritan{locale=en}
## Specification

This RFC adds the sections "Warnings" and "Conformance" to the [specification](../../spec/en/layia.md). It does not change which files are valid.
:::
:::kiritan{locale=ja}
## 仕様

[仕様](../../spec/ja/layia.md)に「警告」と「適合の条件」の章を加えます。どのファイルが正しいかは変わりません。
:::

:::kiritan{locale=en}
### Test cases

The files are in [`tests/warnings/`](../../tests/warnings). Their expected outcome lists the warnings instead of the contents.
:::
:::kiritan{locale=ja}
### テストケース

[`tests/warnings/`](../../tests/warnings) にあります。期待する結果には、内容の代わりに警告を書きます。
:::

:::kiritan{locale=en}
## Design goals

- **Writing by people and AI models.** The warnings find typical slips in numbers without anyone looking at the map. Every warning has a line, so a model can correct the file by itself.
- **No dialects.** All checkers use the same conditions and codes. Their own warnings are recognizable by `x-`, like the keys that authors define.
- **Any building.** Nothing that is unusual in a building becomes an error. The warnings can be ignored one by one.
:::
:::kiritan{locale=ja}
## 目標との関係

- **人も AI も書きやすい:** 数の書き間違いのうち、よくあるものを、地図を見なくても見つけられます。どの警告にも行番号があるので、AI が自分でファイルを直せます。
- **方言を作らない:** どの検査ツールも、同じ条件と同じコードを使います。ツールが独自に出す警告は、書き手が決めるキーと同じように `x-` で見分けられます。
- **どの建物も書ける:** 変わった建物だからといって、エラーになることはありません。警告は 1 つずつ無視できます。
:::

:::kiritan{locale=en}
## Compatibility

All files keep their meaning, and no valid file becomes an error. Parsers do not have to change.
:::
:::kiritan{locale=ja}
## 互換性

すべてのファイルの意味は変わりません。正しかったファイルがエラーになることもありません。パーサーを直す必要はありません。
:::

:::kiritan{locale=en}
## Drawbacks

- A file cannot say that something is intended, so its warning comes back at every check. This also affects a room that consists of two separate places on purpose, which the specification allows.
- A checker needs to calculate with areas and arcs, which is more work than the parser itself.
- Two programs can disagree about an area that is almost exactly 0.1%.
- A wrong width in a run moves the rooms after it. If they still fit, there is no warning.
:::
:::kiritan{locale=ja}
## 欠点

- わざとそうしていることをファイルに書く方法がないので、検査のたびに同じ警告が出ます。仕様で認めている、離れた 2 か所からなる部屋でも警告が出ます。
- 検査ツールには面積と円弧の計算が必要で、作る手間はパーサーより大きくなります。
- 面積がちょうど 0.1% に近いところでは、プログラムによって結果が分かれることがあります。
- 並びの中の幅を間違えると、後ろの部屋がずれます。それでもまわりに収まっていれば、警告は出ません。
:::

:::kiritan{locale=en}
## Alternatives

- **Make these conditions errors.** Then a file could not describe a sign that is drawn over a hallway, or a stage that extends into the hall.
- **Leave warnings to each tool.** The specification would be shorter, but the result of a check would depend on the tool.
- **Report every overlap, however small.** Coordinates that are rounded to two decimals leave narrow overlaps between turned rooms. Warnings about them would hide the important ones.
- **Use a fixed distance as the limit instead of a share of the area.** The right distance depends on `unit`, and a file can leave it out.
- **Warn about rooms outside the outline of the floor.** Balconies, outdoor stairs, and entrances often lie there, and an outline is optional anyway.
- **Do not warn about an `add` that is apart.** It can be intended. However, an `add` whose position counts from the floor looks exactly the same, and this is the more likely reason.
- **Measure the exact distance for `add-apart`.** Whether an arc touches another shape depends on tiny rounding errors. Rectangles give the same answer in every program, but they miss an `add` that is only slightly apart next to a slanted side.
- **Let a file turn off a warning.** It needs new syntax, and it is not clear yet how often authors would use it.
- **Define levels of conformance.** Programs could then support only a part of the format, which leads to files that only some of them can read.
:::
:::kiritan{locale=ja}
## ほかの案

- **これらをエラーにする。** 通路に重ねて描く案内板や、客席に張り出した舞台を書けなくなります。
- **警告はそれぞれのツールに任せる。** 仕様は短くなりますが、検査の結果がツールによって変わります。
- **どんなに小さな重なりも警告する。** 小数点以下 2 桁に丸めた座標では、回した部屋どうしの間に細い重なりができます。その警告が並ぶと、大事な警告が埋もれます。
- **面積の割合ではなく、決まった長さを境目にする。** ちょうどよい長さは `unit` によって変わりますが、`unit` は省けます。
- **階の輪郭からはみ出した部屋も警告する。** バルコニー、屋外の階段、入口は輪郭の外に置くことがよくあります。輪郭そのものも省けます。
- **離れた `add` は警告しない。** わざと離すこともあります。しかし、位置を階の原点から数えてしまった `add` もまったく同じ見た目になり、こちらのほうが起こりやすい原因です。
- **`add-apart` で正確な距離を測る。** 円弧がほかの形に接しているかどうかは、ごく小さな丸め誤差で変わります。長方形で調べれば、どのプログラムでも同じ答えになります。その代わり、斜めの辺からわずかに離れた `add` は見逃します。
- **ファイルの中で警告を止められるようにする。** 新しい文法が必要です。どのくらい使われるのかも、まだ分かりません。
- **適合の段階を分ける。** 一部だけに対応するプログラムを認めると、一部のプログラムでしか読めないファイルが生まれます。
:::

:::kiritan{locale=en}
## Prior art

- CommonMark publishes its examples as test cases that every implementation can run.
- SVG paths and CSS compare `nonzero` and `evenodd` filling. A polygon causes `sides-cross` when the two would fill it differently, or when a part of it runs in the other direction.
:::
:::kiritan{locale=ja}
## 前例

- CommonMark は、仕様の例を、どの実装でも実行できるテストとして公開しています。
- SVG と CSS には、`nonzero` と `evenodd` という 2 つの塗り方があります。この 2 つで結果が変わる多角形と、一部が逆向きに進む多角形が、`sides-cross` になります。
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

- A way to mark an overlap or a separate `add` as intended.
- Warnings for doors without a room and for rooms that cannot be reached, once the format has doors.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 重なりや離れた `add` が意図したものだと示す方法。
- 扉を書けるようになったら、部屋につながっていない扉や、行けない部屋への警告。
:::
