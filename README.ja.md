<div align="center">
  <img src="./docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="360" />
</div>

# Layia

[English](README.md) | **日本語**

> Layout Annotation for Yards, Interiors and Areas: 建物の案内図を書くためのテキスト形式

Layia は /ˈleɪ.i.ə/ と読みます。

[ドキュメント](https://layia.funmary.app/ja/) · [プレイグラウンド](https://layia.funmary.app/ja/playground/)

[![npm](https://img.shields.io/npm/v/layia)](https://www.npmjs.com/package/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
[![Node](https://img.shields.io/node/v/layia)](https://www.npmjs.com/package/layia)

## 特徴

- **部屋の形が自由:** 長方形、円、円弧、なめらかな曲線、多角形を書けます。回すことも、足し合わせることも、切り取ることもできます。
- **部屋の指定が要らない扉:** `door at 4,2` と書けば足ります。どの部屋をつなぐかは、パーサーが調べます。
- **経路:** どこを通れるかは、扉と、階段に書く `pass: "up", "down"` で決まります。`route` には、立ち寄る部屋を順に書きます。次の部屋へ行けないところがあれば、`check` が知らせます。
- **別の建物とのつながり:** `link: "main.layia" 3#bridge` と書くと、渡り廊下の続きが別の建物のファイルにあることを表せます。
- **複数の言語での名前:** `name-en: "Library"` と書くと、部屋に英語名を付けられます。
- **部屋の並び:** `row`、`column`、`ring` を使うと、部屋が順に並びます。`[101..112]` と書けば 12 部屋になります。
- **同じ間取りの階:** `floor 3..10` と書くと、8 つの階をまとめて表せます。
- **1 つのファイルでも、階ごとでも:** 建物を 1 つのファイルに書くことも、階ごとのファイルに分けることもできます。
- **行番号の付いたエラーと警告:** 部屋の重なりなどの警告にも行番号が付きます。
- **SVG での描画:** 名前は、部屋の中の空いている場所に入ります。色は、ファイルに書いた CSS で変えられます。
- **コマンドライン:** `npx layia` で、間違いを探し、書き方を整え、地図を描けます。
- **JavaScript と WebAssembly:** どちらも同じパーサーで、同じ結果になります。

## インストール

Node.js 22 以上が必要です。

```sh
npm install layia
```

> [!NOTE]
> 1.0.0 はまだ公開していないので、`npm install layia` では空のパッケージが入ります。それまでは `npm install layia@rc` で、公開前の確認用のバージョンを入れてください。[ほかのパッケージ](#ほかのツールで使う)の名前にも `@rc` を付けます。`npx layia` は、このバージョンをプロジェクトに入れると使えます。

## 地図を書く

地図をテキストで書き、`aquarium.layia` のような名前で保存します。書けるものは、すべて[仕様](./docs/spec/ja/layia.md)にあります。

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

`npx layia draw aquarium.layia` を実行すると、階ごとの SVG ファイルができます。

<p>
  <img src="./docs/examples/aquarium-1.svg" alt="1 階の地図。大水槽を扇形の水槽が囲み、丸い壁の側にペンギンの浜辺がある" width="49%" />
  <img src="./docs/examples/aquarium-2.svg" alt="2 階の地図。吹き抜けのまわりに、教室が 2 つと、階段と、カフェがある" width="49%" />
</p>

[プレイグラウンド](https://layia.funmary.app/ja/playground/)と[エディター](#エディターで使う)では、書きながら図を確かめられます。

> [!WARNING]
> バージョン 1.0.0 までは、形式が変わることがあります。そのあとは、書いたファイルをずっと使えます。形式は[新しい書き方を足す形で変え](./docs/spec/ja/layia.md#形式の変更)、やむを得ず消すものは先に非推奨にします。

### 名前と色

小さい部屋では、長い名前が何行かに分かれます。`[心理学{wrap}実験室]` のように書くと、折り返してよい場所を決められます。詳しくは、仕様の「[名前を折り返す場所](./docs/spec/ja/layia.md#名前を折り返す場所)」にあります。名前の位置がよくないときは、部屋のブロックに `name at 1,6 3x4` のように書くと、[名前を置く場所](./docs/spec/ja/layia.md#名前を置く場所)を決められます。

ファイルに `style` を書くと、図に使う CSS を入れられます。`.tank` のような種類は要素のクラスに、`#lobby` のような ID は要素の ID になります。[ほかのクラスと変数](./docs/spec/ja/layia.md#css-が当たるもの)の一覧は、仕様にあります。

```text
style {
  .layia { --layia-floor: white }
  .tank { fill: #dcebf5 }
}
```

`style` はいくつでも書けます。階のブロックに書くとその階だけに、部屋のブロックに書くとその部屋と中にあるものだけに適用されます。

```text
[大水槽] at 8,6 8x8 round {
  style { .layia-room { fill: #a9d3ec } }
}
```

CSS を別のファイルに書いたときは、地図に `style from "map.css"` と書いて指定します。

### ファイルを分ける

大きい建物では、階ごとにファイルを分けられます。建物のファイルには、階のファイルの名前を書きます。

```text
building: "Example Museum"

floor 1 from "1.layia"
floor 2 from "2.layia"

style from "map.css"
```

階のファイルには、階のブロックに入る内容を、`floor` と波括弧なしで書きます。詳しくは、仕様の「[階ごとのファイル](./docs/spec/ja/layia.md#階ごとのファイル)」にあります。

## エディターで使う

Visual Studio Code の拡張機能と、Vim と Neovim のプラグインでは、エラーと警告の表示、整形、色分け、地図のプレビューができます。言語サーバーと Tree-sitter の文法でできるのはその一部で、それぞれのページに書いてあります。

| エディター | 入れ方 |
| --- | --- |
| Visual Studio Code | Marketplace の [`layia.layia`](https://marketplace.visualstudio.com/items?itemName=layia.layia) |
| VSCodium など、それを元にしたエディター | Open VSX の [`layia.layia`](https://open-vsx.org/extension/layia/layia) |
| Vim 9.1 以上、Neovim 0.10 以上 | プラグイン管理ツールで `funmary-app/layia` |
| Helix など、言語サーバーに対応したもの | [`@layia/language-server`](./packages/language-server/README.ja.md) |
| Neovim や Helix など、Tree-sitter に対応したもの | 色分けと折りたたみに使う[文法](./packages/tree-sitter/README.ja.md) |

拡張機能は、まだ Marketplace にも Open VSX にもありません。それまでは、[最新のリリース](https://github.com/funmary-app/layia/releases)から `.vsix` ファイルをダウンロードし、拡張機能のビューのメニューで「VSIX からのインストール...」を選んでください。

Vim と Neovim のプラグインは、このリポジトリの直下にあります。どの管理ツールでも、名前を書くだけで入ります。

| プラグイン管理ツール | エディター | 書き方 |
| --- | --- | --- |
| [lazy.nvim](https://github.com/folke/lazy.nvim) | Neovim | `{ "funmary-app/layia" }` |
| `vim.pack` | Neovim 0.12 以上 | `vim.pack.add({ "https://github.com/funmary-app/layia" })` |
| [mini.deps](https://github.com/echasnovski/mini.deps) | Neovim | `MiniDeps.add("funmary-app/layia")` |
| [packer.nvim](https://github.com/wbthomason/packer.nvim) | Neovim | `use("funmary-app/layia")` |
| [paq-nvim](https://github.com/savq/paq-nvim) | Neovim | `"funmary-app/layia",` |
| [vim-plug](https://github.com/junegunn/vim-plug) | Vim、Neovim | `Plug 'funmary-app/layia'` |
| [dein.vim](https://github.com/Shougo/dein.vim) | Vim、Neovim | `call dein#add('funmary-app/layia')` |
| [vim-jetpack](https://github.com/tani/vim-jetpack) | Vim、Neovim | `Jetpack 'funmary-app/layia'` |
| なし (`:help packages`) | Vim、Neovim | `~/.vim/pack/plugins/start/` に `git clone` する |

このプラグインは `layia` コマンドを呼び出します。`layia` パッケージも、プロジェクトかグローバルにインストールしてください。コマンドは `:LayiaFormat`、`:LayiaCheck`、`:LayiaPreview` の 3 つです。`:LayiaPreview` は地図をブラウザーで開き、入力に合わせて図を更新します。設定は [`:help layia`](./doc/layia.txt) で説明しています。

### コーディングエージェントで使う

Claude Code や Codex などのエージェントに形式を教える skill が 2 つあります。

```sh
npx skills add funmary-app/layia
```

| skill | 内容 |
| --- | --- |
| [`layia`](./packages/skills/layia/SKILL.md) | 地図を書く、直す、検査する |
| [`layia-tools`](./packages/skills/layia-tools/SKILL.md) | プログラム、Web サイト、CI で地図を使う |

どちらを、どのエージェントに入れるかは、[skills CLI](https://github.com/vercel-labs/skills) の質問に答えて選びます。skill の本文は英語です。

## コマンドラインで使う

`check` は建物のエラーと警告を表示します。`format` はファイルを標準の書き方に整えて上書きします。`draw` は階ごとに SVG ファイルを作ります。

```sh
npx layia check museum.layia
npx layia format museum.layia 1.layia
npx layia draw --output drawings museum.layia
```

`check` と `draw` は、階のファイルと CSS ファイルも自動で読みます。`format` が書き換えるのは、名前を指定したファイルだけです。

CI では、`layia check --deny-warnings` を使うと警告があるときにも失敗します。`layia format --check` は、整っていないファイルがあると、書き換えずに失敗します。エラーと警告は、多くのエディターや CI が読み取れる `ファイル:行: error: 内容` の形で 1 行ずつ出ます。`--json` を付けると、ほかのプログラムで使えるように、`Warning` と同じ名前のプロパティで出力します。ほかの使い方は `layia --help` で表示できます。

まだ保存していないテキストは、標準入力で渡せます。エディターから呼び出すときに使います。`layia check --stdin-path museum.layia -` は、渡されたテキストを `museum.layia` の内容として調べます。`layia draw --json --stdin-path museum.layia -` は、ファイルを作らずに図を JSON で出力します。

わざと重ねた部屋では、ブロックに `allow: "rooms-overlap"` と書くと警告が止まります。詳しくは、仕様の「[警告を止める](./docs/spec/ja/layia.md#警告を止める)」にあります。

`migrate` は、[非推奨になった](./docs/spec/ja/layia.md#形式の変更)書き方を新しい書き方に直します。非推奨のものはまだないので、今はどのファイルも変えません。

### Git のフックで使う

[pre-commit](https://pre-commit.com) を使うと、コミットの前にコマンドを実行できます。`package.json` のないプロジェクトでも使えます。`.pre-commit-config.yaml` に次のように書きます。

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

[lint-staged](https://github.com/lint-staged/lint-staged) では `"*.layia": ["layia format", "layia check --deny-warnings"]` と書きます。

どちらも、変更したファイルだけを渡します。階のファイルだけを渡された `check` は、その階だけを調べるので、ほかの階に関わる間違いは見つかりません。CI では建物のファイルも調べてください。

## プログラムで使う

`parse` に地図のテキストを渡すと、建物の情報が返ります。間違いがあれば、行番号の付いた `LayiaError` を投げます。

```ts
import { readFileSync } from 'node:fs'
import { parse } from 'layia'

const building = parse(readFileSync('aquarium.layia', 'utf8'))

building.floors[0].rooms[0].name // 'Shop'
```

2 つの部屋が重なっているような書き間違いは、エラーにはなりません。同じテキストを `check` に渡すと、警告の一覧が返ります。それぞれに `line`、`code`、`message` があります。

```ts
import { check } from 'layia'

for (const { line, message } of check(readFileSync('aquarium.layia', 'utf8'))) {
  console.warn(`line ${line}: ${message}`)
}
```

`format` は、ファイルを[標準の書き方](./docs/spec/ja/layia.md#標準の書き方)に整えます。ブロックごとに 2 つの空白で字下げし、文字列を `"` で囲む書き方です。内容とコメントは変わりません。

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { format } from 'layia'

writeFileSync('aquarium.layia', format(readFileSync('aquarium.layia', 'utf8')))
```

`draw` は地図を SVG で描きます。階ごとに 1 枚ずつ返ります。

```ts
import { draw } from 'layia'

for (const { label, svg } of draw(readFileSync('aquarium.layia', 'utf8'))) {
  writeFileSync(`aquarium-${label}.svg`, svg)
}
```

地図を自分で描くときは、`toPathData` を使えます。部屋や、階の `outlines` の形を、SVG の `path` 要素の `d` 属性に書く文字列で返します。`add` と `cut` は計算済みです。

```ts
import { toPathData } from 'layia'

for (const room of building.floors[0].rooms) {
  console.log(`<path fill-rule="evenodd" d="${toPathData(room)}"/>`)
}
```

階や CSS を別のファイルに分けたときは、`listFiles` がこれらのファイルのパスをすべて返します。読み込んだテキストを `parse`、`check`、`draw` に渡してください。

```ts
import { listFiles } from 'layia'

const folder = new URL('./maps/', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, folder), 'utf8')

const source = read('museum.layia')
const files = new Map(listFiles(source).map((path) => [path, read(path)]))

parse(source, files)
```

### ほかの人が書いた地図

信頼できない人の地図を扱うときは、次の 3 つに気を付けてください。

- 図は `<img>` 要素で表示する。SVG には地図の CSS がそのまま入ります。CSS からは、ネットワーク上のファイルを読み込んだり、地図のまわりのページの見た目を変えたりできますが、`<img>` 要素の中ではブラウザーがどちらも防ぎます。
- `style from "../map.css"` のように `..` で始まるパスは読み込まない。地図のあるフォルダーの外を指しています。
- ブラウザーで読むときは、[Web Worker](https://developer.mozilla.org/ja/docs/Web/API/Web_Workers_API) の中で読む。わざと時間がかかるように作られたファイルでは、エラーになるまでに数秒かかることがあります。Web Worker の中なら、その間もページは固まりません。

### ほかの言語から使う

[`@layia/wasm`](./packages/wasm/README.ja.md) に、同じパーサーの WebAssembly 版が入っています。Go、Python、Rust、JavaScript での例があります。

## ほかのツールで使う

| パッケージ | 用途 |
| --- | --- |
| [`@layia/language-server`](./packages/language-server/README.ja.md) | エラーの表示、整形、補完などを、Language Server Protocol に対応したエディターで使う |
| [`@layia/eslint-plugin`](./packages/eslint-plugin/README.ja.md) | `.layia` ファイルの間違いを ESLint で見つける。JavaScript から import した地図は Oxlint でも調べられる |
| [`@layia/prettier-plugin`](./packages/prettier-plugin/README.ja.md) | Prettier で地図を整形する |
| [`@layia/wasm`](./packages/wasm/README.ja.md) | Go、Python、Rust などから地図を読む |
| [`@layia/vite-plugin`](./packages/vite-plugin/README.ja.md) | Vite、Rollup、Rolldown で地図を import する |
| [`@layia/remark-plugin`](./packages/remark-plugin/README.ja.md) | Markdown と MDX の `layia` のコードブロックにある地図を remark で描く。Docusaurus や Astro で使える |
| [`@layia/markdown-it-plugin`](./packages/markdown-it-plugin/README.ja.md) | Markdown の `layia` のコードブロックにある地図を markdown-it で描く。VitePress で使える |
| [`@layia/shiki`](./packages/shiki/README.ja.md) | Web サイトのコードを [Shiki](https://shiki.style) で色分けする |

どのパッケージも、`layia` と同じバージョンで公開します。ESLint、Prettier、Vite、remark、markdown-it のプラグインには、同じバージョンの `layia` が必要です。見つかる間違いや図が、コマンドラインの結果と食い違わないようにするためです。更新するときは、`layia` と一緒に上げてください。Renovate や Dependabot で更新しているなら、`layia` と `@layia/*` を 1 つのグループにまとめます。

## 開発に参加する

貢献を歓迎します。手順と決まりは [CONTRIBUTING.ja.md](./CONTRIBUTING.ja.md) にあります。

<a id="license"></a>

## ライセンス

次の 2 つのライセンスのうち、どちらかを選んで使えます。

- [BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE)
- [Apache License, Version 2.0](./LICENSE-APACHE)

npm パッケージには、MoonBit の標準ライブラリをコンパイルしたコードも入っています。このライブラリのライセンスは Apache License, Version 2.0 です。ライセンス文と著作権の表示は、[THIRD-PARTY-LICENSES.txt](./THIRD-PARTY-LICENSES.txt) にあります。

[`docs/assets/`](./docs/assets) のロゴとアイコンは、この 2 つのライセンスの対象外です。Layia を紹介するときや、`.layia` ファイルのアイコンのように Layia への対応を示すときは、改変せずに使えます。それ以外の使い方には許可が要ります。詳しくは [LICENSE-ASSETS](./LICENSE-ASSETS) を見てください。
