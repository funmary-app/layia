<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/vite-plugin

[English](README.md) | **日本語**

[![npm](https://img.shields.io/npm/v/@layia/vite-plugin)](https://www.npmjs.com/package/@layia/vite-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を import できるようにします。ファイルはビルドのときに読むので、サイトにはパーサーが入りません。Rollup と Rolldown でも使えます。

```sh
npm install --save-dev layia @layia/vite-plugin
```

```js
// vite.config.js
import layia from '@layia/vite-plugin'

export default { plugins: [layia()] }
```

## import できるもの

```ts
import building from './museum.layia'
import drawings from './museum.layia?svg'

building.floors[0].rooms[0].name // 'Lobby'
drawings[0].svg // '<svg ...'
```

1 つ目は `parse` の結果を返します。`?svg` を付けると `draw` の結果を返し、階ごとに 1 枚の SVG が入ります。地図が参照する階のファイルと CSS ファイルも読み込みます。開発中は、どのファイルを変えてもページが更新されます。

> [!WARNING]
> SVG には、地図の CSS がそのまま入ります。信頼できない人の地図は、`<img>` 要素で表示してください。

TypeScript では、`tsconfig.json` の `compilerOptions` に、これらの import の型を足します。

```json
{ "types": ["@layia/vite-plugin/client"] }
```

## エラーと警告

地図に間違いがあるとビルドが止まり、ファイルと行番号が表示されます。部屋の重なりなどの警告は、表示するだけです。`layia({ denyWarnings: true })` とすると、警告でも止まります。

## 別の値を返す

`transform` に渡した関数で、import が返す値を変えられます。ブラウザーに送るデータを減らすときに使います。

```js
layia({
  transform: (building, { path }) =>
    building.floors.map(({ label, rooms }) => ({ label, names: rooms.map(({ name }) => name) })),
})
```

返せるのは、普通のオブジェクト、配列、`Map`、文字列、数値、真偽値、`null`、`undefined` です。変わるのは 1 つ目の import だけで、`?svg` は図を返します。型は `@layia/vite-plugin/client` を使わず、`*.layia` の型を自分で宣言してください。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
