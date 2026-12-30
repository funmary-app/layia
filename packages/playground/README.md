**English** | [日本語](README.ja.md)

# Layia playground

A website for trying [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps. It shows the drawing, the errors, and the warnings while you write a map, and it can format the text, download the drawing, and copy a link to the map.

## Start

It is not on the web yet. To use it on your computer, run these commands in the root of the repository, which needs [MoonBit](https://www.moonbitlang.com/download/) and [pnpm](https://pnpm.io):

```sh
pnpm install
pnpm run build
pnpm --filter @layia/playground run dev
```

The build is in `dist/`. It only has static files and works in any folder of a website.

## Privacy and safety

- The page sends the maps to no server. In the build, a content security policy stops it from contacting other servers.
- A link contains the whole text of the map in its fragment, the part after `#`, which browsers do not send to the server. Everyone who has the link can read the map.
- A link from a stranger can contain any map. The parser runs in a worker, which is replaced after ten seconds without an answer, and the drawing is in an `<img>` element, where its CSS cannot change the page.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
