<div align="center">
  <img src="./assets/logo/svg/logo-transparent.svg" alt="Layia" width="360" />
</div>

# Layia

**English** | [日本語](README.ja.md)

> Layout Annotation for Yards, Interiors and Areas: a plain-text format for building guide maps

Layia is pronounced /ˈleɪ.i.ə/.

[![npm](https://img.shields.io/npm/v/layia)](https://www.npmjs.com/package/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
[![Node](https://img.shields.io/node/v/layia)](https://www.npmjs.com/package/layia)

## Install

```sh
npm install layia
```

## Usage

Write the map as text:

```text
format: 0
building: "Example Library"

floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { alias: "Study room" }
  [Main entrance] at 6,8 .entrance
}
```

<img src="./examples/library-1.svg" alt="" width="480" />

Then read it. `parse` takes the text of the file and returns the building. It throws a `LayiaError` with a line number if there is a mistake.

```ts
import { readFileSync } from 'node:fs'
import { parse } from 'layia'

const building = parse(readFileSync('library.layia', 'utf8'))

building.floors[0].rooms[0].name // 'Reading room'
```

A file can be valid and still contain a slip, such as two rooms that overlap. `check` takes the same text and returns a list of warnings, each with a `line`, a `code`, and a `message`:

```ts
import { check } from 'layia'

for (const { line, message } of check(readFileSync('library.layia', 'utf8'))) {
  console.warn(`line ${line}: ${message}`)
}
```

If a room overlaps another on purpose, `allow: "rooms-overlap"` in its block stops the warning. See [Intended warnings](./spec/en/layia.md#intended-warnings) in the specification.

`format` writes a file again in the [canonical style](./spec/en/layia.md#canonical-style), with two spaces for each block and `"` around strings. The contents and the comments stay the same:

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { format } from 'layia'

writeFileSync('library.layia', format(readFileSync('library.layia', 'utf8')))
```

`draw` turns the map into SVG, with one drawing for each floor:

```ts
import { draw } from 'layia'

for (const { label, svg } of draw(readFileSync('library.layia', 'utf8'))) {
  writeFileSync(`library-${label}.svg`, svg)
}
```

A `style` in the file contains CSS for the drawing. Kinds such as `.hall` are its classes, and IDs such as `#lobby` are its IDs. The specification lists [the other classes and the variables](./spec/en/layia.md#what-the-css-applies-to):

```text
style {
  .layia { --layia-floor: white }
  .hall { fill: #dcebf5 }
}
```

If the CSS is in a file of its own, name it in the map with `style from "map.css"`.

> [!WARNING]
> The SVG contains this CSS as it is, and CSS can load files from the network and change the page around the map. Show maps from people you do not trust in an `<img>` element, where a browser prevents both.

The floors of a large building can have files of their own too, as in `floor 1 from "1.layia"`. `listFiles` returns the paths of all these files, and `parse`, `check`, and `draw` take their texts:

```ts
import { listFiles } from 'layia'

const folder = new URL('./maps/', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, folder), 'utf8')

const source = read('museum.layia')
const files = new Map(listFiles(source).map((path) => [path, read(path)]))

parse(source, files)
```

A file can be made to take a few seconds before it gives an error. If you read files from people you do not know in a browser, do it in a [Web Worker](https://developer.mozilla.org/docs/Web/API/Web_Workers_API), so that the page keeps responding.

The [specification](./spec/en/layia.md) describes everything that a file can contain.

> [!WARNING]
> The format is not finished. Files use `format: 0`, and a later release may not be able to read them without changes.

### Command line

`check` prints the errors and warnings of a building, `format` writes files in the canonical style, and `draw` writes an SVG file for each floor:

```sh
npx layia check museum.layia
npx layia format museum.layia 1.layia
npx layia draw --output drawings museum.layia
```

`check` and `draw` read the files of the floors and the CSS files by themselves. `format` only changes the files that you name.

In CI, `layia check --deny-warnings` also fails if there is a warning, and `layia format --check` fails if a file is not formatted, without changing it. `layia --help` shows everything else.

### Editors

All of these show errors and warnings, format files, highlight the syntax, and show a preview of the map.

| Editor | Install |
| --- | --- |
| Visual Studio Code | [`layia.layia`](https://marketplace.visualstudio.com/items?itemName=layia.layia) from the Marketplace |
| VSCodium and other editors based on it | [`layia.layia`](https://open-vsx.org/extension/layia/layia) from Open VSX |
| Vim 9.1, Neovim 0.10, or newer | `funmary-app/layia` with a plugin manager |

The plugin for Vim and Neovim is at the root of this repository, so no plugin manager needs more than its name:

| Plugin manager | Editor | Install |
| --- | --- | --- |
| [lazy.nvim](https://github.com/folke/lazy.nvim) | Neovim | `{ "funmary-app/layia" }` |
| `vim.pack` | Neovim 0.12 or newer | `vim.pack.add({ "https://github.com/funmary-app/layia" })` |
| [mini.deps](https://github.com/echasnovski/mini.deps) | Neovim | `MiniDeps.add("funmary-app/layia")` |
| [packer.nvim](https://github.com/wbthomason/packer.nvim) | Neovim | `use("funmary-app/layia")` |
| [paq-nvim](https://github.com/savq/paq-nvim) | Neovim | `"funmary-app/layia",` |
| [vim-plug](https://github.com/junegunn/vim-plug) | Vim, Neovim | `Plug 'funmary-app/layia'` |
| [dein.vim](https://github.com/Shougo/dein.vim) | Vim, Neovim | `call dein#add('funmary-app/layia')` |
| [vim-jetpack](https://github.com/tani/vim-jetpack) | Vim, Neovim | `Jetpack 'funmary-app/layia'` |
| None (`:help packages`) | Vim, Neovim | `git clone` into `~/.vim/pack/plugins/start/` |

It runs the command line, so install the `layia` package in your project or globally as well. `:LayiaFormat`, `:LayiaCheck`, and `:LayiaPreview` are its commands, and [`:help layia`](./doc/layia.txt) explains the settings.

### Other languages

[`@layia/wasm`](./wasm/README.md) contains the same parser as a WebAssembly module, for use from Python and other languages.

## Requirements

- Node.js >= 22

## Features

- **Rooms of any shape.** Rectangles, circles, arcs, smooth curves, and polygons can be turned, added together, and cut out.
- **Doors that know their rooms.** `door at 4,2` is enough, because the parser finds out which rooms it connects.
- **Routes.** Doors, and `pass: "up", "down"` on stairs, say where people can go. A `route` names the rooms to visit in order, and `check` reports if there is no way from one to the next.
- **Links between buildings.** `link: "main.layia" 3#bridge` says that a bridge continues in the file of another building.
- **Names in several languages.** `name-en: "Library"` gives a room an English name in addition to its own.
- **Runs of rooms.** A `row`, a `column`, or a `ring` places its rooms one after another, and `[101..112]` stands for twelve of them.
- **Floors that share a plan.** `floor 3..10` describes eight floors at once.
- **One file or many.** A building can be in one file, or each floor can have its own.
- **Mistakes with a line number.** This applies to errors and to warnings, such as the one about rooms that overlap.
- **Drawings in SVG.** Names are placed where there is room for them, and the colors come from CSS in the file.
- **A command line.** `npx layia` finds mistakes, formats files, and draws maps.
- **JavaScript and WebAssembly.** Both run the same parser and give the same results.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## License

Licensed under either of the following, at your option:

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

The npm packages also contain compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](./THIRD-PARTY-LICENSES.txt).

The logo and the icons in [`assets/`](./assets) are not under these two licenses. You can use them unmodified to introduce Layia or to show that your software supports it, for example as the icon of `.layia` files. Other uses need permission. See [LICENSE-ASSETS](./LICENSE-ASSETS).
