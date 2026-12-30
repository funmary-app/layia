<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/language-server

::kiritan{switcher}

:::kiritan{locale=en}
[![npm](https://img.shields.io/npm/v/@layia/language-server)](https://www.npmjs.com/package/@layia/language-server)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![npm](https://img.shields.io/npm/v/@layia/language-server)](https://www.npmjs.com/package/@layia/language-server)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
A server for the [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) that helps to write maps of buildings in the [Layia](https://github.com/funmary-app/layia) format, in Neovim, Helix, and any other editor with a client for this protocol.

```sh
npm install --global @layia/language-server
```

The [extension for Visual Studio Code](https://github.com/funmary-app/layia/blob/main/packages/vscode/README.md) already contains everything here and needs no server.

## Features

- Errors and warnings, the same as those of `layia check`, while you type. They change with the files of floors and CSS files too.
- Formatting in the canonical style
- Completion of kinds, IDs, and the codes of warnings, and of the classes and variables of the map in its CSS
- An outline of the floors and rooms
- Links to other files, and from an ID in a route to its rooms

## Setup

Editors start the server with this command:
:::
:::kiritan{locale=ja}
建物の地図を [Layia](https://github.com/funmary-app/layia) の形式で書くのを助ける、[Language Server Protocol](https://microsoft.github.io/language-server-protocol/) のサーバーです。Neovim、Helix など、このプロトコルに対応したエディターで使えます。

```sh
npm install --global @layia/language-server
```

[Visual Studio Code の拡張機能](https://github.com/funmary-app/layia/blob/main/packages/vscode/README.ja.md)には同じ機能が入っているので、サーバーは要りません。

## 機能

- `layia check` と同じエラーと警告を、入力中に表示する。階のファイルや CSS ファイルを変えたときも調べ直す
- 標準の書き方に整形する
- 種類、ID、警告のコードを補完する。CSS の中では、地図のクラスと変数を補完する
- 階と部屋の一覧を表示する
- 別のファイル、または経路に書いた ID の部屋に移動する

## 設定

エディターは、次のコマンドでサーバーを起動します。
:::

```sh
layia-language-server --stdio
```

### Neovim

:::kiritan{locale=en}
With Neovim 0.11 or later. The [plugin for Vim and Neovim](https://github.com/funmary-app/layia/blob/main/README.md#editors) recognizes `.layia` files and highlights them.
:::
:::kiritan{locale=ja}
Neovim 0.11 以降で使えます。`.layia` ファイルの判別と色分けは、[Vim と Neovim のプラグイン](https://github.com/funmary-app/layia/blob/main/README.ja.md#エディターで使う)がします。
:::

```lua
vim.lsp.config('layia', {
  cmd = { 'layia-language-server', '--stdio' },
  filetypes = { 'layia' },
  root_markers = { '.git' },
})
vim.lsp.enable('layia')
```

### Helix

:::kiritan{locale=en}
In `languages.toml`:
:::
:::kiritan{locale=ja}
`languages.toml` に書きます。
:::

```toml
[language-server.layia]
command = "layia-language-server"
args = ["--stdio"]

[[language]]
name = "layia"
scope = "source.layia"
file-types = ["layia"]
comment-token = "//"
indent = { tab-width = 2, unit = "  " }
language-servers = ["layia"]
```


:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.

The package also contains compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](https://github.com/funmary-app/layia/blob/main/THIRD-PARTY-LICENSES.txt).
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。

このパッケージには、MoonBit の標準ライブラリをコンパイルしたコードも入っています。このライブラリのライセンスは Apache License, Version 2.0 です。ライセンス文と著作権の表示は、[THIRD-PARTY-LICENSES.txt](https://github.com/funmary-app/layia/blob/main/THIRD-PARTY-LICENSES.txt) にあります。
:::
