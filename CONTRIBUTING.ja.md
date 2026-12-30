# 開発に参加する

[English](CONTRIBUTING.md) | **日本語**

Layia の改善に関心を持ってくださり、ありがとうございます。このガイドでは、開発の準備のしかたと、プロジェクトの構成を説明します。分かりにくいところがあれば、Issue で気軽に質問してください。

## 準備

Node.js は、22 系なら 22.18 以上、24 系なら 24.11 以上を使います。パーサーは [MoonBit](https://www.moonbitlang.com) で書いているので、[MoonBit のツール](https://www.moonbitlang.com/download)もインストールしてください。CI が使うバージョンは `scripts/install-moonbit.sh` にあります。

次のコマンドで依存パッケージをインストールします。

```sh
pnpm install
```

パッケージマネージャーが作るロックファイルもコミットしてください。CI は、ロックファイルを見てインストールの方法を選びます。Dependabot は、依存パッケージと GitHub Actions の更新を、それぞれ週に 1 回の PR にまとめます。TypeScript と `@types/node` のメジャーバージョンは、手動で確認して上げます。サポートしているメジャーバージョンの中の更新は、Dependabot が提案します。どちらかのメジャーバージョンを手動で上げるときは、`.github/dependabot.yml` の対応する ignore の範囲も変えてください。MoonBit は Dependabot の対象外です。バージョンを上げるときは、`scripts/install-moonbit.sh` のバージョンとチェックサムを書き換えます。

## プロジェクトの構成

1 つのパーサーを、JavaScript と WebAssembly の 2 つの形で公開します。

| フォルダー | 内容 |
| --- | --- |
| `packages/core/src/` | MoonBit で書いたパーサー |
| `packages/core/src/plain/` | 2 つのビルドに共通する、結果の形 |
| `packages/core/src/js/`、`packages/core/src/wasm/` | JavaScript 版と WebAssembly 版がエクスポートする関数 |
| `packages/core/src/editor/` | 補完など、入力の途中でエディターが使う処理 (MoonBit)。言語サーバーと拡張が、JavaScript にコンパイルしたものを使う |
| `packages/eslint-plugin/` | ESLint と Oxlint のプラグイン |
| `packages/language-server/` | 言語サーバー。処理は拡張機能とも共有する |
| `packages/layia/` | TypeScript で書いた、`layia` パッケージのエントリーポイント、型、コマンドライン |
| `packages/markdown-it-plugin/` | markdown-it のプラグイン |
| `packages/prettier-plugin/` | Prettier のプラグイン |
| `packages/remark-plugin/` | remark のプラグインと、2 つの Markdown のプラグインに共通の描画 |
| `packages/shiki/` | 拡張機能の文法から作る、Shiki 用の言語の定義 |
| `packages/skills/` | コーディングエージェント用の skill。skills CLI がこのリポジトリから直接入れる。npm には公開しない |
| `packages/tree-sitter/` | Tree-sitter の文法と、エディター用のクエリ。npm には公開しない |
| `packages/vite-plugin/` | Vite のプラグイン |
| `packages/vscode/` | Visual Studio Code の拡張機能。`packages/layia/` と `packages/language-server/` のコードを使う |
| `packages/wasm/` | `@layia/wasm` パッケージの package.json と README |
| `packages/website/` | 説明の文書とプレイグラウンドの Web サイト。ページはこのリポジトリの文書から作る。npm には公開しない |
| `docs/spec/`、`docs/rfcs/` | 形式の仕様と、形式を変える提案 |
| `docs/base/` | 英語と日本語のすべての文書の元になるファイル |
| `autoload/`、`doc/`、`ftplugin/`、`lua/`、`plugin/`、`syntax/` | コマンドラインを呼び出す、Vim と Neovim のプラグイン。プラグイン管理ツールが直下から探すので、この場所に置く |
| `tests/` | 形式の適合テスト |
| `examples/` | 地図の例。README、サイト、プレイグラウンドに使う |
| `docs/assets/` | ロゴとアイコン。PNG は SVG から作ったもの |

型は手で書いているので、結果の形を変えるときは `src/plain/` と、`packages/layia/src/building.ts` か `packages/layia/src/warning.ts` の両方を直してください。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `pnpm run build` | すべての npm パッケージをそれぞれのフォルダーに、Visual Studio Code の拡張機能を `packages/vscode/build/` に、Web サイトを `packages/website/dist/` に作る |
| `pnpm run package:check` | npm パッケージと拡張機能に必要なファイルがそろうか、README にリンク切れがないか、コマンドラインが起動するか、`THIRD-PARTY-LICENSES.txt` が最新かを確かめる |
| `pnpm run licenses:build` | `THIRD-PARTY-LICENSES.txt` を作り直す。MoonBit を更新したときに要る |
| `pnpm run build:moonbit` | MoonBit のコードを JavaScript と WebAssembly にコンパイルするだけで、`_build/` に出力する |
| `pnpm run test` | MoonBit のコードをコンパイルし、テストを 1 回実行する (`pnpm run test:watch` なら vitest を実行し続ける。コンパイルはし直さない) |
| `pnpm run test:coverage` | テストを実行し、カバレッジのレポートを出す |
| `pnpm run test:tree-sitter` | Tree-sitter のパーサーを `grammar.js` から作り直し、変わっていたら失敗する。続けて文法のテストを実行する。C のコンパイラーが要る |
| `pnpm run typecheck` | `moon check` と `tsc --noEmit` で型を検査する |
| `pnpm run format` | コードを整形して書き込む (`moon fmt` と Biome) |
| `pnpm run format:check` | 書き込まずに整形を検査する (`moon fmt` と Biome) |
| `pnpm run lint` | 書き込まずに TypeScript の lint を実行する (Biome) |
| `pnpm run lint:fix` | TypeScript の lint を実行し、修正を書き込む (Biome) |
| `pnpm run check` | lint、整形、import の整理を実行し、修正を書き込む (`moon fmt` と Biome) |
| `pnpm run ci` | 同じ検査を、書き込まずに実行する。CI が使う |
| `pnpm run docs:build` | `docs/base/` から英語と日本語の文書を作る (kiritan) |
| `pnpm run docs:check` | 文書が `docs/base/` と一致し、両方の言語がそろっているかを検査する (kiritan) |

PR を出す前に、次の検査がすべて通ることを確かめてください。

```sh
pnpm run ci && pnpm run typecheck && pnpm run test && pnpm run build && pnpm run package:check && pnpm run docs:check
```

## 書き方の決まり

- **MoonBit のコードは `moon fmt` で整形します。** `moon check` の警告も残さないでください。
- **TypeScript の整形と lint には Biome を使います** (`biome.json`)。シングルクォート、セミコロンなし、末尾のカンマあり、1 行 100 文字までです。コミットの前に `pnpm run check` を実行すれば、すべて自動でそろいます。
- **TypeScript のコードのテストはコードの隣に置きます。** ファイル名は `*.test.js` とし、vitest で実行します。型のない JavaScript で書きます。`conformance.test.ts` だけは、`building.ts` の型をパーサーが返す値と照らし合わせるため、TypeScript で書きます。形式そのもののテストは、[`tests/`](./tests) に入力と期待する結果の組で置きます。JavaScript 版と WebAssembly 版の両方で実行します。ほかのパーサーでも使えます。詳しくは[仕様](./docs/spec/ja/layia.md#適合テスト)にあります。
- **コードのコメントは英語で**、短く書きます。
- **型だけの import には `import type` を使います** (`verbatimModuleSyntax` を有効にしています)。

## 文書

README、このガイド、[仕様](./docs/spec/ja/layia.md)、RFC には、英語版と日本語版があります。2 つの内容が食い違うときは、英語版が正しいものとします。

どちらも、`docs/base/` にある 1 つのファイルから [kiritan](https://github.com/otnc/kiritan) で作っています。`docs/base/` のファイルを編集して `pnpm run docs:build` を実行し、作られたファイルと一緒にコミットしてください。`README.md` や `README.ja.md` のような作られたファイルを直接編集すると、次に文書を作ったときに変更が消えます。

片方の言語が書けなくても、PR を出してかまいません。そのことを PR に書いてください。もう片方は、マージの前にメンテナーが書きます。`pnpm run docs:check` は、文書に片方の言語がまったくなければ失敗しますが、1 つの章だけ訳が抜けていたり古かったりしても検出しません。

## プルリクエスト

1 つの PR では 1 つのことだけを変え、新しい動作にはテストを足してください。

文法やエラーなど、Layia の形式そのものを変えるときは、RFC を出します。RFC が要る場合と提案のしかたは、[RFC 0001](./docs/rfcs/ja/0001-rfc-process.md) にあります。バージョン 1.0.0 からは、正しいファイルが使えなくなる変更はできません。[非推奨にして削除する手順](./docs/spec/ja/layia.md#形式の変更)は、仕様で定めています。形式を変えるときは、`packages/skills/` の skill も直します。その中の地図はテストで検査しています。

初めて PR を出すと、[ライセンスの条件](./.github/license-agreement.md)への同意を求めるコメントが付きます。リンクから GitHub でログインし、同意してください。メンテナーも対象です。文面が変わらない限り、同意は 1 回で済みます。仕組みは [funmary-app/license-agreement](https://github.com/funmary-app/license-agreement) にあります。

## リリース (メンテナー向け)

`main` で `release` ワークフローを実行します。上げ方 (`patch`、`minor`、`major`、`prerelease`) か、`1.2.0` や `v1.2.0-rc.0` のようなバージョンを指定します。`minor` と `preid=rc` を指定すると、次のマイナーバージョンのプレリリースが `rc.0` から始まります。`1.2.0-rc` のように番号を省くと、その系列の次の番号になります。

ワークフローは、選んだバージョンを検査してビルドし、バージョンのコミットとタグを一緒に push します。そのあと trusted publishing で、拡張機能を除く `packages/` のパッケージをすべて npm に公開し、GitHub Release を作り、最後に拡張機能を Visual Studio Marketplace と Open VSX に公開します。GitHub Release には `layia.wasm`、`THIRD-PARTY-LICENSES.txt`、`layia-<バージョン>.vsix` を添付します。バージョンはどれも `packages/layia/package.json` のものです。Vim と Neovim のプラグインは、プラグイン管理ツールがこのリポジトリから直接入れるので、リリースの作業は要りません。trusted publisher は、npmjs.com の **Settings → Publishing access → Trusted publishers → GitHub** でパッケージごとに設定します。ワークフローのファイルには `release.yml` を指定し、最初は許可されていない `npm publish` を許可してください。新しい trusted publisher は、2 日以内に一度も公開しないと失効します。

拡張機能の公開に使うトークンは、secret の `VSIX_KEY` (Visual Studio Marketplace) と `OVSX_KEY` (Open VSX) に置きます。トークンがなければ、ワークフローは trusted publishing で公開します。この場合は、先に公開先での設定が必要です。`1.0.0-rc.0` のようなプレリリースのバージョンはどちらの公開先も受け付けないので、拡張機能は GitHub Release に添付するだけです。

バージョンのコミットとタグは、GitHub App が push します。PR を通さずに `main` へ push できるのは、この App だけです。App の Client ID は変数 `RELEASE_APP_CLIENT_ID` に、秘密鍵は secret の `RELEASE_APP_PRIVATE_KEY` に置きます。

タグを push したあとで止まった処理を再開するには、最新のタグのバージョンを指定して、もう一度ワークフローを実行します。プレリリースなら番号まで指定してください。ワークフローはタグの付いたコミットを使い、そのバージョンを公開済みのパッケージと公開先は飛ばし、すでにある GitHub Release は変えません。npm の dist-tag は、安定版なら `latest`、プレリリースならその識別子になります。変えたいときは `dist_tag` を指定します。

## ライセンス

貢献したコードや文書は、[BSD 3-Clause License](./LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](./LICENSE-APACHE) の両方で提供することに同意したものとします。利用者は、どちらか一方を選んで使えます。ただし、ロゴとアイコンへの変更には [LICENSE-ASSETS](./LICENSE-ASSETS) の条件を適用します。
