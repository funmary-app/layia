<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/vite-plugin

**English** | [日本語](README.ja.md)

[![npm](https://img.shields.io/npm/v/@layia/vite-plugin)](https://www.npmjs.com/package/@layia/vite-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Import maps of buildings in the [Layia](https://github.com/funmary-app/layia) format. The files are read during the build, so the parser is not part of your website. Rollup and Rolldown can use the plugin as well.

```sh
npm install --save-dev layia @layia/vite-plugin
```

```js
// vite.config.js
import layia from '@layia/vite-plugin'

export default { plugins: [layia()] }
```

## Imports

```ts
import building from './museum.layia'
import drawings from './museum.layia?svg'

building.floors[0].rooms[0].name // 'Lobby'
drawings[0].svg // '<svg ...'
```

The first import returns the result of `parse`, and the one with `?svg` that of `draw`, which has one SVG for each floor. The files of floors and the CSS files that the map names are read too. During development, a change to any of them updates the page.

> [!WARNING]
> The SVG contains the CSS of the map as it is. Show maps from people you do not trust in an `<img>` element.

For TypeScript, add the types of these imports to `compilerOptions` in `tsconfig.json`:

```json
{ "types": ["@layia/vite-plugin/client"] }
```

## Errors and warnings

A mistake in a map stops the build and names the file and the line. A warning, for example about rooms that overlap, is only printed. `layia({ denyWarnings: true })` stops the build for warnings too.

## Importing something else

`transform` turns the building into what the import returns. Use it to send less data to the browser:

```js
layia({
  transform: (building, { path }) =>
    building.floors.map(({ label, rooms }) => ({ label, names: rooms.map(({ name }) => name) })),
})
```

The result can contain plain objects, arrays, maps, strings, numbers, booleans, `null`, and `undefined`. It replaces the first import only, so `?svg` still returns the drawings. Declare the type of `*.layia` yourself instead of using `@layia/vite-plugin/client`.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
