<div align="center">
  <img src="./docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="360" />
</div>

# Layia

**English** | [日本語](README.ja.md)

> Layout Annotation for Yards, Interiors and Areas: a plain-text format for building guide maps

Layia is pronounced /ˈleɪ.i.ə/.

[Documentation](https://layia.funmary.app) · [Playground](https://layia.funmary.app/playground/)

[![npm](https://img.shields.io/npm/v/layia)](https://www.npmjs.com/package/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
[![Node](https://img.shields.io/node/v/layia)](https://www.npmjs.com/package/layia)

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

## Install

Layia needs Node.js 22 or newer.

```sh
npm install layia
```

> [!NOTE]
> Version 1.0.0 is not published yet, and `npm install layia` installs an empty package until then. Install the release candidate with `npm install layia@rc`, and also add `@rc` to the names of [the other packages](#other-tools). `npx layia` works once this version is in your project.

## Write a map

Save the map as text, for example as `aquarium.layia`. The [specification](./docs/spec/en/layia.md) describes everything that the file can contain.

```text
building: "Example Aquarium"
unit: "1m"

floor 1 [Ground floor] {
  outline at 0,0 shape 0,0 32,0 ~42,10 32,20 0,20  // the east wall is round

  column at 0,0 each 8x6 {
    [Shop] .shop { door at 8,3 }
    [Lobby] #lobby 8x8 {
      [Tickets] at 5,6 .desk
      door at 0,3 to 0,5 .entrance
      door at 8,4
    }
    [Stairs] #stairs .stairs {
      pass: "up", "down"
      door at 8,3
    }
  }

  [Great hall] #hall at 8,0 24x20 {
    ring at 3,1 18x18 inner 12x12 each 60deg .tank {
      [Coral reef]
      skip to 120deg  // a way through to the penguins
      [Kelp forest] [Deep sea]
      skip to 300deg
      [Jellyfish] { alt: "Glowing jellyfish in a dark room" }
    }
    [Ocean tank] at 8,6 8x8 round .tank
    window at 0,0 to 24,0
  }

  [Penguin beach] #penguins at 32,0 shape 0,0 ~10,10 0,20 .animals {
    [Pool] at 1,6 shape ~0,1 ~3,0 ~6,4 ~4,8 ~1,7 ~2,4 .tank
    door at 0,10
  }
}

floor 2 [Upper floor] {
  outline at 0,0 shape 0,0 32,0 ~42,10 32,20 0,20 {
    cut at 11,1 18x18 round  // the great hall is two floors high
  }
  column at 0,0 each 8x7 {
    [Classroom 1..Classroom 2] { door at 8,3 }
  }
  [Stairs] #stairs at 0,14 8x6 .stairs {
    pass: "up", "down"
    door at 8,3
  }
  [Café] #cafe at 32,0 shape 0,0 ~10,10 0,20 .food { door at 0,10 }
}

route [Highlights] 1#lobby #hall #penguins #stairs 2#cafe { alt: "Takes about an hour" }

style {
  .tank { fill: #cfe6f5 }
  .animals { fill: #e3f1dc }
  .food { fill: #fbe6cd }
}
```

`npx layia draw aquarium.layia` turns it into one SVG file for each floor:

<p>
  <img src="./docs/examples/aquarium-1.svg" alt="The ground floor: a ring of tanks around the ocean tank, and a penguin beach behind a round wall" width="49%" />
  <img src="./docs/examples/aquarium-2.svg" alt="The upper floor: two classrooms, stairs, and a café around the opening above the great hall" width="49%" />
</p>

The [playground](https://layia.funmary.app/playground/) and the [editors](#editors) show the drawing while you write.

> [!WARNING]
> Until version 1.0.0, the format can still change. From then on, files keep working: [the format grows](./docs/spec/en/layia.md#changes-to-the-format), and anything that has to go is deprecated first.

### Names and colors

A long name gets several lines in a small room. `[心理学{wrap}実験室]` says where a line can end, which helps in languages that are written without spaces. See [the specification](./docs/spec/en/layia.md#places-where-a-name-can-wrap). If the name is in a bad place, `name at 1,6 3x4` in the block of the room [gives it another one](./docs/spec/en/layia.md#places-for-names).

A `style` in the file contains CSS for the drawing. Kinds such as `.tank` are its classes, and IDs such as `#lobby` are its IDs. The specification lists [the other classes and the variables](./docs/spec/en/layia.md#what-the-css-applies-to):

```text
style {
  .layia { --layia-floor: white }
  .tank { fill: #dcebf5 }
}
```

A file can have as many `style` statements as you like. In the block of a floor, a `style` only applies to this floor, and in the block of a room only to this room and what is in it:

```text
[Ocean tank] at 8,6 8x8 round {
  style { .layia-room { fill: #a9d3ec } }
}
```

If the CSS is in a file of its own, name it in the map with `style from "map.css"`.

### Several files

In a large building, each floor can have a file of its own. The file of the building names them:

```text
building: "Example Museum"

floor 1 from "1.layia"
floor 2 from "2.layia"

style from "map.css"
```

The file of a floor contains what would be in its block, without `floor` and the braces. See [One file for each floor](./docs/spec/en/layia.md#one-file-for-each-floor) in the specification.

## Editors

The extension and the plugin for Vim and Neovim show errors and warnings, format files, highlight the syntax, and show a preview of the map. The language server and the grammar for Tree-sitter do a part of this, which their pages describe.

| Editor | Install |
| --- | --- |
| Visual Studio Code | [`layia.layia`](https://marketplace.visualstudio.com/items?itemName=layia.layia) from the Marketplace |
| VSCodium and other editors based on it | [`layia.layia`](https://open-vsx.org/extension/layia/layia) from Open VSX |
| Vim 9.1, Neovim 0.10, or newer | `funmary-app/layia` with a plugin manager |
| Helix and others that support language servers | [`@layia/language-server`](./packages/language-server/README.md) |
| Neovim, Helix, and others that support Tree-sitter | The [grammar](./packages/tree-sitter/README.md), for colors and folding |

The extension is not in the Marketplace or on Open VSX yet. Until then, download the `.vsix` file from the [newest release](https://github.com/funmary-app/layia/releases), and choose "Install from VSIX..." in the menu of the Extensions view.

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

It runs the command line, so install the `layia` package in your project or globally as well. Its commands are `:LayiaFormat`, `:LayiaCheck`, and `:LayiaPreview`, which opens the map in the browser and changes it while you type. [`:help layia`](./doc/layia.txt) explains the settings.

### Coding agents

Claude Code, Codex, and other agents can learn the format from two skills:

```sh
npx skills add funmary-app/layia
```

| Skill | What it teaches |
| --- | --- |
| [`layia`](./packages/skills/layia/SKILL.md) | Writing, editing, and checking maps |
| [`layia-tools`](./packages/skills/layia-tools/SKILL.md) | Using maps in programs, websites, and CI |

The [skills CLI](https://github.com/vercel-labs/skills) asks which of them to install, and for which agents.

## Command line

`check` prints the errors and warnings of a building, `format` writes files in the canonical style, and `draw` writes an SVG file for each floor:

```sh
npx layia check museum.layia
npx layia format museum.layia 1.layia
npx layia draw --output drawings museum.layia
```

`check` and `draw` read the files of the floors and the CSS files by themselves. `format` only changes the files that you name.

In CI, `layia check --deny-warnings` also fails if there is a warning, and `layia format --check` fails if a file is not formatted, without changing it. Each error and warning is printed as `FILE:LINE: error: MESSAGE`, which many editors and CI services can read. `--json` prints them for other programs, with the same names as `Warning`. `layia --help` shows everything else.

An editor can pass a text that is not saved yet through the standard input. `layia check --stdin-path museum.layia -` reads it as if it were in `museum.layia`, and `layia draw --json --stdin-path museum.layia -` prints the drawings instead of writing files.

If a room overlaps another on purpose, `allow: "rooms-overlap"` in its block stops the warning. See [Intended warnings](./docs/spec/en/layia.md#intended-warnings) in the specification.

`migrate` replaces [deprecated](./docs/spec/en/layia.md#changes-to-the-format) syntax in files. Nothing is deprecated yet, so for now it leaves every file as it is.

### Git hooks

[pre-commit](https://pre-commit.com) can run the command line before each commit, also in projects without `package.json`. Add this to `.pre-commit-config.yaml`:

```yaml
repos:
  - repo: local
    hooks:
      - id: layia-format
        name: layia format
        language: node
        additional_dependencies: ["layia@1.0.0-rc.1"]
        entry: layia format
        files: \.layia$
      - id: layia-check
        name: layia check
        language: node
        additional_dependencies: ["layia@1.0.0-rc.1"]
        entry: layia check --deny-warnings
        files: \.layia$
```

With [lint-staged](https://github.com/lint-staged/lint-staged), use `"*.layia": ["layia format", "layia check --deny-warnings"]`.

Both only pass the files that changed. If that is the file of a floor, `check` looks at this floor alone and does not find mistakes that involve other floors, so check the building in CI too.

## Use maps in a program

`parse` takes the text of the file and returns the building. It throws a `LayiaError` with a line number if there is a mistake.

```ts
import { readFileSync } from 'node:fs'
import { parse } from 'layia'

const building = parse(readFileSync('aquarium.layia', 'utf8'))

building.floors[0].rooms[0].name // 'Shop'
```

A file can be valid and still contain a slip, such as two rooms that overlap. `check` takes the same text and returns a list of warnings, each with a `line`, a `code`, and a `message`:

```ts
import { check } from 'layia'

for (const { line, message } of check(readFileSync('aquarium.layia', 'utf8'))) {
  console.warn(`line ${line}: ${message}`)
}
```

`format` writes a file again in the [canonical style](./docs/spec/en/layia.md#canonical-style), with two spaces for each block and `"` around strings. The contents and the comments stay the same:

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { format } from 'layia'

writeFileSync('aquarium.layia', format(readFileSync('aquarium.layia', 'utf8')))
```

`draw` turns the map into SVG, with one drawing for each floor:

```ts
import { draw } from 'layia'

for (const { label, svg } of draw(readFileSync('aquarium.layia', 'utf8'))) {
  writeFileSync(`aquarium-${label}.svg`, svg)
}
```

To draw a map in your own way, `toPathData` returns the shape of a room, or of the `outlines` of a floor, as the `d` of an SVG path. Every `add` and `cut` is worked out in it:

```ts
import { toPathData } from 'layia'

for (const room of building.floors[0].rooms) {
  console.log(`<path fill-rule="evenodd" d="${toPathData(room)}"/>`)
}
```

If the floors or the CSS have files of their own, `listFiles` returns the paths of all these files, and `parse`, `check`, and `draw` take their texts:

```ts
import { listFiles } from 'layia'

const folder = new URL('./maps/', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, folder), 'utf8')

const source = read('museum.layia')
const files = new Map(listFiles(source).map((path) => [path, read(path)]))

parse(source, files)
```

### Maps from other people

If you do not trust the author of a map, take care of three things:

- **Show the drawing in an `<img>` element.** The SVG contains the CSS of the map as it is, and CSS can load files from the network and change the page around the map. A browser prevents both in an image.
- **Refuse a path that starts with `..`**, as in `style from "../map.css"`. It leads out of the folder of the map.
- **Read the map in a [Web Worker](https://developer.mozilla.org/docs/Web/API/Web_Workers_API) if you do it in a browser.** A file can be made to take a few seconds before it gives an error, and the page keeps responding this way.

### Other languages

[`@layia/wasm`](./packages/wasm/README.md) contains the same parser as a WebAssembly module, with examples for Go, Python, Rust, and JavaScript.

## Other tools

| Package | Use |
| --- | --- |
| [`@layia/language-server`](./packages/language-server/README.md) | Errors, formatting, completion, and more in every editor with the Language Server Protocol |
| [`@layia/eslint-plugin`](./packages/eslint-plugin/README.md) | Find mistakes in `.layia` files with ESLint, and in the maps that JavaScript imports with ESLint or Oxlint |
| [`@layia/prettier-plugin`](./packages/prettier-plugin/README.md) | Format maps with Prettier |
| [`@layia/wasm`](./packages/wasm/README.md) | Read maps in Go, Python, Rust, and other languages |
| [`@layia/vite-plugin`](./packages/vite-plugin/README.md) | Import maps with Vite, Rollup, and Rolldown |
| [`@layia/remark-plugin`](./packages/remark-plugin/README.md) | Draw the maps in `layia` code blocks in Markdown and MDX with remark, for example in Docusaurus and Astro |
| [`@layia/markdown-it-plugin`](./packages/markdown-it-plugin/README.md) | Draw the maps in `layia` code blocks in Markdown with markdown-it, for example in VitePress |
| [`@layia/shiki`](./packages/shiki/README.md) | Highlight Layia code on websites with [Shiki](https://shiki.style) |

All packages have the same version as `layia`. The plugins for ESLint, Prettier, Vite, remark, and markdown-it need exactly the same version of it, so that they find the same mistakes and draw the same maps as the command line. Update them together with `layia`. If a bot such as Renovate or Dependabot does it, put `layia` and `@layia/*` into one group.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## License

Licensed under either of the following, at your option:

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

The npm packages also contain compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](./THIRD-PARTY-LICENSES.txt).

The logo and the icons in [`docs/assets/`](./docs/assets) are not under these two licenses. You can use them unmodified to introduce Layia or to show that your software supports it, for example as the icon of `.layia` files. Other uses need permission. See [LICENSE-ASSETS](./LICENSE-ASSETS).
