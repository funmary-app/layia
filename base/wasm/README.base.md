:::kiritan{locale=en}
# @layia/wasm

The parser of [LAYIA](https://github.com/funmary-app/layia), a plain-text format for building guide maps, as a WebAssembly module. In JavaScript and TypeScript, use the [`layia`](https://www.npmjs.com/package/layia) package instead. Both are released together with the same version.

The package has one file to load, `layia.wasm`. If you do not use npm, download it from a [release on GitHub](https://github.com/funmary-app/layia/releases). It imports nothing, so any language with a WebAssembly runtime can use it. This is Python with [wasmtime](https://pypi.org/project/wasmtime/):
:::
:::kiritan{locale=ja}
# @layia/wasm

建物の案内図をテキストで書く形式 [LAYIA](https://github.com/funmary-app/layia) のパーサーを、WebAssembly にしたものです。JavaScript と TypeScript では、代わりに [`layia`](https://www.npmjs.com/package/layia) を使ってください。2 つのパッケージは、同じバージョンで同時に公開します。

読み込むファイルは `layia.wasm` だけです。npm を使わないときは、[GitHub のリリース](https://github.com/funmary-app/layia/releases)からダウンロードできます。外から渡す関数は要らないので、WebAssembly を実行できる言語ならどれでも使えます。次は、Python で [wasmtime](https://pypi.org/project/wasmtime/) を使う例です。
:::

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

:::kiritan{locale=en}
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
:::
:::kiritan{locale=ja}
| エクスポート | 内容 |
| --- | --- |
| `source(length)` | ファイルのテキスト (UTF-8) を置く場所を用意し、書き込むアドレスを返す |
| `list_files()` | テキストが指す階のファイルと CSS ファイルを一覧にし、結果の長さをバイト数で返す |
| `add_file(path_length, length)` | そのうちの 1 つを置く場所を用意し、アドレスを返す。そこにパスを書き、すぐ後ろにテキストを書く。次の `source` で、すべて取り除かれる |
| `parse()` | テキストを読み、結果の長さをバイト数で返す |
| `check()` | テキストを検査し、結果の長さをバイト数で返す |
| `draw()` | 階ごとの地図を描き、結果の長さをバイト数で返す |
| `format()` | テキストを標準の書き方に整え、結果の長さをバイト数で返す |
| `outcome()` | 結果のアドレスを返す |
| `memory` | 2 つのアドレスが指すメモリ |

結果は UTF-8 の JSON です。`parse()` では JavaScript と同じ内容の `{ "building": ... }`、`check()` では `{ "warnings": [...] }`、`draw()` では `{ "drawings": [{ "label": "1", "svg": "..." }] }`、`list_files()` では `{ "files": ["1.layia"] }`、`format()` では `{ "formatted": "..." }` になります。間違いがあれば、どれも `{ "error": { "line": 4, "message": "..." } }` になります。`add_file` で渡したファイルの間違いなら、`file` も付きます。
:::

:::kiritan{locale=en}
## License

Licensed under either of the [BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) and the [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.

The module also contains compiled code of the MoonBit standard library, which is under the Apache License, Version 2.0. Its license and notices are in [THIRD-PARTY-LICENSES.txt](https://github.com/funmary-app/layia/blob/main/THIRD-PARTY-LICENSES.txt).
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。

このファイルには、MoonBit の標準ライブラリをコンパイルしたコードも入っています。このライブラリのライセンスは Apache License, Version 2.0 です。ライセンス文と著作権の表示は、[THIRD-PARTY-LICENSES.txt](https://github.com/funmary-app/layia/blob/main/THIRD-PARTY-LICENSES.txt) にあります。
:::
