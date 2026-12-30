<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/prettier-plugin

[English](README.md) | **日本語**

[![npm](https://img.shields.io/npm/v/@layia/prettier-plugin)](https://www.npmjs.com/package/@layia/prettier-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を、[Prettier](https://prettier.io) で整形します。Markdown の `layia` のコードブロックも整形します。

```sh
npm install --save-dev prettier layia @layia/prettier-plugin
```

Prettier の設定に、プラグインの名前を書きます。

```json
{ "plugins": ["@layia/prettier-plugin"] }
```

結果は `layia format` と同じです。Layia には[標準の書き方](https://github.com/funmary-app/layia/blob/main/docs/spec/ja/layia.md#標準の書き方)が 1 つだけあるので、`tabWidth`、`useTabs`、`singleQuote` などのオプションを変えても結果は変わりません。使えるのは `endOfLine` だけです。`style { }` の中の CSS はそのまま残します。ファイルの一部だけを整形しないようにするコメントはありません。ファイルごと整形の対象から外すときは、`.prettierignore` を使ってください。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
