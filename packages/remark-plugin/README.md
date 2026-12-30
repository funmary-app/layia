<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/remark-plugin

**English** | [日本語](README.ja.md)

[![npm](https://img.shields.io/npm/v/@layia/remark-plugin)](https://www.npmjs.com/package/@layia/remark-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Draw maps of buildings in the [Layia](https://github.com/funmary-app/layia) format in Markdown and MDX with [remark](https://github.com/remarkjs/remark).

```sh
npm install layia @layia/remark-plugin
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

Put the plugin before `remark-rehype`:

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

Docusaurus takes it in `remarkPlugins`. Astro 7 only uses remark with the `unified` processor, from the package `@astrojs/markdown-remark`:

```js
// astro.config.mjs
import { unified } from '@astrojs/markdown-remark'
import remarkLayia from '@layia/remark-plugin'

export default {
  markdown: { processor: unified({ remarkPlugins: [remarkLayia] }) },
}
```

For VitePress, there is [`@layia/markdown-it-plugin`](https://github.com/funmary-app/layia/blob/main/packages/markdown-it-plugin/README.md).

## Code blocks

- A building becomes one image for each floor, with the name of the floor below if there are several. `floor=2` after the language draws only the floor with the label `2`.
- A block can also contain only rooms, without a `floor` around them.
- The text for people who cannot see the map consists of the names of the building and the floor, or of the rooms if there is no floor. `alt="The way to the library"` replaces it.
- `code` after the language leaves the block as code.
- Paths in a map, as in `floor 1 from "1.layia"`, start from the folder of the page.

A mistake in a map stops the build and names its line in the Markdown file. Warnings do not stop it.

## Styles

The maps are `<img>` elements, so the CSS in a map cannot change the page, and the CSS of the page cannot change a map. Write the colors in the map, for example in a file that all maps share with `style from "map.css"`. `@media (prefers-color-scheme: dark)` works there for a dark theme. The images are in a `<div class="layia">` with one `<figure>` for each floor, which the page can style.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
