<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# Layia の Web サイト

[English](README.md) | **日本語**

[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

[layia.funmary.app](https://layia.funmary.app/ja/) は、建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) の Web サイトです。説明の文書と、形式を試せる[プレイグラウンド](https://layia.funmary.app/ja/playground/)があります。プレイグラウンドで地図を書くと、図、エラー、警告がすぐに表示されます。テキストの整形、図のダウンロード、地図へのリンクのコピーもできます。

## 起動

手元で動かすときは、[MoonBit](https://www.moonbitlang.com/download/) と [pnpm](https://pnpm.io) を入れて、リポジトリの直下で次のコマンドを実行します。

```sh
pnpm install
pnpm run build
pnpm --filter @layia/website run dev
```

ビルドの結果は `dist/` にできます。[Astro](https://astro.build) と [Starlight](https://starlight.astro.build) で作っていて、静的なファイルだけです。

## ページ

ページは、ビルドのときにリポジトリの文書 (README、仕様、RFC、各パッケージの README) から作ります。ここで直す文章はありません。どの文書がどのページになるかは `src/docs/pages.ts` で決めています。存在しないファイルへのリンクが文書にあると、ビルドは失敗します。

## 公開

サイトは、サーバー側のコードを持たない Cloudflare の Worker として公開します。設定は `cloudflare.config.ts` にあります。`main` が変わるたびに、[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) が `scripts/build-website.sh` でビルドして公開します。手元から公開するときは、`cf auth login` でログインし、ビルドしてから `pnpm --filter @layia/website run deploy` を実行します。

## プライバシーと安全

- プレイグラウンドは、地図をサーバーに送りません。ほかのサーバーとの通信と、サイトのもの以外のスクリプトは、`public/_headers` に書いた Content Security Policy で止めています。
- リンクの `#` より後ろには、地図のテキスト全体が入ります。この部分をブラウザーがサーバーに送ることはありませんが、リンクを知っている人は誰でも地図を読めます。
- 知らない人から受け取ったリンクには、どんな地図が入っているか分かりません。そのため、パーサーは Web Worker で動かし、10 秒たっても終わらなければ作り直します。図は `<img>` で表示するので、図の中の CSS がページの見た目を変えることはありません。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
