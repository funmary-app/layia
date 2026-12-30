<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# Tree-sitter grammar for Layia

**English** | [日本語](README.ja.md)

[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

The grammar of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, for [Tree-sitter](https://tree-sitter.github.io/tree-sitter/). It gives an editor the structure of a map for colors, folding, and selections, and colors the CSS in a `style` as CSS. The generated parser is in this folder, so an editor only needs a C compiler to build it.

## Neovim

With the `main` branch of [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter), add this to your configuration, and run `:TSInstall layia`:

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

The [plugin for Neovim](https://github.com/funmary-app/layia#editors) recognizes `.layia` files and shows errors and a preview. It also has colors of its own, so it works without this grammar.

## Helix

Add this to `languages.toml`, with the commit or the tag that you want to use:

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

Run `hx --grammar fetch` and `hx --grammar build`, and copy `highlights.scm` and `injections.scm` from [`queries/`](./queries) to `~/.config/helix/runtime/queries/layia/`. Helix writes the queries for folding and indentation in another way, so do not copy those. The [language server](https://github.com/funmary-app/layia/tree/main/packages/language-server#readme) adds errors, formatting, and completion.

## Development

`grammar.js` describes the syntax, and `src/scanner.c` finds the end of the CSS in a `style`. The Tree-sitter CLI generates everything else in `src/`. After a change to `grammar.js`, run this in the root of the repository, and commit the generated files as well:

```sh
pnpm run test:tree-sitter
```

The command also reads all conformance tests, and fails if the grammar finds an error in a file that is valid. It needs a C compiler. A file that this grammar reads can still contain mistakes, because it only knows the syntax.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
