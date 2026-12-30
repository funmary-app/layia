<div align="center">
  <img src="https://raw.githubusercontent.com/funmary-app/layia/main/docs/assets/logo/png/logo-transparent.png" alt="Layia" width="280" />
</div>

# Layia

[English](README.md) | **日本語**

[![Visual Studio Marketplace](https://img.shields.io/badge/Visual%20Studio%20Marketplace-layia.layia-blue)](https://marketplace.visualstudio.com/items?itemName=layia.layia)
[![Open VSX](https://img.shields.io/open-vsx/v/layia/layia)](https://open-vsx.org/extension/layia/layia)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#ライセンス)

建物の地図をテキストで書きながら、隣で図を確かめられます。Visual Studio Code と、それを元にしたエディターで、地図のテキスト形式 [Layia](https://github.com/funmary-app/layia) を扱うための拡張機能です。

![左がテキストで書いた地図、右がそのプレビュー](https://raw.githubusercontent.com/funmary-app/layia/main/packages/vscode/images/preview.png)

## できること

- **プレビュー:** エディターの右上のアイコンか、`Ctrl+K V` (macOS では `Cmd+K V`) で開きます。書いている間も図が更新されます。部屋をクリックするとその行に移り、カーソルのある行の部屋は強調されます。拡大と縮小はホイールで、移動はドラッグでできます。
- **エラーと警告:** ほかの部屋と重なった部屋や、壁の上にない扉などに、書いている間に下線が付きます。
- **整形:** 「ドキュメントのフォーマット」で、標準の書き方に整えます。保存のたびに整えるには、`editor.formatOnSave` を有効にしてください。
- **CSS:** `style { }` の中の CSS でも、色の表示、入力候補、説明の表示が使えます。候補には、地図で使っている種類と ID、図の CSS 変数も出ます。地図が参照する CSS ファイルでも同じです。
- **そのほか:** 色付け (Markdown のコードブロックの中も)、入力候補、スニペット、階と部屋のアウトライン、ほかのファイルへのリンク、`.layia` ファイルのアイコンがあります。

パーサーは拡張機能に入っているので、ほかに入れるものはありません。[vscode.dev](https://vscode.dev) でも動きます。

階ごとにファイルを分けた建物にも対応しています。階のファイルのプレビューには、建物のスタイルが使われます。

## はじめての地図

次の内容を `library.layia` という名前で保存し、プレビューを開いてください。

```text
floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { door at 6,8 }
  [Main entrance] at 6,8 .entrance
}

style {
  .hall { fill: #dcebf5 }
}
```

ファイルに書けるものは、すべて[仕様](https://github.com/funmary-app/layia/blob/main/docs/spec/ja/layia.md)にあります。Vim、Neovim、コマンドラインでの使い方は、[Layia の README](https://github.com/funmary-app/layia/blob/main/README.ja.md) を見てください。

## 質問と不具合

[GitHub の Issue](https://github.com/funmary-app/layia/issues) に書いてください。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、どちらかを選んで使えます。アイコンの使い方は、[LICENSE-ASSETS](https://github.com/funmary-app/layia/blob/main/LICENSE-ASSETS) で定めています。
