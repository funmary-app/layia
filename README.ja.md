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

ファイルに書けるものは、すべて[仕様](./spec/ja/layia.md)にあります。

> [!WARNING]
> 形式はまだ完成していません。`format: 0` のファイルは、あとのリリースでは直さないと読めなくなる場合があります。

## 動作環境

- Node.js 22 以上

## 特徴

<!-- Some description ... -->

## 開発に参加する

貢献を歓迎します。手順と決まりは [CONTRIBUTING.ja.md](./CONTRIBUTING.ja.md) にあります。

<a id="license"></a>

## ライセンス

次の 2 つのライセンスのうち、どちらかを選んで使えます。

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)
