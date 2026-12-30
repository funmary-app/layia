<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/eslint-plugin

::kiritan{switcher}

:::kiritan{locale=en}
[![npm](https://img.shields.io/npm/v/@layia/eslint-plugin)](https://www.npmjs.com/package/@layia/eslint-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![npm](https://img.shields.io/npm/v/@layia/eslint-plugin)](https://www.npmjs.com/package/@layia/eslint-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
Find mistakes in maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [ESLint](https://eslint.org) and [Oxlint](https://oxc.rs/docs/guide/usage/linter.html).

```sh
npm install --save-dev layia @layia/eslint-plugin
```

## ESLint

It needs ESLint 9 or later. The recommended configuration checks every `.layia` file:
:::
:::kiritan{locale=ja}
[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図の間違いを、[ESLint](https://eslint.org) と [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) で見つけます。

```sh
npm install --save-dev layia @layia/eslint-plugin
```

## ESLint

ESLint 9 以降で使えます。推奨の設定では、すべての `.layia` ファイルを調べます。
:::

```js
// eslint.config.js
import layia from '@layia/eslint-plugin'

export default [layia.configs.recommended]
```

:::kiritan{locale=en}
It finds the same problems as `layia check`. A mistake that keeps the map from being read is a parsing error. Each warning is a rule with the [code of the warning](https://github.com/funmary-app/layia/blob/main/docs/spec/en/layia.md#warnings) as its name, such as `layia/rooms-overlap`, so the configuration can turn it off. To allow it for a single room, write `allow` in the map. ESLint comments such as `eslint-disable` have no effect in a map.

The file of a floor is checked as well. A mistake in it that only the whole building shows, such as `name-ja` for a floor without a name, appears in the file of the building, at the `floor` that names the file.
:::
:::kiritan{locale=ja}
見つかる問題は `layia check` と同じです。地図を読み込めなくなるような間違いは、構文エラーになります。警告は、[警告のコード](https://github.com/funmary-app/layia/blob/main/docs/spec/ja/layia.md#警告)を名前にした `layia/rooms-overlap` のようなルールになるので、設定で無効にできます。1 つの部屋だけ警告を止めるときは、地図に `allow` を書きます。`eslint-disable` などの ESLint のコメントは、地図の中では使えません。

階のファイルも調べます。名前のない階に `name-ja` を書いたときのように、建物全体を読まないと分からない間違いは、建物のファイルにある、その階のファイルを指定した `floor` の行に表示します。
:::

:::kiritan{locale=en}
## Imports from JavaScript

`layia/valid-import` runs on JavaScript and TypeScript. It checks the maps that a file imports, for example with [`@layia/vite-plugin`](https://github.com/funmary-app/layia/tree/main/packages/vite-plugin#readme), and reports their problems at the `import`. Only relative paths such as `./map.layia` are checked.
:::
:::kiritan{locale=ja}
## JavaScript からの import

`layia/valid-import` は、JavaScript と TypeScript のファイルで使うルールです。[`@layia/vite-plugin`](https://github.com/funmary-app/layia/blob/main/packages/vite-plugin/README.ja.md) などで import した地図を調べて、問題を `import` の位置に表示します。調べるのは、`./map.layia` のような相対パスだけです。
:::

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

:::kiritan{locale=en}
## Oxlint

Oxlint [cannot lint files of other languages](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) with a plugin yet, so only `layia/valid-import` works there. A map that no file imports is not checked. Use ESLint or `layia check` for those.
:::
:::kiritan{locale=ja}
## Oxlint

Oxlint のプラグインは、まだ[ほかの言語のファイルを調べられません](https://oxc.rs/docs/guide/usage/linter/js-plugins.html)。そのため、使えるのは `layia/valid-import` だけです。どのファイルからも import していない地図は調べないので、ESLint か `layia check` を使ってください。
:::

```json
{
  "jsPlugins": [{ "name": "layia", "specifier": "@layia/eslint-plugin" }],
  "rules": { "layia/valid-import": "error" }
}
```


:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
