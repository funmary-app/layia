<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/markdown-it-plugin

::kiritan{switcher}

:::kiritan{locale=en}
[![npm](https://img.shields.io/npm/v/@layia/markdown-it-plugin)](https://www.npmjs.com/package/@layia/markdown-it-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![npm](https://img.shields.io/npm/v/@layia/markdown-it-plugin)](https://www.npmjs.com/package/@layia/markdown-it-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
Draw maps of buildings in the [Layia](https://github.com/funmary-app/layia) format in Markdown with [markdown-it](https://github.com/markdown-it/markdown-it), which VitePress uses.

```sh
npm install layia @layia/markdown-it-plugin
```

A code block with the language `layia` becomes the map itself:
:::
:::kiritan{locale=ja}
[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を、[markdown-it](https://github.com/markdown-it/markdown-it) で Markdown の中に描きます。VitePress でも使えます。

```sh
npm install layia @layia/markdown-it-plugin
```

言語が `layia` のコードブロックが、図に変わります。
:::

````markdown
```layia
building: "Museum"

floor 1 [Entrance] {
  [Lobby] at 0,0 8x6 { door at 4,6 }
}
```
````

:::kiritan{locale=en}
## Setup

Add the plugin to markdown-it:
:::
:::kiritan{locale=ja}
## 設定

markdown-it にプラグインを足します。
:::

```js
import markdownItLayia from '@layia/markdown-it-plugin'
import markdownIt from 'markdown-it'

const html = markdownIt().use(markdownItLayia).render(text)
```

:::kiritan{locale=en}
In VitePress, it goes into `markdown.config`:
:::
:::kiritan{locale=ja}
VitePress では `markdown.config` に入れます。
:::

```js
// .vitepress/config.js
import markdownItLayia from '@layia/markdown-it-plugin'

export default {
  markdown: { config: (md) => md.use(markdownItLayia) },
}
```

:::kiritan{locale=en}
For Docusaurus, Astro, and MDX, there is [`@layia/remark-plugin`](https://github.com/funmary-app/layia/blob/main/packages/remark-plugin/README.md).
:::
:::kiritan{locale=ja}
Docusaurus、Astro、MDX では [`@layia/remark-plugin`](https://github.com/funmary-app/layia/blob/main/packages/remark-plugin/README.ja.md) を使います。
:::

:::kiritan{locale=en}
## Code blocks

- A building becomes one image for each floor, with the name of the floor below if there are several. `floor=2` after the language draws only the floor with the label `2`.
- A block can also contain only rooms, without a `floor` around them.
- The text for people who cannot see the map consists of the names of the building and the floor, or of the rooms if there is no floor. `alt="The way to the library"` replaces it.
- `code` after the language leaves the block as code.
- Paths in a map, as in `floor 1 from "1.layia"`, start from the folder of the page. Outside of VitePress, give the path of the page to `render` as `{ path }`, or they start from the current folder.

A mistake in a map stops the build and names its line in the Markdown file. Warnings do not stop it.
:::
:::kiritan{locale=ja}
## コードブロック

- 建物は、階ごとに 1 つの画像になります。階が 2 つ以上あるときは、画像の下に階の名前が付きます。言語の後ろに `floor=2` と書くと、ラベルが `2` の階だけを描きます。
- `floor` を書かずに、部屋だけを書くこともできます。
- 地図が見えない人のためのテキストは、建物と階の名前から作ります。`floor` がないときは、部屋の名前から作ります。`alt="図書館への行き方"` と書くと、そのテキストを使います。
- 言語の後ろに `code` と書くと、コードのまま残します。
- `floor 1 from "1.layia"` のようなパスは、ページのあるフォルダーを基準にします。VitePress 以外では、`render` に `{ path }` でページのパスを渡します。渡さないと、現在のフォルダーを基準にします。

地図に間違いがあると、Markdown のファイルでの行番号を表示してビルドを止めます。警告では止まりません。
:::

:::kiritan{locale=en}
## Styles

The maps are `<img>` elements, so the CSS in a map cannot change the page, and the CSS of the page cannot change a map. Write the colors in the map, for example in a file that all maps share with `style from "map.css"`. `@media (prefers-color-scheme: dark)` works there for a dark theme. The images are in a `<div class="layia">` with one `<figure>` for each floor, which the page can style.
:::
:::kiritan{locale=ja}
## スタイル

地図は `<img>` 要素なので、地図の CSS はページの見た目を変えず、ページの CSS も地図の見た目を変えません。色は地図に書きます。`style from "map.css"` と書けば、同じファイルをすべての地図で使えます。この CSS では `@media (prefers-color-scheme: dark)` が使えるので、ダークテーマの色も書けます。画像は `<div class="layia">` の中に、階ごとの `<figure>` として入ります。この部分の見た目は、ページの CSS で変えられます。
:::


:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
