# layia

**English** | [日本語](README.ja.md)

> Layout Annotation for Yards, Interiors and Areas: a plain-text format for building guide maps

LAYIA is pronounced /ˈleɪ.i.ə/.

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

The floors of a large building can have files of their own, as in `floor 1 from "1.layia"`. `listFiles` returns their paths, and `parse` and `check` take their texts:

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

### Other languages

The package also contains the same parser as a WebAssembly module, `dist/layia.wasm` (`layia/layia.wasm` in an import). It imports nothing, so any language with a WebAssembly runtime can use it. This is Python with [wasmtime](https://pypi.org/project/wasmtime/):

```python
import json
from wasmtime import Instance, Module, Store

store = Store()
layia = Instance(store, Module.from_file(store.engine, "layia.wasm"), []).exports(store)


def parse(text):
    source = text.encode()
    layia["memory"].write(store, source, layia["source"](store, len(source)))
    length = layia["parse"](store)
    start = layia["outcome"](store)
    return json.loads(layia["memory"].read(store, start, start + length))
```

| Export | What it does |
| --- | --- |
| `source(length)` | Makes room for the UTF-8 text of a file, and returns the address to write it to |
| `list_files()` | Lists the files of the floors in the text, and returns the length of the outcome in bytes |
| `add_file(path_length, length)` | Makes room for one of these files, and returns the address to write its path and then its text to. The next `source` removes all of them |
| `parse()` | Parses the text, and returns the length of the outcome in bytes |
| `check()` | Looks for warnings in the text, and returns the length of the outcome in bytes |
| `outcome()` | Returns the address of the outcome |
| `memory` | The memory that both addresses are in |

The outcome is JSON in UTF-8. After `parse()`, it is `{ "building": ... }` with the same contents as in JavaScript. After `check()`, it is `{ "warnings": [...] }`, and after `list_files()`, `{ "files": ["1.layia"] }`. If there is a mistake, all of them give `{ "error": { "line": 4, "message": "..." } }`, with a `file` if it is in the file of a floor.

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
- **JavaScript and WebAssembly.** Both run the same parser and give the same results.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## License

Licensed under either of the following, at your option:

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

The npm package also contains compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in `dist/THIRD-PARTY-LICENSES.txt` of the package.
