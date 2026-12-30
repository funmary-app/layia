<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/remark-plugin

[English](README.md) | **日本語**

[![npm](https://img.shields.io/npm/v/@layia/remark-plugin)](https://www.npmjs.com/package/@layia/remark-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を、[remark](https://github.com/remarkjs/remark) で Markdown と MDX の中に描きます。

```sh
npm install layia @layia/remark-plugin
```

言語が `layia` のコードブロックが、図に変わります。

````markdown
```layia
building: "Museum"

floor 1 [Entrance] {
  [Lobby] at 0,0 8x6 { door at 4,6 }
}
```
````

## 設定

プラグインは `remark-rehype` より前に入れます。

```js
import remarkLayia from '@layia/remark-plugin'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'

const processor = unified()
  .use(remarkParse)
  .use(remarkLayia)
  .use(remarkRehype)
  .use(rehypeStringify)
```

Docusaurus では `remarkPlugins` に入れます。Astro 7 が remark を使うのは、`@astrojs/markdown-remark` パッケージの `unified` を指定したときだけです。

```js
// astro.config.mjs
import { unified } from '@astrojs/markdown-remark'
import remarkLayia from '@layia/remark-plugin'

export default {
  markdown: { processor: unified({ remarkPlugins: [remarkLayia] }) },
}
```

VitePress では [`@layia/markdown-it-plugin`](https://github.com/funmary-app/layia/blob/main/packages/markdown-it-plugin/README.ja.md) を使います。

## コードブロック

- 建物は、階ごとに 1 つの画像になります。階が 2 つ以上あるときは、画像の下に階の名前が付きます。言語の後ろに `floor=2` と書くと、ラベルが `2` の階だけを描きます。
- `floor` を書かずに、部屋だけを書くこともできます。
- 地図が見えない人のためのテキストは、建物と階の名前から作ります。`floor` がないときは、部屋の名前から作ります。`alt="図書館への行き方"` と書くと、そのテキストを使います。
- 言語の後ろに `code` と書くと、コードのまま残します。
- `floor 1 from "1.layia"` のようなパスは、ページのあるフォルダーを基準にします。

地図に間違いがあると、Markdown のファイルでの行番号を表示してビルドを止めます。警告では止まりません。

## スタイル

地図は `<img>` 要素なので、地図の CSS はページの見た目を変えず、ページの CSS も地図の見た目を変えません。色は地図に書きます。`style from "map.css"` と書けば、同じファイルをすべての地図で使えます。この CSS では `@media (prefers-color-scheme: dark)` が使えるので、ダークテーマの色も書けます。画像は `<div class="layia">` の中に、階ごとの `<figure>` として入ります。この部分の見た目は、ページの CSS で変えられます。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
