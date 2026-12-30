<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# Layia の Tree-sitter の文法

[English](README.md) | **日本語**

[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) を、[Tree-sitter](https://tree-sitter.github.io/tree-sitter/) で読むための文法です。この文法を入れたエディターは、地図の構造に合わせて色分け、折りたたみ、選択ができます。`style` の中の CSS も、CSS として色分けします。生成済みのパーサーもこのフォルダーにあるので、エディターに組み込むときに要るのは C のコンパイラーだけです。

## Neovim

[nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) の `main` ブランチを使っているときは、設定に次の内容を足して `:TSInstall layia` を実行します。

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

`.layia` ファイルの判別、エラーの表示、プレビューは、[Neovim のプラグイン](https://github.com/funmary-app/layia/blob/main/README.ja.md#エディターで使う)の機能です。プラグインだけでも色は付くので、この文法はなくてもかまいません。

## Helix

`languages.toml` に次の内容を足します。`rev` には、使いたいコミットかタグを書きます。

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

`hx --grammar fetch` と `hx --grammar build` を実行し、[`queries/`](./queries) の `highlights.scm` と `injections.scm` を `~/.config/helix/runtime/queries/layia/` にコピーします。折りたたみと字下げのクエリは、Helix では書き方が違うのでコピーしないでください。エラーの表示、整形、補完は、[言語サーバー](https://github.com/funmary-app/layia/blob/main/packages/language-server/README.ja.md)を入れると使えます。

## 開発

`grammar.js` が文法で、`src/scanner.c` は `style` の CSS の終わりを見つける処理です。`src/` のほかのファイルは、Tree-sitter の CLI が生成します。`grammar.js` を変えたら、リポジトリの直下で次のコマンドを実行し、生成されたファイルも一緒にコミットします。

```sh
pnpm run test:tree-sitter
```

このコマンドは適合テストの地図もすべて読み込み、正しい地図でエラーが出ると失敗します。実行には C のコンパイラーが要ります。この文法で分かるのは構文だけなので、エラーなく読めたファイルにも、ほかの間違いが残っていることがあります。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
