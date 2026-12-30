:::kiritan{locale=en}
# Layia playground

A website for trying [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps. It shows the drawing, the errors, and the warnings while you write a map, and it can format the text, download the drawing, and copy a link to the map.
:::
:::kiritan{locale=ja}
# Layia プレイグラウンド

建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) を試すための Web サイトです。地図を書くと、図、エラー、警告がすぐに表示されます。テキストの整形、図のダウンロード、地図へのリンクのコピーもできます。
:::

:::kiritan{locale=en}
## Start

It is not on the web yet. To use it on your computer, run these commands in the root of the repository, which needs [MoonBit](https://www.moonbitlang.com/download/) and [pnpm](https://pnpm.io):
:::
:::kiritan{locale=ja}
## 起動

まだ公開していないので、手元で動かします。[MoonBit](https://www.moonbitlang.com/download/) と [pnpm](https://pnpm.io) を入れてから、リポジトリの一番上のフォルダーで次のコマンドを実行してください。
:::

```sh
pnpm install
pnpm run build
pnpm --filter @layia/playground run dev
```

:::kiritan{locale=en}
The build is in `dist/`. It only has static files and works in any folder of a website.

## Privacy and safety

- The page sends the maps to no server. In the build, a content security policy stops it from contacting other servers.
- A link contains the whole text of the map in its fragment, the part after `#`, which browsers do not send to the server. Everyone who has the link can read the map.
- A link from a stranger can contain any map. The parser runs in a worker, which is replaced after ten seconds without an answer, and the drawing is in an `<img>` element, where its CSS cannot change the page.
:::
:::kiritan{locale=ja}
ビルドの結果は `dist/` にできます。静的なファイルだけなので、Web サイトのどのフォルダーに置いても動きます。

## プライバシーと安全

- 地図をサーバーに送りません。ビルドしたものでは、ほかのサーバーへの通信を Content Security Policy で止めています。
- リンクの `#` より後ろには、地図のテキスト全体が入ります。この部分をブラウザーがサーバーに送ることはありませんが、リンクを知っている人は誰でも地図を読めます。
- 知らない人のリンクには、どんな地図が入っているか分かりません。そのため、パーサーは Worker で動かし、10 秒たっても終わらなければ作り直します。図は `<img>` で表示するので、図の中の CSS がページの見た目を変えることはありません。
:::

:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
