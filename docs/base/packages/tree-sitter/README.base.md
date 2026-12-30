<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

:::kiritan{locale=en}
# Tree-sitter grammar for Layia
:::
:::kiritan{locale=ja}
# Layia の Tree-sitter の文法
:::

::kiritan{switcher}

:::kiritan{locale=en}
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
The grammar of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, for [Tree-sitter](https://tree-sitter.github.io/tree-sitter/). It gives an editor the structure of a map for colors, folding, and selections, and colors the CSS in a `style` as CSS. The generated parser is in this folder, so an editor only needs a C compiler to build it.
:::
:::kiritan{locale=ja}
建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) を、[Tree-sitter](https://tree-sitter.github.io/tree-sitter/) で読むための文法です。この文法を入れたエディターは、地図の構造に合わせて色分け、折りたたみ、選択ができます。`style` の中の CSS も、CSS として色分けします。生成済みのパーサーもこのフォルダーにあるので、エディターに組み込むときに要るのは C のコンパイラーだけです。
:::

:::kiritan{locale=en}
## Neovim
:::
:::kiritan{locale=ja}
## Neovim
:::

:::kiritan{locale=en}
With the `main` branch of [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter), add this to your configuration, and run `:TSInstall layia`:
:::
:::kiritan{locale=ja}
[nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) の `main` ブランチを使っているときは、設定に次の内容を足して `:TSInstall layia` を実行します。
:::

```lua
vim.api.nvim_create_autocmd('User', {
  pattern = 'TSUpdate',
  callback = function()
    require('nvim-treesitter.parsers').layia = {
      install_info = {
        url = 'https://github.com/funmary-app/layia',
        location = 'packages/tree-sitter',
        queries = 'packages/tree-sitter/queries',
      },
    }
  end,
})
vim.api.nvim_create_autocmd('FileType', {
  pattern = 'layia',
  callback = function()
    vim.treesitter.start()
  end,
})
```

:::kiritan{locale=en}
The [plugin for Neovim](https://github.com/funmary-app/layia#editors) recognizes `.layia` files and shows errors and a preview. It also has colors of its own, so it works without this grammar.

## Helix

Add this to `languages.toml`, with the commit or the tag that you want to use:
:::
:::kiritan{locale=ja}
`.layia` ファイルの判別、エラーの表示、プレビューは、[Neovim のプラグイン](https://github.com/funmary-app/layia/blob/main/README.ja.md#エディターで使う)の機能です。プラグインだけでも色は付くので、この文法はなくてもかまいません。

## Helix

`languages.toml` に次の内容を足します。`rev` には、使いたいコミットかタグを書きます。
:::

```toml
[[language]]
name = "layia"
scope = "source.layia"
file-types = ["layia"]
comment-token = "//"
indent = { tab-width = 2, unit = "  " }

[[grammar]]
name = "layia"
source = { git = "https://github.com/funmary-app/layia", rev = "COMMIT", subpath = "packages/tree-sitter" }
```

:::kiritan{locale=en}
Run `hx --grammar fetch` and `hx --grammar build`, and copy `highlights.scm` and `injections.scm` from [`queries/`](./queries) to `~/.config/helix/runtime/queries/layia/`. Helix writes the queries for folding and indentation in another way, so do not copy those. The [language server](https://github.com/funmary-app/layia/tree/main/packages/language-server#readme) adds errors, formatting, and completion.

## Development

`grammar.js` describes the syntax, and `src/scanner.c` finds the end of the CSS in a `style`. The Tree-sitter CLI generates everything else in `src/`. After a change to `grammar.js`, run this in the root of the repository, and commit the generated files as well:
:::
:::kiritan{locale=ja}
`hx --grammar fetch` と `hx --grammar build` を実行し、[`queries/`](./queries) の `highlights.scm` と `injections.scm` を `~/.config/helix/runtime/queries/layia/` にコピーします。折りたたみと字下げのクエリは、Helix では書き方が違うのでコピーしないでください。エラーの表示、整形、補完は、[言語サーバー](https://github.com/funmary-app/layia/blob/main/packages/language-server/README.ja.md)を入れると使えます。

## 開発

`grammar.js` が文法で、`src/scanner.c` は `style` の CSS の終わりを見つける処理です。`src/` のほかのファイルは、Tree-sitter の CLI が生成します。`grammar.js` を変えたら、リポジトリの直下で次のコマンドを実行し、生成されたファイルも一緒にコミットします。
:::

```sh
pnpm run test:tree-sitter
```

:::kiritan{locale=en}
The command also reads all conformance tests, and fails if the grammar finds an error in a file that is valid. It needs a C compiler. A file that this grammar reads can still contain mistakes, because it only knows the syntax.
:::
:::kiritan{locale=ja}
このコマンドは適合テストの地図もすべて読み込み、正しい地図でエラーが出ると失敗します。実行には C のコンパイラーが要ります。この文法で分かるのは構文だけなので、エラーなく読めたファイルにも、ほかの間違いが残っていることがあります。
:::


:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
