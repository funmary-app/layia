<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/wasm

::kiritan{switcher}

:::kiritan{locale=en}
[![npm](https://img.shields.io/npm/v/@layia/wasm)](https://www.npmjs.com/package/@layia/wasm)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![npm](https://img.shields.io/npm/v/@layia/wasm)](https://www.npmjs.com/package/@layia/wasm)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
The parser of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, as a WebAssembly module. It finds mistakes, draws maps, and formats files in Go, Python, Rust, and any other language with a WebAssembly runtime.

The module is one file, `layia.wasm`, and imports nothing. Download it from a [release on GitHub](https://github.com/funmary-app/layia/releases), or install it with npm:

```sh
npm install @layia/wasm
```

In JavaScript and TypeScript, the [`layia`](https://www.npmjs.com/package/layia) package is easier to use. Both packages are released together with the same version, and give the same results.
:::
:::kiritan{locale=ja}
建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) のパーサーを、WebAssembly にしたものです。Go、Python、Rust など、WebAssembly を実行できる言語から、間違いを探す、地図を描く、書き方を整える、といった処理を呼び出せます。

ファイルは `layia.wasm` の 1 つだけで、外から渡す関数は要りません。[GitHub のリリース](https://github.com/funmary-app/layia/releases)からダウンロードするか、npm でインストールします。

```sh
npm install @layia/wasm
```

JavaScript と TypeScript では、[`layia`](https://www.npmjs.com/package/layia) パッケージのほうが簡単に使えます。2 つのパッケージは同じバージョンで同時に公開し、結果も同じです。
:::

:::kiritan{locale=en}
## Go

This program draws a map of each floor of `museum.layia`, and reads the files that the map refers to. It uses [wazero](https://wazero.io), which needs no C compiler. Put `layia.wasm` next to it, and run `go get github.com/tetratelabs/wazero`.
:::
:::kiritan{locale=ja}
## Go

`museum.layia` から、階ごとの地図を描くプログラムです。地図が参照するほかのファイルも読み込みます。C コンパイラーの要らない [wazero](https://wazero.io) を使います。`layia.wasm` を同じフォルダーに置き、`go get github.com/tetratelabs/wazero` を実行してください。
:::

```go
package main

import (
	"cmp"
	"context"
	_ "embed"
	"encoding/json"
	"fmt"
	"log"
	"os"

	"github.com/tetratelabs/wazero"
	"github.com/tetratelabs/wazero/api"
)

//go:embed layia.wasm
var binary []byte

type Outcome struct {
	Files    []string
	Drawings []struct{ Label, SVG string }
	Error    *struct {
		File    string
		Line    int
		Message string
	}
}

type Layia struct{ module api.Module }

func (l Layia) call(ctx context.Context, name string, arguments ...uint64) (uint32, error) {
	results, err := l.module.ExportedFunction(name).Call(ctx, arguments...)
	if err != nil {
		return 0, err
	}
	return uint32(results[0]), nil
}

// Open starts with the text of a new map.
func (l Layia) Open(ctx context.Context, text []byte) error {
	address, err := l.call(ctx, "source", uint64(len(text)))
	if err != nil {
		return err
	}
	l.module.Memory().Write(address, text)
	return nil
}

// Add passes a file that the map refers to.
func (l Layia) Add(ctx context.Context, path string, text []byte) error {
	address, err := l.call(ctx, "add_file", uint64(len(path)), uint64(len(text)))
	if err != nil {
		return err
	}
	l.module.Memory().Write(address, append([]byte(path), text...))
	return nil
}

// Run calls list_files, parse, check, draw, or format.
func (l Layia) Run(ctx context.Context, name string) (outcome Outcome, err error) {
	length, err := l.call(ctx, name)
	if err != nil {
		return outcome, err
	}
	address, err := l.call(ctx, "outcome")
	if err != nil {
		return outcome, err
	}
	text, _ := l.module.Memory().Read(address, length)
	if err := json.Unmarshal(text, &outcome); err != nil {
		return outcome, err
	}
	if e := outcome.Error; e != nil {
		return outcome, fmt.Errorf("%s:%d: %s", cmp.Or(e.File, "map"), e.Line, e.Message)
	}
	return outcome, nil
}

func draw(ctx context.Context, layia Layia, folder *os.Root, name string) error {
	text, err := folder.ReadFile(name)
	if err != nil {
		return err
	}
	if err := layia.Open(ctx, text); err != nil {
		return err
	}

	list, err := layia.Run(ctx, "list_files")
	if err != nil {
		return err
	}
	for _, file := range list.Files {
		text, err := folder.ReadFile(file)
		if err != nil {
			return err
		}
		if err := layia.Add(ctx, file, text); err != nil {
			return err
		}
	}

	outcome, err := layia.Run(ctx, "draw")
	if err != nil {
		return err
	}
	for _, drawing := range outcome.Drawings {
		if err := folder.WriteFile(drawing.Label+".svg", []byte(drawing.SVG), 0o644); err != nil {
			return err
		}
	}
	return nil
}

func main() {
	ctx := context.Background()
	runtime := wazero.NewRuntime(ctx)
	defer runtime.Close(ctx)

	module, err := runtime.Instantiate(ctx, binary)
	if err != nil {
		log.Fatal(err)
	}
	folder, err := os.OpenRoot(".")
	if err != nil {
		log.Fatal(err)
	}
	if err := draw(ctx, Layia{module}, folder, "museum.layia"); err != nil {
		log.Fatal(err)
	}
}
```

:::kiritan{locale=en}
`os.OpenRoot` keeps the program inside the folder, because the path of a floor or a CSS file can start with `..`. Its `ReadFile` needs Go 1.25 or newer.

An instance of the module does one thing at a time. If several goroutines read maps, give each of them its own.

## JavaScript and TypeScript

This and the following examples only read a map. The other functions work as in Go.
:::
:::kiritan{locale=ja}
階や CSS のファイルのパスは、`..` で始まることがあります。`os.OpenRoot` を使うと、フォルダーの外のファイルは開けなくなります。`os.Root` 型の `ReadFile` を使うので、Go 1.25 以上が必要です。

モジュールのインスタンスは、同時に 1 つの処理しかできません。複数の goroutine で地図を読むときは、goroutine ごとにインスタンスを作ってください。

## JavaScript と TypeScript

ここからの例は、地図を読むだけのものです。ほかの関数も、Go の例と同じように使えます。
:::

```ts
import { readFileSync } from 'node:fs'

type Exports = {
  memory: WebAssembly.Memory
  source: (length: number) => number
  parse: () => number
  outcome: () => number
}

const file = readFileSync(new URL(import.meta.resolve('@layia/wasm/layia.wasm')))
const { instance } = await WebAssembly.instantiate(file)
const layia = instance.exports as Exports

const parse = (text: string) => {
  const source = new TextEncoder().encode(text)
  const address = layia.source(source.length)
  new Uint8Array(layia.memory.buffer, address).set(source)

  const length = layia.parse()
  const outcome = new Uint8Array(layia.memory.buffer, layia.outcome(), length)
  return JSON.parse(new TextDecoder().decode(outcome))
}
```

## Python

:::kiritan{locale=en}
With [wasmtime](https://pypi.org/project/wasmtime/), after `pip install wasmtime`:
:::
:::kiritan{locale=ja}
[wasmtime](https://pypi.org/project/wasmtime/) を使います。`pip install wasmtime` でインストールしてください。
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

## Rust

:::kiritan{locale=en}
With [wasmtime](https://crates.io/crates/wasmtime), after `cargo add wasmtime serde_json`:
:::
:::kiritan{locale=ja}
[wasmtime](https://crates.io/crates/wasmtime) を使います。`cargo add wasmtime serde_json` で追加してください。
:::

```rust
use serde_json::Value;
use wasmtime::{Engine, Instance, Module, Result, Store};

fn parse(text: &str) -> Result<Value> {
    let engine = Engine::default();
    let module = Module::from_file(&engine, "layia.wasm")?;
    let mut store = Store::new(&engine, ());
    let layia = Instance::new(&mut store, &module, &[])?;
    let memory = layia.get_memory(&mut store, "memory").unwrap();

    let source = layia.get_typed_func::<i32, i32>(&mut store, "source")?;
    let address = source.call(&mut store, text.len() as i32)?;
    memory.write(&mut store, address as usize, text.as_bytes())?;

    let parse = layia.get_typed_func::<(), i32>(&mut store, "parse")?;
    let length = parse.call(&mut store, ())? as usize;
    let outcome = layia.get_typed_func::<(), i32>(&mut store, "outcome")?;
    let start = outcome.call(&mut store, ())? as usize;
    Ok(serde_json::from_slice(&memory.data(&store)[start..start + length])?)
}
```

:::kiritan{locale=en}
To read many maps, create the `Module` once, because compiling it takes most of the time.

## Other languages

There are runtimes for many more languages, such as [Wasmtime for .NET](https://github.com/bytecodealliance/wasmtime-dotnet), [Wasmtime for Ruby](https://rubygems.org/gems/wasmtime), and [Chicory](https://github.com/dylibso/chicory) for Java. The steps are the same in all of them:

1. Call `source` with the length of the text in bytes, and write the text to the address that it returns.
2. If the map refers to other files, call `list_files` for their paths, and `add_file` for each of them.
3. Call `parse`, `check`, `draw`, or `format`, which returns the length of the outcome.
4. Call `outcome` for its address, and read the JSON there.

## Exports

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
多くの地図を読むときは、`Module` を 1 回だけ作って使い回してください。時間のほとんどは、モジュールのコンパイルにかかります。

## ほかの言語

ほかにも、[.NET の Wasmtime](https://github.com/bytecodealliance/wasmtime-dotnet)、[Ruby の Wasmtime](https://rubygems.org/gems/wasmtime)、Java の [Chicory](https://github.com/dylibso/chicory) など、多くの言語に WebAssembly の実行環境があります。手順はどれも同じです。

1. テキストのバイト数を渡して `source` を呼び、返ってきたアドレスにテキストを書き込みます。
2. 地図がほかのファイルを使っていれば、`list_files` でパスを調べ、ファイルごとに `add_file` を呼びます。
3. `parse`、`check`、`draw`、`format` のどれかを呼ぶと、結果の長さが返ります。
4. `outcome` で結果のアドレスを調べ、そこにある JSON を読みます。

## エクスポート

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
| `memory` | `source`、`add_file`、`outcome` が返すアドレスのあるメモリ |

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
