<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

:::kiritan{locale=en}
# The website of Layia
:::
:::kiritan{locale=ja}
# Layia の Web サイト
:::

::kiritan{switcher}

:::kiritan{locale=en}
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)
:::
:::kiritan{locale=ja}
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)
:::

:::kiritan{locale=en}
[layia.funmary.app](https://layia.funmary.app) has the documentation of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, and a [playground](https://layia.funmary.app/playground/) to try it. The playground shows the drawing, the errors, and the warnings while you write a map, and it can format the text, download the drawing, and copy a link to the map.
:::
:::kiritan{locale=ja}
[layia.funmary.app](https://layia.funmary.app/ja/) は、建物の地図をテキストで書く形式 [Layia](https://github.com/funmary-app/layia) の Web サイトです。説明の文書と、形式を試せる[プレイグラウンド](https://layia.funmary.app/ja/playground/)があります。プレイグラウンドで地図を書くと、図、エラー、警告がすぐに表示されます。テキストの整形、図のダウンロード、地図へのリンクのコピーもできます。
:::

:::kiritan{locale=en}
## Start

To run it on your computer, use these commands in the root of the repository, which needs [MoonBit](https://www.moonbitlang.com/download/) and [pnpm](https://pnpm.io):
:::
:::kiritan{locale=ja}
## 起動

手元で動かすときは、[MoonBit](https://www.moonbitlang.com/download/) と [pnpm](https://pnpm.io) を入れて、リポジトリの直下で次のコマンドを実行します。
:::

```sh
pnpm install
pnpm run build
pnpm --filter @layia/website run dev
```

:::kiritan{locale=en}
The build is in `dist/`. It is made with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build), and only has static files.

## Pages

The pages are made from the documents of the repository during the build, so there is no text to edit here: the README, the specification, the RFCs, and the READMEs of the packages. `src/docs/pages.ts` decides which document becomes which page. The build stops if a document links to a file that does not exist.

## Publishing

The website is a Worker on Cloudflare without code of its own, which `cloudflare.config.ts` describes. After every change on `main`, [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) builds it with `scripts/build-website.sh` and publishes it. To publish it from your computer, sign in with `cf auth login`, build it, and run `pnpm --filter @layia/website run deploy`.

## Privacy and safety

- The playground sends the maps to no server. A content security policy, which is in `public/_headers`, stops the page from contacting other servers and from running other scripts.
- A link contains the whole text of the map in its fragment, the part after `#`, which browsers do not send to the server. Everyone who has the link can read the map.
- A link from a stranger can contain any map. The parser runs in a worker, which is replaced after ten seconds without an answer, and the drawing is in an `<img>` element, where its CSS cannot change the page.
:::
:::kiritan{locale=ja}
ビルドの結果は `dist/` にできます。[Astro](https://astro.build) と [Starlight](https://starlight.astro.build) で作っていて、静的なファイルだけです。

## ページ

ページは、ビルドのときにリポジトリの文書 (README、仕様、RFC、各パッケージの README) から作ります。ここで直す文章はありません。どの文書がどのページになるかは `src/docs/pages.ts` で決めています。存在しないファイルへのリンクが文書にあると、ビルドは失敗します。

## 公開

サイトは、サーバー側のコードを持たない Cloudflare の Worker として公開します。設定は `cloudflare.config.ts` にあります。`main` が変わるたびに、[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) が `scripts/build-website.sh` でビルドして公開します。手元から公開するときは、`cf auth login` でログインし、ビルドしてから `pnpm --filter @layia/website run deploy` を実行します。

## プライバシーと安全

- プレイグラウンドは、地図をサーバーに送りません。ほかのサーバーとの通信と、サイトのもの以外のスクリプトは、`public/_headers` に書いた Content Security Policy で止めています。
- リンクの `#` より後ろには、地図のテキスト全体が入ります。この部分をブラウザーがサーバーに送ることはありませんが、リンクを知っている人は誰でも地図を読めます。
- 知らない人から受け取ったリンクには、どんな地図が入っているか分かりません。そのため、パーサーは Web Worker で動かし、10 秒たっても終わらなければ作り直します。図は `<img>` で表示するので、図の中の CSS がページの見た目を変えることはありません。
:::

:::kiritan{locale=en}
## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
:::
:::kiritan{locale=ja}
## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、好きなほうを選んで使えます。
:::
