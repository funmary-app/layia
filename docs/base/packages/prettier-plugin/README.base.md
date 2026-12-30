:::kiritan{locale=en}
# @layia/prettier-plugin

Format maps of buildings in the [Layia](https://github.com/funmary-app/layia) format with [Prettier](https://prettier.io), also in `layia` code blocks in Markdown.

```sh
npm install --save-dev prettier @layia/prettier-plugin
```

Name the plugin in the configuration of Prettier:
:::
:::kiritan{locale=ja}
# @layia/prettier-plugin

[Layia](https://github.com/funmary-app/layia) の形式で書いた建物の地図を、[Prettier](https://prettier.io) で整形します。Markdown の `layia` のコードブロックも整形します。

```sh
npm install --save-dev prettier @layia/prettier-plugin
```

Prettier の設定に、プラグインの名前を書きます。
:::

```json
{ "plugins": ["@layia/prettier-plugin"] }
```

:::kiritan{locale=en}
The result is the same as that of `layia format`. Layia has one [canonical style](https://github.com/funmary-app/layia/blob/main/docs/spec/en/layia.md#canonical-style), so only `endOfLine` has an effect, and options such as `tabWidth`, `useTabs`, and `singleQuote` have none. The CSS in `style { }` stays as it is. There is no comment that keeps a part of a file from being formatted. To leave out whole files, use `.prettierignore`.
:::
:::kiritan{locale=ja}
結果は `layia format` と同じです。Layia には[標準の書き方](https://github.com/funmary-app/layia/blob/main/docs/spec/ja/layia.md#標準の書き方)が 1 つだけあるので、`tabWidth`、`useTabs`、`singleQuote` などのオプションを変えても結果は変わりません。使えるのは `endOfLine` だけです。`style { }` の中の CSS はそのまま残します。ファイルの一部だけを整形しないようにするコメントはありません。ファイルごと除くときは、`.prettierignore` を使ってください。
:::

:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
