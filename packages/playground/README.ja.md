[English](README.md) | **日本語**

# Layia プレイグラウンド

建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) を試すための Web サイトです。地図を書くと、図、エラー、警告がすぐに表示されます。テキストの整形、図のダウンロード、地図へのリンクのコピーもできます。

## 起動

まだ公開していないので、手元で動かします。[MoonBit](https://www.moonbitlang.com/download/) と [pnpm](https://pnpm.io) を入れてから、リポジトリの一番上のフォルダーで次のコマンドを実行してください。

```sh
pnpm install
pnpm run build
pnpm --filter @layia/playground run dev
```

ビルドの結果は `dist/` にできます。静的なファイルだけなので、Web サイトのどのフォルダーに置いても動きます。

## プライバシーと安全

- 地図をサーバーに送りません。ビルドしたものでは、ほかのサーバーへの通信を Content Security Policy で止めています。
- リンクの `#` より後ろには、地図のテキスト全体が入ります。この部分をブラウザーがサーバーに送ることはありませんが、リンクを知っている人は誰でも地図を読めます。
- 知らない人のリンクには、どんな地図が入っているか分かりません。そのため、パーサーは Worker で動かし、10 秒たっても終わらなければ作り直します。図は `<img>` で表示するので、図の中の CSS がページの見た目を変えることはありません。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
