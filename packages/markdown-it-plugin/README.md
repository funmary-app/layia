<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/markdown-it-plugin

**English** | [日本語](README.ja.md)

[![npm](https://img.shields.io/npm/v/@layia/markdown-it-plugin)](https://www.npmjs.com/package/@layia/markdown-it-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Draw maps of buildings in the [Layia](https://github.com/funmary-app/layia) format in Markdown with [markdown-it](https://github.com/markdown-it/markdown-it), which VitePress uses.

```sh
npm install layia @layia/markdown-it-plugin
```

A code block with the language `layia` becomes the map itself:

````markdown
```layia
building: "Museum"

floor 1 [Entrance] {
  [Lobby] at 0,0 8x6 { door at 4,6 }
}
```
````

## Setup

Add the plugin to markdown-it:

```js
import markdownItLayia from '@layia/markdown-it-plugin'
import markdownIt from 'markdown-it'

const html = markdownIt().use(markdownItLayia).render(text)
```

In VitePress, it goes into `markdown.config`:

```js
// .vitepress/config.js
import markdownItLayia from '@layia/markdown-it-plugin'

export default {
  markdown: { config: (md) => md.use(markdownItLayia) },
}
```

For Docusaurus, Astro, and MDX, there is [`@layia/remark-plugin`](https://github.com/funmary-app/layia/blob/main/packages/remark-plugin/README.md).

## Code blocks

- A building becomes one image for each floor, with the name of the floor below if there are several. `floor=2` after the language draws only the floor with the label `2`.
- A block can also contain only rooms, without a `floor` around them.
- The text for people who cannot see the map consists of the names of the building and the floor, or of the rooms if there is no floor. `alt="The way to the library"` replaces it.
- `code` after the language leaves the block as code.
- Paths in a map, as in `floor 1 from "1.layia"`, start from the folder of the page. Outside of VitePress, give the path of the page to `render` as `{ path }`, or they start from the current folder.

A mistake in a map stops the build and names its line in the Markdown file. Warnings do not stop it.

## Styles

The maps are `<img>` elements, so the CSS in a map cannot change the page, and the CSS of the page cannot change a map. Write the colors in the map, for example in a file that all maps share with `style from "map.css"`. `@media (prefers-color-scheme: dark)` works there for a dark theme. The images are in a `<div class="layia">` with one `<figure>` for each floor, which the page can style.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
