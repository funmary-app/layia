# @layia/markdown

Draw maps of buildings in the [Layia](https://github.com/funmary-app/layia) format in Markdown. A `layia` code block becomes the map itself. There are plugins for [remark](https://github.com/remarkjs/remark), which Astro, Docusaurus, and MDX use, and for [markdown-it](https://github.com/markdown-it/markdown-it), which VitePress uses.

```sh
npm install @layia/markdown
```

````markdown
```layia
building: "Museum"

floor 1 [Entrance] {
  [Lobby] at 0,0 8x6 { door at 4,6 }
}
```
````

## remark

The plugin goes before `remark-rehype`. Tools that contain remark have an option for more plugins, such as `remarkPlugins` in Docusaurus.

```js
import remarkLayia from '@layia/markdown/remark'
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

## markdown-it

**English** | [日本語](README.ja.md)

In VitePress, the plugin goes into `markdown.config`:

```js
// .vitepress/config.js
import markdownItLayia from '@layia/markdown/markdown-it'

export default {
  markdown: { config: (md) => md.use(markdownItLayia) },
}
```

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
