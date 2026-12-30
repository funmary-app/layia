<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# @layia/prettier-plugin

**English** | [日本語](README.ja.md)

[![npm](https://img.shields.io/npm/v/@layia/prettier-plugin)](https://www.npmjs.com/package/@layia/prettier-plugin)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

Format maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [Prettier](https://prettier.io), also in `layia` code blocks in Markdown.

```sh
npm install --save-dev prettier layia @layia/prettier-plugin
```

Name the plugin in the configuration of Prettier:

```json
{ "plugins": ["@layia/prettier-plugin"] }
```

The result is the same as that of `layia format`. Layia has one [canonical style](https://github.com/funmary-app/layia/blob/main/docs/spec/en/layia.md#canonical-style), so only `endOfLine` has an effect, and options such as `tabWidth`, `useTabs`, and `singleQuote` have none. The CSS in `style { }` stays as it is. There is no comment that keeps a part of a file from being formatted. To leave out whole files, use `.prettierignore`.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
