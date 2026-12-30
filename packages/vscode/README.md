<div align="center">
  <img src="https://raw.githubusercontent.com/funmary-app/layia/main/docs/assets/logo/png/logo-transparent.png" alt="Layia" width="280" />
</div>

# Layia

**English** | [日本語](README.ja.md)

[![Visual Studio Marketplace](https://img.shields.io/badge/Visual%20Studio%20Marketplace-layia.layia-blue)](https://marketplace.visualstudio.com/items?itemName=layia.layia)
[![Open VSX](https://img.shields.io/open-vsx/v/layia/layia)](https://open-vsx.org/extension/layia/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Write guide maps of buildings as text, and see the map next to it. This extension adds support for [Layia](https://github.com/funmary-app/layia), a plain-text format for such maps, to Visual Studio Code and to editors that are based on it.

![A map as text on the left, and its preview on the right](https://raw.githubusercontent.com/funmary-app/layia/main/packages/vscode/images/preview.png)

## Features

- **Preview.** Click the icon at the top right of the editor, or press `Ctrl+K V` (`Cmd+K V` on macOS). The preview changes while you type. A click on a room goes to its line, and the room at the cursor is highlighted. Zoom with the wheel, and drag to move the map.
- **Errors and warnings.** Mistakes are underlined while you type, for example a room that overlaps another, or a door that is not on a wall.
- **Formatting.** `Format Document` writes the file in the canonical style. To do this on every save, turn on `editor.formatOnSave`.
- **CSS.** The CSS in a `style { }` block has colors, completion, and hovers. The completion also knows the kinds, the IDs, and the variables of the map, even in a CSS file that a map uses.
- **Everything else that helps with writing.** This includes syntax highlighting, also in the code blocks of Markdown files, completion, snippets, the outline of the floors and rooms, links to other files, and an icon for `.layia` files.

The extension contains the parser, so nothing else has to be installed. It also works on [vscode.dev](https://vscode.dev).

A building whose floors are in files of their own works too. The preview of such a file shows it with the style of its building.

## A first map

Save this as `library.layia`, and open the preview:

```text
floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { door at 6,8 }
  [Main entrance] at 6,8 .entrance
}

style {
  .hall { fill: #dcebf5 }
}
```

The [specification](https://github.com/funmary-app/layia/blob/main/docs/spec/en/layia.md) describes everything that a file can contain. For Vim, Neovim, and the command line, see the [README of Layia](https://github.com/funmary-app/layia#readme).

## Questions and problems

Open an [issue on GitHub](https://github.com/funmary-app/layia/issues).

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option. The icons are under the terms of [LICENSE-ASSETS](https://github.com/funmary-app/layia/blob/main/LICENSE-ASSETS).
