**English** | [日本語](README.ja.md)

# @layia/wasm

The parser of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, as a WebAssembly module. In JavaScript and TypeScript, use the [`layia`](https://www.npmjs.com/package/layia) package instead. Both are released together with the same version.

The package has one file to load, `layia.wasm`. If you do not use npm, download it from a [release on GitHub](https://github.com/funmary-app/layia/releases). It imports nothing, so any language with a WebAssembly runtime can use it. This is Python with [wasmtime](https://pypi.org/project/wasmtime/):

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
| `list_files()` | Lists the files of floors and the CSS files that the text refers to, and returns the length of the outcome in bytes |
| `add_file(path_length, length)` | Makes room for one of these files, and returns the address to write its path and then its text to. The next `source` removes all of them |
| `parse()` | Parses the text, and returns the length of the outcome in bytes |
| `check()` | Looks for warnings in the text, and returns the length of the outcome in bytes |
| `draw()` | Draws a map of each floor, and returns the length of the outcome in bytes |
| `format()` | Writes the text in the canonical style, and returns the length of the outcome in bytes |
| `outcome()` | Returns the address of the outcome |
| `memory` | The memory that both addresses are in |

The outcome is JSON in UTF-8. After `parse()`, it is `{ "building": ... }` with the same contents as in JavaScript. After `check()`, it is `{ "warnings": [...] }`, after `draw()`, `{ "drawings": [{ "label": "1", "svg": "..." }] }`, after `list_files()`, `{ "files": ["1.layia"] }`, and after `format()`, `{ "formatted": "..." }`. If there is a mistake, all of them give `{ "error": { "line": 4, "message": "..." } }`, with a `file` if it is in one of the other files.

## License

Licensed under either of the [BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) and the [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.

The module also contains compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](https://github.com/funmary-app/layia/blob/main/THIRD-PARTY-LICENSES.txt).
