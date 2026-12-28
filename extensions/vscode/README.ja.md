# Layia

[English](README.md) | **日本語**

建物の案内図をテキストで書きながら、隣で地図を確かめられます。Visual Studio Code と、それを元にしたエディターで、案内図のテキスト形式 [Layia](https://github.com/funmary-app/layia) を扱うための拡張機能です。

![左がテキストで書いた地図、右がそのプレビュー](https://raw.githubusercontent.com/funmary-app/layia/main/extensions/vscode/images/preview.png)

## できること

- **プレビュー:** エディターの右上のアイコンか、`Ctrl+K V` (macOS では `Cmd+K V`) で開きます。書いている間も地図が変わります。部屋をクリックするとその行に移り、カーソルのある行の部屋は強調されます。拡大と縮小はホイールで、移動はドラッグでできます。
- **エラーと警告:** ほかの部屋と重なった部屋や、壁の上にない扉などに、書いている間に下線が付きます。
- **整形:** 「ドキュメントのフォーマット」で、標準の書き方に整えます。保存のたびに整えるには、`editor.formatOnSave` を有効にしてください。
- **CSS:** `style { }` の中の CSS でも、色の表示、入力候補、説明の表示が使えます。候補には、地図で使っている種類と ID、図の変数も出ます。地図から使っている CSS ファイルでも同じです。
- **そのほか:** 色付け (Markdown のコードブロックの中も)、入力候補、スニペット、階と部屋のアウトライン、ほかのファイルへのリンク、`.layia` ファイルのアイコンがあります。

パーサーは拡張機能に入っているので、ほかに入れるものはありません。[vscode.dev](https://vscode.dev) でも動きます。

階ごとにファイルを分けた建物にも対応しています。階のファイルのプレビューには、建物のスタイルが使われます。

## はじめての地図

次の内容を `library.layia` という名前で保存し、プレビューを開いてください。

```text
format: 0

style {
  .hall { fill: #dcebf5 }
}

floor 1 [Ground floor] {
  [Reading room] at 0,0 12x8 .hall { door at 6,8 }
  [Main entrance] at 6,8 .entrance
}
```

ファイルに書けるものは、すべて[仕様](https://github.com/funmary-app/layia/blob/main/spec/ja/layia.md)にあります。Vim、Neovim、コマンドラインでの使い方は、[Layia の README](https://github.com/funmary-app/layia/blob/main/README.ja.md) を見てください。

形式はまだ完成していません。`format: 0` のファイルは、あとのリリースでは直さないと読めなくなる場合があります。

## 質問と不具合

[GitHub の Issue](https://github.com/funmary-app/layia/issues) に書いてください。

## ライセンス

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) と [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE) のうち、どちらかを選んで使えます。アイコンの使い方は、[LICENSE-ASSETS](https://github.com/funmary-app/layia/blob/main/LICENSE-ASSETS) で定めています。
