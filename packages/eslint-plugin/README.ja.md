<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/eslint-plugin

[English](README.md) | **日本語**

[![npm](https://img.shields.io/npm/v/@layia/eslint-plugin)](https://www.npmjs.com/package/@layia/eslint-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図の間違いを、[ESLint](https://eslint.org) と [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) で見つけます。

```sh
npm install --save-dev layia @layia/eslint-plugin
```

## ESLint

ESLint 9 以降で使えます。推奨の設定では、すべての `.layia` ファイルを調べます。

```js
// eslint.config.js
import layia from '@layia/eslint-plugin'

export default [layia.configs.recommended]
```

見つかる問題は `layia check` と同じです。地図を読み込めなくなるような間違いは、構文エラーになります。警告は、[警告のコード](https://github.com/funmary-app/layia/blob/main/docs/spec/ja/layia.md#警告)を名前にした `layia/rooms-overlap` のようなルールになるので、設定で無効にできます。1 つの部屋だけ警告を止めるときは、地図に `allow` を書きます。`eslint-disable` などの ESLint のコメントは、地図の中では使えません。

階のファイルも調べます。名前のない階に `name-ja` を書いたときのように、建物全体を読まないと分からない間違いは、建物のファイルにある、その階のファイルを指定した `floor` の行に表示します。

## JavaScript からの import

`layia/valid-import` は、JavaScript と TypeScript のファイルで使うルールです。[`@layia/vite-plugin`](https://github.com/funmary-app/layia/blob/main/packages/vite-plugin/README.ja.md) などで import した地図を調べて、問題を `import` の位置に表示します。調べるのは、`./map.layia` のような相対パスだけです。

```js
// eslint.config.js
import layia from '@layia/eslint-plugin'

export default [
  {
    files: ['**/*.js'],
    plugins: { layia },
    rules: { 'layia/valid-import': 'error' },
  },
]
```

## Oxlint

Oxlint のプラグインは、まだ[ほかの言語のファイルを調べられません](https://oxc.rs/docs/guide/usage/linter/js-plugins.html)。そのため、使えるのは `layia/valid-import` だけです。どのファイルからも import していない地図は調べないので、ESLint か `layia check` を使ってください。

```json
{
  "jsPlugins": [{ "name": "layia", "specifier": "@layia/eslint-plugin" }],
  "rules": { "layia/valid-import": "error" }
}
```

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
