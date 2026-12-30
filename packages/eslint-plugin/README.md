<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/eslint-plugin

**English** | [日本語](README.ja.md)

[![npm](https://img.shields.io/npm/v/@layia/eslint-plugin)](https://www.npmjs.com/package/@layia/eslint-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Find mistakes in maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [ESLint](https://eslint.org) and [Oxlint](https://oxc.rs/docs/guide/usage/linter.html).

```sh
npm install --save-dev layia @layia/eslint-plugin
```

## ESLint

It needs ESLint 9 or later. The recommended configuration checks every `.layia` file:

```js
// eslint.config.js
import layia from '@layia/eslint-plugin'

export default [layia.configs.recommended]
```

It finds the same problems as `layia check`. A mistake that keeps the map from being read is a parsing error. Each warning is a rule with the [code of the warning](https://github.com/funmary-app/layia/blob/main/docs/spec/en/layia.md#warnings) as its name, such as `layia/rooms-overlap`, so the configuration can turn it off. To allow it for a single room, write `allow` in the map. ESLint comments such as `eslint-disable` have no effect in a map.

The file of a floor is checked as well. A mistake in it that only the whole building shows, such as `name-ja` for a floor without a name, appears in the file of the building, at the `floor` that names the file.

## Imports from JavaScript

`layia/valid-import` runs on JavaScript and TypeScript. It checks the maps that a file imports, for example with [`@layia/vite-plugin`](https://github.com/funmary-app/layia/tree/main/packages/vite-plugin#readme), and reports their problems at the `import`. Only relative paths such as `./map.layia` are checked.

```js
// eslint.config.js
import layia from '@layia/eslint-plugin'

export default [
  {
    files: ['**/*.js'],
    plugins: { layia },
    rules: { 'layia/valid-import': 'error' },
  },
]
```

## Oxlint

Oxlint [cannot lint files of other languages](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) with a plugin yet, so only `layia/valid-import` works there. A map that no file imports is not checked. Use ESLint or `layia check` for those.

```json
{
  "jsPlugins": [{ "name": "layia", "specifier": "@layia/eslint-plugin" }],
  "rules": { "layia/valid-import": "error" }
}
```

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
