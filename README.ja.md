# layia

[English](README.md) | **日本語**

> Layout Annotation for Yards, Interiors and Areas: 建物の案内図を書くためのテキスト形式

LAYIA は /ˈleɪ.i.ə/ と読みます。

[![npm](https://img.shields.io/npm/v/layia)](https://www.npmjs.com/package/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
[![Node](https://img.shields.io/node/v/layia)](https://www.npmjs.com/package/layia)

## インストール

```sh
npm install layia
```

## 使い方

地図をテキストで書きます。

```text
format: 0
building: "Example Library"

floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { alias: "Study room" }
  [Main entrance] at 6,8 .entrance
}
```

書いたテキストを `parse` に渡すと、建物の情報が返ります。間違いがあれば、行番号の付いた `LayiaError` を投げます。

```ts
import { readFileSync } from 'node:fs'
import { parse } from 'layia'

const building = parse(readFileSync('library.layia', 'utf8'))

building.floors[0].rooms[0].name // 'Reading room'
```

2 つの部屋が重なっているような書き間違いは、エラーにはなりません。同じテキストを `check` に渡すと、警告の一覧が返ります。それぞれに `line`、`code`、`message` があります。

```ts
import { check } from 'layia'

for (const { line, message } of check(readFileSync('library.layia', 'utf8'))) {
  console.warn(`line ${line}: ${message}`)
}
```

わざと重ねた部屋では、ブロックに `allow: "rooms-overlap"` と書くと警告が止まります。詳しくは、仕様の「[警告を止める](./spec/ja/layia.md#警告を止める)」にあります。

大きい建物では、`floor 1 from "1.layia"` のように、階ごとのファイルに分けられます。`listFiles` がそのパスを返すので、読み込んだテキストを `parse` や `check` に渡します。

```ts
import { listFiles } from 'layia'

const folder = new URL('./maps/', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, folder), 'utf8')

const source = read('museum.layia')
const files = new Map(listFiles(source).map((path) => [path, read(path)]))

parse(source, files)
```

わざと時間がかかるように作られたファイルでは、エラーになるまでに数秒かかることがあります。知らない人から受け取ったファイルをブラウザーで読むときは、ページが固まらないように [Web Worker](https://developer.mozilla.org/ja/docs/Web/API/Web_Workers_API) の中で読んでください。

ファイルに書けるものは、すべて[仕様](./spec/ja/layia.md)にあります。

> [!WARNING]
> 形式はまだ完成していません。`format: 0` のファイルは、あとのリリースでは直さないと読めなくなる場合があります。

### ほかの言語から使う

パッケージには、同じパーサーの WebAssembly 版も入っています。ファイルは `dist/layia.wasm` で、import では `layia/layia.wasm` と書きます。外から渡す関数は要らないので、WebAssembly を実行できる言語ならどれでも使えます。次は、Python で [wasmtime](https://pypi.org/project/wasmtime/) を使う例です。

```python
import json
from wasmtime import Instance, Module, Store

store = Store()
layia = Instance(store, Module.from_file(store.engine, "layia.wasm"), []).exports(store)


def parse(text):
    source = text.encode()
    layia["memory"].write(store, source, layia["source"](store, len(source)))
    length = layia["parse"](store)
    start = layia["outcome"](store)
    return json.loads(layia["memory"].read(store, start, start + length))
```

| エクスポート | 内容 |
| --- | --- |
| `source(length)` | ファイルのテキスト (UTF-8) を置く場所を用意し、書き込むアドレスを返す |
| `list_files()` | テキストが指す階のファイルを一覧にし、結果の長さをバイト数で返す |
| `add_file(path_length, length)` | 階のファイルを 1 つ置く場所を用意し、アドレスを返す。そこにパスを書き、すぐ後ろにテキストを書く。次の `source` で、すべて取り除かれる |
| `parse()` | テキストを読み、結果の長さをバイト数で返す |
| `check()` | テキストを検査し、結果の長さをバイト数で返す |
| `outcome()` | 結果のアドレスを返す |
| `memory` | 2 つのアドレスが指すメモリ |

結果は UTF-8 の JSON です。`parse()` では JavaScript と同じ内容の `{ "building": ... }`、`check()` では `{ "warnings": [...] }`、`list_files()` では `{ "files": ["1.layia"] }` になります。間違いがあれば、どれも `{ "error": { "line": 4, "message": "..." } }` になります。階のファイルの間違いなら、`file` も付きます。

## 動作環境

- Node.js 22 以上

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
- **JavaScript と WebAssembly:** どちらも同じパーサーで、同じ結果になります。

## 開発に参加する

貢献を歓迎します。手順と決まりは [CONTRIBUTING.ja.md](./CONTRIBUTING.ja.md) にあります。

<a id="license"></a>

## ライセンス

次の 2 つのライセンスのうち、どちらかを選んで使えます。

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

npm パッケージには、MoonBit の標準ライブラリをコンパイルしたコードも入っています。このライブラリのライセンスは Apache License, Version 2.0 です。ライセンス文と著作権の表示は、パッケージの `dist/THIRD-PARTY-LICENSES.txt` にあります。
