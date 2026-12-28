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

The [specification](./spec/en/layia.md) describes everything that a file can contain.

> [!WARNING]
> The format is not finished. Files use `format: 0`, and a later release may not be able to read them without changes.

## Requirements

- Node.js >= 22

## Features

<!-- Some description ... -->

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## License

Licensed under either of the following, at your option:

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)
