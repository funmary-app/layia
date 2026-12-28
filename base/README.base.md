<div align="center">
  <img src="./assets/logo/svg/logo-transparent.svg" alt="LAYIA" width="360" />
</div>

# LAYIA

::kiritan{switcher}

:::kiritan{locale=en}
> Layout Annotation for Yards, Interiors and Areas: a plain-text format for building guide maps

LAYIA is pronounced /ˈleɪ.i.ə/.
:::
:::kiritan{locale=ja}
> Layout Annotation for Yards, Interiors and Areas: 建物の案内図を書くためのテキスト形式

LAYIA は /ˈleɪ.i.ə/ と読みます。
:::

[![npm](https://img.shields.io/npm/v/layia)](https://www.npmjs.com/package/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
[![Node](https://img.shields.io/node/v/layia)](https://www.npmjs.com/package/layia)

:::kiritan{locale=en}
## Install
:::
:::kiritan{locale=ja}
## インストール
:::

```sh
npm install layia
```

:::kiritan{locale=en}
## Usage
:::
:::kiritan{locale=ja}
## 使い方
:::

:::kiritan{locale=en}
Write the map as text:
:::
:::kiritan{locale=ja}
地図をテキストで書きます。
:::

```text
format: 0
building: "Example Library"

floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { alias: "Study room" }
  [Main entrance] at 6,8 .entrance
}
```

:::kiritan{locale=en}
Then read it. `parse` takes the text of the file and returns the building. It throws a `LayiaError` with a line number if there is a mistake.
:::
:::kiritan{locale=ja}
書いたテキストを `parse` に渡すと、建物の情報が返ります。間違いがあれば、行番号の付いた `LayiaError` を投げます。
:::

```ts
import { readFileSync } from 'node:fs'
import { parse } from 'layia'

const building = parse(readFileSync('library.layia', 'utf8'))

building.floors[0].rooms[0].name // 'Reading room'
```

:::kiritan{locale=en}
A file can be valid and still contain a slip, such as two rooms that overlap. `check` takes the same text and returns a list of warnings, each with a `line`, a `code`, and a `message`:
:::
:::kiritan{locale=ja}
2 つの部屋が重なっているような書き間違いは、エラーにはなりません。同じテキストを `check` に渡すと、警告の一覧が返ります。それぞれに `line`、`code`、`message` があります。
:::

```ts
import { check } from 'layia'

for (const { line, message } of check(readFileSync('library.layia', 'utf8'))) {
  console.warn(`line ${line}: ${message}`)
}
```

:::kiritan{locale=en}
If a room overlaps another on purpose, `allow: "rooms-overlap"` in its block stops the warning. See [Intended warnings](./spec/en/layia.md#intended-warnings) in the specification.
:::
:::kiritan{locale=ja}
わざと重ねた部屋では、ブロックに `allow: "rooms-overlap"` と書くと警告が止まります。詳しくは、仕様の「[警告を止める](./spec/ja/layia.md#警告を止める)」にあります。
:::

:::kiritan{locale=en}
`format` writes a file again in the [canonical style](./spec/en/layia.md#canonical-style), with two spaces for each block and `"` around strings. The contents and the comments stay the same:
:::
:::kiritan{locale=ja}
`format` は、ファイルを[標準の書き方](./spec/ja/layia.md#標準の書き方)に整えます。ブロックごとに 2 つの空白で字下げし、文字列を `"` で囲む書き方です。内容とコメントは変わりません。
:::

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { format } from 'layia'

writeFileSync('library.layia', format(readFileSync('library.layia', 'utf8')))
```

:::kiritan{locale=en}
The floors of a large building can have files of their own, as in `floor 1 from "1.layia"`. `listFiles` returns their paths, and `parse` and `check` take their texts:
:::
:::kiritan{locale=ja}
大きい建物では、`floor 1 from "1.layia"` のように、階ごとのファイルに分けられます。`listFiles` がそのパスを返すので、読み込んだテキストを `parse` や `check` に渡します。
:::

```ts
import { listFiles } from 'layia'

const folder = new URL('./maps/', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, folder), 'utf8')

const source = read('museum.layia')
const files = new Map(listFiles(source).map((path) => [path, read(path)]))

parse(source, files)
```

:::kiritan{locale=en}
A file can be made to take a few seconds before it gives an error. If you read files from people you do not know in a browser, do it in a [Web Worker](https://developer.mozilla.org/docs/Web/API/Web_Workers_API), so that the page keeps responding.

The [specification](./spec/en/layia.md) describes everything that a file can contain.

> [!WARNING]
> The format is not finished. Files use `format: 0`, and a later release may not be able to read them without changes.
:::
:::kiritan{locale=ja}
わざと時間がかかるように作られたファイルでは、エラーになるまでに数秒かかることがあります。知らない人から受け取ったファイルをブラウザーで読むときは、ページが固まらないように [Web Worker](https://developer.mozilla.org/ja/docs/Web/API/Web_Workers_API) の中で読んでください。

ファイルに書けるものは、すべて[仕様](./spec/ja/layia.md)にあります。

> [!WARNING]
> 形式はまだ完成していません。`format: 0` のファイルは、あとのリリースでは直さないと読めなくなる場合があります。
:::

:::kiritan{locale=en}
### Command line

`check` prints the errors and warnings of a building, and `format` writes files in the canonical style:
:::
:::kiritan{locale=ja}
### コマンドラインで使う

`check` は建物のエラーと警告を表示し、`format` はファイルを標準の書き方に整えて上書きします。
:::

```sh
npx layia check museum.layia
npx layia format museum.layia 1.layia
```

:::kiritan{locale=en}
`check` reads the files of the floors by itself. `format` only changes the files that you name.

In CI, `layia check --deny-warnings` also fails if there is a warning, and `layia format --check` fails if a file is not formatted, without changing it. `layia --help` shows everything else.
:::
:::kiritan{locale=ja}
`check` は階のファイルも自動で読みます。`format` が書き換えるのは、名前を指定したファイルだけです。

CI では、`layia check --deny-warnings` を使うと警告があるときにも失敗します。`layia format --check` は、整っていないファイルがあると、書き換えずに失敗します。ほかの使い方は `layia --help` で表示できます。
:::

:::kiritan{locale=en}
### Other languages

[`@layia/wasm`](./wasm/README.md) contains the same parser as a WebAssembly module, for use from Python and other languages.
:::
:::kiritan{locale=ja}
### ほかの言語から使う

[`@layia/wasm`](./wasm/README.ja.md) に、同じパーサーの WebAssembly 版が入っています。Python などの言語から使えます。
:::

:::kiritan{locale=en}
## Requirements

- Node.js >= 22
:::
:::kiritan{locale=ja}
## 動作環境

- Node.js 22 以上
:::

:::kiritan{locale=en}
## Features

- **Rooms of any shape.** Rectangles, circles, arcs, smooth curves, and polygons can be turned, added together, and cut out.
- **Doors that know their rooms.** `door at 4,2` is enough, because the parser finds out which rooms it connects.
- **Routes.** Doors, and `pass: "up", "down"` on stairs, say where people can go. A `route` names the rooms to visit in order, and `check` reports if there is no way from one to the next.
- **Links between buildings.** `link: "main.layia" 3#bridge` says that a bridge continues in the file of another building.
- **Names in several languages.** `name-en: "Library"` gives a room an English name in addition to its own.
- **Runs of rooms.** A `row`, a `column`, or a `ring` places its rooms one after another, and `[101..112]` stands for twelve of them.
- **Floors that share a plan.** `floor 3..10` describes eight floors at once.
- **One file or many.** A building can be in one file, or each floor can have its own.
- **Mistakes with a line number.** This applies to errors and to warnings, such as the one about rooms that overlap.
- **A command line.** `npx layia` finds mistakes and formats files.
- **JavaScript and WebAssembly.** Both run the same parser and give the same results.
:::
:::kiritan{locale=ja}
## 特徴

- **部屋の形が自由:** 長方形、円、円弧、なめらかな曲線、多角形を書けます。回すことも、足し合わせることも、切り取ることもできます。
- **部屋が分かる扉:** `door at 4,2` と書けば足ります。どの部屋をつなぐかは、パーサーが調べます。
- **経路:** どこを通れるかは、扉と、階段に書く `pass: "up", "down"` で決まります。`route` には、立ち寄る部屋を順に書きます。次の部屋へ行けないところがあれば、`check` が知らせます。
- **別の建物とのつながり:** `link: "main.layia" 3#bridge` と書くと、渡り廊下の続きが別の建物のファイルにあることを表せます。
- **複数の言語での名前:** `name-en: "Library"` と書くと、部屋に英語名を付けられます。
- **部屋の並び:** `row`、`column`、`ring` を使うと、部屋が順に並びます。`[101..112]` と書けば 12 部屋になります。
- **同じ間取りの階:** `floor 3..10` と書くと、8 つの階をまとめて表せます。
- **1 つのファイルでも、階ごとでも:** 建物を 1 つのファイルに書くことも、階ごとのファイルに分けることもできます。
- **行番号の付いた知らせ:** エラーにも、部屋の重なりなどの警告にも行番号が付きます。
- **コマンドライン:** `npx layia` で、間違いを探し、書き方を整えられます。
- **JavaScript と WebAssembly:** どちらも同じパーサーで、同じ結果になります。
:::

:::kiritan{locale=en}
## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.
:::
:::kiritan{locale=ja}
## 開発に参加する

貢献を歓迎します。手順と決まりは [CONTRIBUTING.ja.md](./CONTRIBUTING.ja.md) にあります。
:::

:::kiritan{locale=en}
## License

Licensed under either of the following, at your option:
:::
:::kiritan{locale=ja}
<a id="license"></a>

## ライセンス

次の 2 つのライセンスのうち、どちらかを選んで使えます。
:::

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

:::kiritan{locale=en}
The npm packages also contain compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](./THIRD-PARTY-LICENSES.txt).

The logo and the icons in [`assets/`](./assets) are not under these two licenses. You can use them unmodified to introduce LAYIA or to show that your software supports it, for example as the icon of `.layia` files. Other uses need permission. See [LICENSE-ASSETS](./LICENSE-ASSETS).
:::
:::kiritan{locale=ja}
npm パッケージには、MoonBit の標準ライブラリをコンパイルしたコードも入っています。このライブラリのライセンスは Apache License, Version 2.0 です。ライセンス文と著作権の表示は、[THIRD-PARTY-LICENSES.txt](./THIRD-PARTY-LICENSES.txt) にあります。

[`assets/`](./assets) のロゴとアイコンは、この 2 つのライセンスの対象外です。LAYIA を紹介するときや、`.layia` ファイルのアイコンのように LAYIA への対応を示すときは、改変せずに使えます。それ以外の使い方には許可が要ります。詳しくは [LICENSE-ASSETS](./LICENSE-ASSETS) を見てください。
:::
