# @layia/shiki

**English** | [日本語](README.ja.md)

Highlight maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [Shiki](https://shiki.style). Astro, VitePress, and many other tools use Shiki for the code on a website.

```sh
npm install @layia/shiki
```

The package contains the language. Load `css` with it, because a map can contain CSS:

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

Tools that contain Shiki have an option for more languages. In Astro, it is `markdown.shikiConfig.langs`, and in VitePress `markdown.languages`. After that, code blocks with the language `layia` have colors.

It is the TextMate grammar of the extension for Visual Studio Code. To show the map itself and not its text, use [`draw`](https://github.com/funmary-app/layia#readme).

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
