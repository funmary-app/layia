:::kiritan{locale=en}
# @layia/shiki

Highlight maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [Shiki](https://shiki.style). Astro, VitePress, and many other tools use Shiki for the code on a website.

```sh
npm install @layia/shiki
```

The package contains the language. Load `css` with it, because a map can contain CSS:
:::
:::kiritan{locale=ja}
# @layia/shiki

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を、[Shiki](https://shiki.style) で色分けします。Astro や VitePress など、多くのツールが Web サイトのコードの色分けに Shiki を使っています。

```sh
npm install @layia/shiki
```

パッケージに入っているのは、言語の定義です。地図には CSS を書けるので、`css` も一緒に読み込みます。
:::

```js
import layia from '@layia/shiki'
import { createHighlighter } from 'shiki'

const highlighter = await createHighlighter({
  langs: ['css', layia],
  themes: ['github-light'],
})
const html = highlighter.codeToHtml('floor 1 { [Lobby] at 0,0 8x4 }', {
  lang: 'layia',
  theme: 'github-light',
})
```

:::kiritan{locale=en}
Tools that contain Shiki have an option for more languages. In Astro, it is `markdown.shikiConfig.langs`, and in VitePress `markdown.languages`. After that, code blocks with the language `layia` have colors.

It is the TextMate grammar of the extension for Visual Studio Code. To show the map itself and not its text, use [`draw`](https://github.com/funmary-app/layia#readme).
:::
:::kiritan{locale=ja}
Shiki を内蔵したツールには、言語を足す設定があります。Astro では `markdown.shikiConfig.langs`、VitePress では `markdown.languages` です。設定すると、言語が `layia` のコードブロックに色が付きます。

色分けの定義は、Visual Studio Code の拡張機能と同じ TextMate の文法です。テキストではなく地図の絵を表示するときは、[`draw`](https://github.com/funmary-app/layia/blob/main/README.ja.md) を使います。
:::


:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
