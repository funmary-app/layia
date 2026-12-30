:::kiritan{locale=en}
# The Layia format
:::
:::kiritan{locale=ja}
# Layia の形式
:::

::kiritan{switcher}

:::kiritan{locale=en}
This is the specification of Layia. Until version 1.0.0 of the `layia` package, it may change in incompatible ways. [Changes to the format](#changes-to-the-format) says how it changes after that.

If this document and its Japanese version disagree, this document is correct.

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT", and "MAY" are to be interpreted as described in BCP 14 (RFC 2119 and RFC 8174) when, and only when, they appear in all capitals.
:::
:::kiritan{locale=ja}
Layia の仕様です。`layia` パッケージのバージョンが 1.0.0 になるまでは、互換性のない変更をする場合があります。そのあとの変え方は「[形式の変更](#形式の変更)」で定めます。

この文書と英語版の内容が食い違うときは、英語版が正しいものとします。

「MUST」「MUST NOT」「SHOULD」「SHOULD NOT」「MAY」は、すべて大文字で書かれている場合に限り、BCP 14 (RFC 2119 と RFC 8174) の説明のとおりに解釈します。
:::

:::kiritan{locale=en}
## Example
:::
:::kiritan{locale=ja}
## 例
:::

```text
building: "Example Library"

floor 1 [Ground floor] {
  // North side
  [Reading room] #reading at 0,0 12x8 .hall {
    alt: "A large room with windows along the north wall"
    alias: "Study room", "Quiet room"
    [Printer corner] at 9,5 3x3 .facility
  }
  [Storage] at 12,0 4x8 .storage { alt: "Staff only" }
  [Main entrance] at 6,8 .entrance  // a point, because it has no size
}

floor B1 [Basement] { [Archive] at 0,0 16x8 .storage }
```

:::kiritan{locale=en}
## Files

- The file name ends with `.layia`.
- A file is encoded in UTF-8. A byte order mark at the start is ignored. Bytes that are not valid UTF-8 are an error on the line of the first one.
- A line ends with LF or CRLF.
- Control characters other than tab, LF, and the CR of a CRLF are errors. These are U+0000 to U+001F and U+007F to U+009F.
- U+2028, U+2029, U+FFFE, U+FFFF, and a U+FEFF that is not at the start of the file are errors too. Some editors start a new line at the first two, and the others cannot be seen.
- One file describes one building. The contents of its floors can be in [files of their own](#one-file-for-each-floor).
:::
:::kiritan{locale=ja}
## ファイル

- ファイル名は `.layia` で終わります。
- ファイルの文字コードは UTF-8 です。先頭の BOM は無視します。UTF-8 として正しくないバイトがあれば、その最初の行のエラーです。
- 行の終わりは LF か CRLF です。
- タブ、LF、CRLF の CR を除く制御文字 (U+0000〜U+001F と U+007F〜U+009F) はエラーです。
- U+2028、U+2029、U+FFFE、U+FFFF と、ファイルの先頭にない U+FEFF もエラーです。初めの 2 つは、エディターによっては改行として扱われます。残りは目に見えません。
- 1 つのファイルに 1 つの建物を書きます。階の中身は、[階ごとのファイル](#階ごとのファイル)に分けられます。
:::

:::kiritan{locale=en}
## Statements and blocks

A file is a list of statements. A statement is a property, a floor, a room, or one of the statements that start with a word such as `outline`, `cut`, `row`, `route`, or `style`.

- A statement ends at a line break, at `;`, at the `}` of the block it is in, or at the end of the file. A `;` can also be written before a line break or a `}`.
- A `;` with no statement before it is an error, as in `;;` or a line that starts with `;`. After the `}` of a block, another statement on the same line needs a `;` before it.
- A floor, a room, an outline, a door, a window, a run, or a route can have a block, which is a list of statements between `{` and `}`. The `{` is on the same line as the statement it belongs to. The block can be on one line or span several.
- An empty block means the same as no block.
- Blocks can be nested up to 64 deep. The block of a floor counts as the first.
- In the file and in every block, properties come before all other statements.
- Spaces and tabs separate the parts of a statement. Indentation, blank lines, and the number of spaces have no meaning.

These two rooms have the same contents:
:::
:::kiritan{locale=ja}
## 文とブロック

ファイルは文の並びです。文には、情報、階、部屋と、`outline`、`cut`、`row`、`route`、`style` のような単語で始まるものがあります。

- 文は、改行、`;`、その文を囲むブロックの `}`、ファイルの終わりのどれかで終わります。改行や `}` の前に `;` を書いてもかまいません。
- 前に文のない `;` はエラーです。`;;` や、`;` で始まる行がこれに当たります。ブロックの `}` のあとに同じ行で次の文を書くときは、間に `;` が要ります。
- 階、部屋、階の輪郭、扉、窓、部屋の並び、経路にはブロックを付けられます。ブロックは、`{` と `}` で囲んだ文の並びです。`{` は、ブロックを付ける文と同じ行に書きます。ブロックは 1 行に書いても、複数の行に分けてもかまいません。
- 空のブロックは、ブロックがないのと同じ意味です。
- ブロックの入れ子は 64 段までです。階のブロックを 1 段目と数えます。
- ファイルでもブロックでも、情報はほかの文より前に書きます。
- 文の中の要素は、空白かタブで区切ります。字下げ、空行、空白の数に意味はありません。

次の 2 つの部屋の中身は同じです。
:::

```text
[Storage] at 12,0 4x8 { alt: "Staff only"; alias: "Stock room" }

[Storage] at 12,0 4x8 {
  alt: "Staff only"
  alias: "Stock room"
}
```

:::kiritan{locale=en}
## Comments

`//` starts a comment that runs to the end of the line. It can follow a statement, a `{`, or a `}`. Inside a name or a string, `//` is ordinary text.

A comment also hides a `}` that comes after it on the same line.

The CSS of a [`style`](#styles) has its own comments, strings, and braces.
:::
:::kiritan{locale=ja}
## コメント

`//` から行の終わりまではコメントです。文、`{`、`}` の後ろにも書けます。名前や文字列の中の `//` は、普通の文字として扱います。

同じ行でコメントの後ろにある `}` も、コメントの一部になります。

[`style`](#スタイル) の CSS では、コメント、文字列、波括弧も CSS の書き方になります。
:::

:::kiritan{locale=en}
## Names, strings, words, and numbers

| Part | How it is written | Example |
| --- | --- | --- |
| Name | Text between `[` and `]`, on one line. Spaces and tabs at both ends are removed. | `[Reading room]` |
| String | Text between two `"` or two `'`, on one line. Both mean the same. | `"Staff only"` |
| Word | A lowercase ASCII letter followed by lowercase ASCII letters, digits, and `-`. | `guest-room` |
| Number | Up to 9 digits, with an optional `-` before them and an optional fraction of up to 6 digits. There is no `+`, exponent, or extra leading zero. | `-1.5` |

In a name or a string, `\` followed by an ASCII punctuation character stands for that character. `\` followed by anything else is an error.

- In a name, `]` and `\` are written as `\]` and `\\`.
- In a string, the quotation mark that surrounds it and `\` are written with a `\` before them.
- In both, `{` is written as `\{`. A `{` without a `\` can only be part of [`{floor}`](#several-floors-with-the-same-plan) or [`{wrap}`](#places-where-a-name-can-wrap), and is an error anywhere else.
- In a name, two dots in a row are written as `\.\.`. Two dots without a `\` form a [range](#ranges), and are an error anywhere else.

`//`, `;`, and `}` need no `\` inside a name or a string.

Programs can calculate with 64-bit floating-point numbers (IEEE 754). `-0` means the same as `0`.

Names, strings, and words are case-sensitive and are compared character by character, without Unicode normalization.
:::
:::kiritan{locale=ja}
## 名前、文字列、単語、数

| 要素 | 書き方 | 例 |
| --- | --- | --- |
| 名前 | `[` と `]` で囲んだ 1 行の文字。両端の空白とタブは取り除く。 | `[Reading room]` |
| 文字列 | 2 つの `"` か、2 つの `'` で囲んだ 1 行の文字。どちらも意味は同じ。 | `"Staff only"` |
| 単語 | ASCII の小文字の英字で始まり、ASCII の小文字の英字、数字、`-` が続く。 | `guest-room` |
| 数 | 9 桁までの数字。前に `-`、後ろに 6 桁までの小数を付けられる。`+`、指数、余分な先頭の 0 は書けない。 | `-1.5` |

名前と文字列の中では、`\` の次に ASCII の記号を書くと、その記号そのものを表します。`\` の次にそれ以外の文字を書くとエラーです。

- 名前の中の `]` と `\` は、`\]`、`\\` と書きます。
- 文字列の中では、その文字列を囲む引用符と `\` の前に `\` を書きます。
- どちらの中でも、`{` は `\{` と書きます。`\` のない `{` は [`{floor}`](#同じ間取りの階) と [`{wrap}`](#名前を折り返す場所) の一部としてだけ書けて、ほかの場所ではエラーです。
- 名前の中で続く 2 つの点は `\.\.` と書きます。`\` のない `..` は[連番](#連番)を表し、連番でないところに書くとエラーです。

`//`、`;`、`}` は、名前や文字列の中でも `\` なしで書けます。

計算には、64 ビットの浮動小数点数 (IEEE 754) を使ってかまいません。`-0` は `0` と同じ意味です。

名前、文字列、単語では大文字と小文字を区別します。Unicode の正規化はせずに、文字ごとに比べます。
:::

:::kiritan{locale=en}
### Places where a name can wrap

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

`{wrap}` marks a place where a line of the name can end. It is not a part of the name, so this room is called 心理学実験室.

- It can be written in the name of a floor, a room, or a route, and in its translations with `name-LANGUAGE`. Anywhere else, it is an error.
- There has to be something other than spaces and tabs before the first `{wrap}`, after the last one, and between two of them.
- A name can stay on one line. If a program breaks a name that has a `{wrap}` into lines, it SHOULD only do so at these places, and it leaves out the spaces at both ends of each line.
- Without a `{wrap}`, the program decides where a line ends.
- In a [range](#ranges), `{wrap}` is ordinary text, so it has to be in both ends.
:::
:::kiritan{locale=ja}
### 名前を折り返す場所

```text
[心理学{wrap}実験室] at 0,0 3x5 { name-en: "Psychology {wrap}laboratory" }
```

`{wrap}` は、名前を複数の行に分けるときに、折り返してよい場所を表します。名前には含まれないので、この部屋の名前は「心理学実験室」です。

- 階、部屋、経路の名前と、その翻訳の `name-言語` に書けます。ほかの場所に書くとエラーです。
- 最初の `{wrap}` の前、最後の `{wrap}` の後ろ、2 つの `{wrap}` の間には、空白とタブのほかに文字が要ります。
- 名前は 1 行のままでもかまいません。`{wrap}` のある名前をプログラムが複数の行に分けるときは、この場所だけで分けるべきです (SHOULD)。それぞれの行の両端の空白は取り除きます。
- `{wrap}` がなければ、どこで折り返すかはプログラムが決めます。
- [連番](#連番)の中の `{wrap}` は、普通の文字と同じように扱います。両端に同じように書いてください。
:::

:::kiritan{locale=en}
## Properties

A property is a key, a `:`, and a value. The key is a word. Numbers are written without quotation marks, and text is always a string.

| Key | Where | Value | Meaning |
| --- | --- | --- | --- |
| `building` | File | String | The name of the building. |
| `language` | File | String | The language of the names and descriptions, such as `"en"`. See [Languages](#languages). |
| `building-LANGUAGE` | File | String | The name of the building in another language. |
| `name-LANGUAGE` | Floor, room, route | String | The name in another language. |
| `alt-LANGUAGE` | Room, door, window, route | String | The `alt` in another language. |
| `unit` | File | String | The length of 1, as a number greater than 0 followed by `mm`, `cm`, `m`, `in`, or `ft`, such as `"1m"`. Without it, the file only gives proportions. |
| `level` | Floor | Number | The place of the floor in the vertical order. See [Floors](#floors). |
| `alt` | Room, door, window, route | String | A description for people who cannot see the map. |
| `alias` | Room | One or more strings, separated by `,` | Other names to search for. |
| `allow` | Room, outline, door, window, route | One or more strings, separated by `,` | The codes of warnings that are intended. See [Intended warnings](#intended-warnings). |
| `pass` | Room, door | `"none"`, `"up"`, `"down"`, `"in"`, or `"out"`. A room can have both `"up"` and `"down"`, separated by `,` | Where people can and cannot go. See [Where people can go](#where-people-can-go). |
| `link` | Room | A path and an optional stop | Where the room continues in another building. See [Links to other buildings](#links-to-other-buildings). |
| Starts with `x-` | File, floor, room, door, window, route | String or number | Information that the author defines. At least one character follows `x-`. |

- Any other key is an error, and so is a key in a place that the table does not list.
- `building`, `alt`, `alias`, and translations cannot be empty or contain only spaces and tabs.
- The same key twice in one file header or one block is an error.
- The same string twice in one `alias` or one `allow` is an error. The strings are compared after every `\` and [`{floor}`](#several-floors-with-the-same-plan) is replaced.
- [Extensions](#extensions) explains the keys that start with `x-`.
:::
:::kiritan{locale=ja}
## 情報

情報は、キー、`:`、値の順に書きます。キーは単語です。数は引用符で囲まずに書き、文字は必ず文字列にします。

| キー | 場所 | 値 | 意味 |
| --- | --- | --- | --- |
| `building` | ファイル | 文字列 | 建物の名前。 |
| `language` | ファイル | 文字列 | 名前や説明の言語。`"ja"` のように書く。「[言語](#言語)」で説明する。 |
| `building-言語` | ファイル | 文字列 | ほかの言語での建物の名前。 |
| `name-言語` | 階、部屋、経路 | 文字列 | ほかの言語での名前。 |
| `alt-言語` | 部屋、扉、窓、経路 | 文字列 | ほかの言語での `alt`。 |
| `unit` | ファイル | 文字列 | 1 の長さ。`"1m"` のように、0 より大きい数のすぐ後ろに `mm`、`cm`、`m`、`in`、`ft` のどれかを書く。省くと、大きさの比率だけを表す。 |
| `level` | 階 | 数 | 階の上下の順序。「[階](#階)」で説明する。 |
| `alt` | 部屋、扉、窓、経路 | 文字列 | 地図を見られない人に向けた説明。 |
| `alias` | 部屋 | 1 つ以上の文字列。`,` で区切る | 検索用の別名。 |
| `allow` | 部屋、階の輪郭、扉、窓、経路 | 1 つ以上の文字列。`,` で区切る | 意図したものとして止める警告のコード。「[警告を止める](#警告を止める)」で説明する。 |
| `pass` | 部屋、扉 | `"none"`、`"up"`、`"down"`、`"in"`、`"out"` のどれか。部屋には、`"up"` と `"down"` の両方を `,` で区切って書ける | 通れるところと通れないところ。「[通れるところを決める](#通れるところを決める)」で説明する。 |
| `link` | 部屋 | パス。後ろに立ち寄り先を付けてもよい | 部屋の続きがある別の建物。「[別の建物とのつながり](#別の建物とのつながり)」で説明する。 |
| `x-` で始まるキー | ファイル、階、部屋、扉、窓、経路 | 文字列か数 | 書き手が独自に決めた情報。`x-` の後ろに 1 文字以上が要る。 |

- 表にないキーはエラーです。表にない場所に書いたキーもエラーです。
- `building`、`alt`、`alias` と翻訳には、空の文字列や、空白とタブだけの文字列は書けません。
- ファイルの冒頭や 1 つのブロックに、同じキーを 2 回書くとエラーです。
- 1 つの `alias` や `allow` に、同じ文字列を 2 回書くとエラーです。`\` と [`{floor}`](#同じ間取りの階) を置き換えたあとの文字列で比べます。
- `x-` で始まるキーは「[拡張](#拡張)」で説明します。
:::

:::kiritan{locale=en}
## Floors

```text
floor LABEL [NAME] { ... }

floor M2 [Mezzanine] { level: 1.5 }
```

- The label is what the building uses to tell its floors apart, such as `1`, `B1`, `M2`, or `G`. It consists of ASCII letters, digits, and `-`.
- Two floors in one file cannot have the same label, or labels that differ only in uppercase and lowercase, such as `G` and `g`. On many computers, the names of their files would be the same. Everywhere else, the label is written exactly as in the `floor` statement.
- The name is what the map shows. Without a name, the map shows the label. An empty name is an error.
- Floors are written in the file, not inside other floors or rooms. A file can have no floors.
- All floors have the same origin. A place with the same X and Y on two floors is at the same spot of the building.

### Order of the floors

`level` says where a floor is between the others. A higher floor has a larger number. The number is not a height in meters, and it can be a fraction.

- A label that consists of 1 to 9 digits needs no `level`. Its level is that number. With a `B` or `-` before the digits, the number is negative: `3` is 3, and `B1` is -1.
- Any other label, such as `G` or `M2`, needs a `level`.
- A `level` that is written always replaces the one from the label.
- Two floors can have the same level, for example in two wings.
- The order of the floors in the file has no meaning.
:::
:::kiritan{locale=en}
### Several floors with the same plan

```text
floor 3,5..7 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Stairs] #stairs at 24,0 2x5 .stairs { pass: "up", "down" }
}
```

A list of labels stands for several floors with the same name and block. This example creates the floors 3, 5, 6, and 7.

- The labels are separated by `,` without spaces. `5..7` is a [range](#ranges).
- In a name or a string, `{floor}` stands for the label of the floor. It also works in the name of the floor itself, and in a floor that is written alone. Outside a floor it is an error.
- `\{floor}` is the text `{floor}`.
- `{floor}` is ordinary text for a range. The example creates `[301]` to `[308]` on floor 3, because both ends start with the same text `{floor}`.
- The block of several floors cannot have a `level`, so each of their labels has to be one that needs none.
- An ID in the block is on every one of the floors, so it stands for one thing that continues across them.
:::
:::kiritan{locale=ja}
## 階

```text
floor 記号 [名前] { ... }

floor M2 [Mezzanine] { level: 1.5 }
```

- 記号は、`1`、`B1`、`M2`、`G` のように、その建物で階を区別するためのものです。ASCII の英字、数字、`-` を使います。
- 1 つのファイルの中で、同じ記号の階は 1 つだけです。`G` と `g` のように、大文字と小文字だけが違う記号も、一緒には使えません。階ごとのファイルの名前が、多くのコンピューターで同じになってしまうためです。ほかの場所では、`floor` の文に書いたとおりの記号を書きます。
- 名前は地図に表示するものです。名前がなければ、記号を表示します。空の名前はエラーです。
- 階はファイルに直接書きます。ほかの階や部屋の中には書けません。階のないファイルもエラーにはなりません。
- 原点はどの階も同じです。違う階でも、X と Y が同じなら、建物の同じ場所を表します。

### 階の順序

`level` は、その階がほかの階の上か下かを表します。上の階ほど大きい数にします。メートルの高さではなく、小数も使えます。

- 1 桁から 9 桁の数字だけの記号には、`level` が要りません。その数が `level` になります。数字の前に `B` か `-` があれば、負の数になります。`3` は 3、`B1` は -1 です。
- `G` や `M2` のような、そのほかの記号には `level` が必要です。
- `level` を書くと、記号から決まる値の代わりに、必ずその値を使います。
- 2 つの棟の階のように、違う階の `level` が同じでもかまいません。
- ファイルに階を書く順に意味はありません。
:::
:::kiritan{locale=ja}
### 同じ間取りの階

```text
floor 3,5..7 [{floor}F] {
  row at 0,0 each 3x5 .guest-room { [{floor}01..{floor}08] }
  [Stairs] #stairs at 24,0 2x5 .stairs { pass: "up", "down" }
}
```

記号をいくつか並べると、名前とブロックが同じ階をまとめて書けます。この例では 3、5、6、7 の 4 つの階ができます。

- 記号は `,` で区切り、空白は入れません。`5..7` は[連番](#連番)です。
- 名前と文字列の中の `{floor}` は、その階の記号に置き換わります。階の名前の中でも、1 つだけで書いた階の中でも使えます。階の外に書くとエラーです。
- `{floor}` という文字そのものは `\{floor}` と書きます。
- 連番の中の `{floor}` は、普通の文字と同じように扱います。上の例では、両端とも数字の前が `{floor}` で同じなので、3 階に `[301]` から `[308]` までができます。
- まとめて書いた階のブロックには、`level` を書けません。そのため、並べる記号は、どれも `level` の要らないものにします。
- ブロックの中の ID は、まとめて書いたすべての階に付きます。そのため、それらの階にまたがる 1 つのものを表します。
:::

:::kiritan{locale=en}
### One file for each floor

```text
building: "Museum"

floor 1 [Entrance] from "1.layia"
floor 2 from "2.layia"
```

With `from`, the contents of a floor are in a file of their own, the **floor file**. This one is `1.layia`:

```text
[Lobby] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

- After `from` comes a [path](#paths) as a string. A floor with `from` has no block.
- The floor file means the same as the block of a `floor` statement with these contents. It can start with `level` or `name-en`, but contains no `building`, `floor`, `route`, or [`style from`](#styles). An empty file is an empty block.
- The label and the name of the floor are in the file of the building.
- If one statement lists several floors, they share the plan in the file. With [`{floor}`](#several-floors-with-the-same-plan) in the path, each of them has a file of its own: `floor 1..5 from "{floor}.layia"`.
- Some floors of a building can have a file while others have a block. Several `floor` statements can use the same file.

A parser reads the file of the building first and then the floor files. It MUST have a way to read them, or to be given their contents by the program that uses it. If a floor file is missing, the `floor` statement is an error.

## Rooms

```text
[NAME] #ID at X,Y turn ANGLE SHAPE .KIND { ... }
```

The parts are always in this order. Another order is an error, and the message SHOULD show the right one.

| Part | Required | Meaning |
| --- | --- | --- |
| `[NAME]` | Yes | The name of the room. `[]` is a room without a name. Several rooms can have the same name. |
| `#ID` | No | A word that identifies the room. |
| `at X,Y` | Yes | The position of the room. X grows to the right, and Y grows downward. |
| `turn ANGLE` | No | Turns the room clockwise around its position. The angle is a number followed by `deg`, such as `30deg`. |
| `SHAPE` | No | One of the shapes below. Without a shape, the room is a point, such as an entrance. A point cannot have `turn`. |
| `.KIND` | No | A word for the kind of room. A room can have several different kinds, each with its own `.`. |

- There is no space around the `,` or the `x`, or after the `#` or the `.`.
- Rooms are written in the block of a floor or of another room, either one by one or in a [run](#runs-of-rooms). The block of a point can only contain properties.
- X and Y count from the origin of the floor. In the block of a room, they count from the position of that room. If the room is turned, everything in its block turns with it.
- The same ID cannot be used twice on one floor, including the rooms inside other rooms. The same ID on several floors stands for one thing that continues across them, such as a staircase.
- Any word can be a kind. An unknown kind is not an error. The exceptions are `layia` and words that start with `layia-`, which are the [classes of a drawing](#what-the-css-applies-to).
:::
:::kiritan{locale=ja}
### 階ごとのファイル

```text
building: "Museum"

floor 1 [Entrance] from "1.layia"
floor 2 from "2.layia"
```

`from` を使うと、階の中身を別のファイルに書けます。このファイルを**階のファイル**と呼びます。次は `1.layia` の例です。

```text
[Lobby] #lobby at 0,0 8x8
[] #stairs at 8,0 2x8 .stairs { pass: "up", "down" }
door at 8,4
```

- `from` の後ろには、[パス](#パス)を文字列で書きます。`from` を書いた階にはブロックを付けられません。
- 階のファイルは、その中身を `floor` のブロックに書いたのと同じ意味になります。`level` や `name-en` から始められますが、`building`、`floor`、`route`、[`style from`](#スタイル) は書けません。空のファイルは、空のブロックと同じです。
- 階の記号と名前は、建物のファイルに書きます。
- 1 つの文に複数の階を並べると、どの階もそのファイルの間取りになります。パスに [`{floor}`](#同じ間取りの階) を入れると、`floor 1..5 from "{floor}.layia"` のように、階ごとに別のファイルを指せます。
- ファイルに分けた階と、ブロックに書いた階が、1 つの建物に混ざっていてもかまいません。複数の `floor` の文から、同じファイルを指すこともできます。

パーサーは、建物のファイルを読んでから、階のファイルを読みます。階のファイルを自分で読めるか、利用するプログラムから中身を受け取れなければなりません (MUST)。階のファイルが見つからないときは、`floor` の文のエラーになります。

## 部屋

```text
[名前] #ID at X,Y turn 角度 形 .種類 { ... }
```

要素は必ずこの順に書きます。違う順に書くとエラーです。エラーのメッセージでは、正しい順を示すべきです (SHOULD)。

| 要素 | 必須 | 意味 |
| --- | --- | --- |
| `[名前]` | はい | 部屋の名前。`[]` は名前のない部屋。同じ名前の部屋がいくつあってもよい。 |
| `#ID` | いいえ | 部屋を見分けるための単語。 |
| `at X,Y` | はい | 部屋の位置。X は右へ、Y は下へ進むほど大きくなる。 |
| `turn 角度` | いいえ | 位置を中心に、部屋を時計回りに回す。角度は `30deg` のように、数のすぐ後ろに `deg` を書く。 |
| `形` | いいえ | 下に挙げる形のどれか 1 つ。形がなければ、入口のような点になる。点に `turn` は書けない。 |
| `.種類` | いいえ | 部屋の種類を表す単語。違う種類をいくつも付けられ、それぞれの前に `.` を書く。 |

- `,` と `x` の前後、`#` と `.` の後ろに空白は書けません。
- 部屋は、階かほかの部屋のブロックに、1 つずつ書くか、[並び](#部屋の並び)にして書きます。点のブロックには、情報だけを書けます。
- X と Y は階の原点から数えます。部屋のブロックの中では、その部屋の位置から数えます。部屋を回すと、ブロックの中身も一緒に回ります。
- 1 つの階で同じ ID を 2 回使うことはできません。ほかの部屋の中にある部屋も含めて数えます。違う階で同じ ID を使うと、階段のように、それらの階にまたがる 1 つのものを表します。
- 種類には、どんな単語でも使えます。知らない種類はエラーになりません。ただし、`layia` と、`layia-` で始まる単語は使えません。[図のクラス](#css-が当たるもの)に使います。
:::

:::kiritan{locale=en}
## Shapes

| Shape | Meaning |
| --- | --- |
| `8x6` | A rectangle, 8 wide and 6 high. Both numbers are greater than 0. |
| `8x6 round` | The circle or ellipse that fits in that rectangle. |
| `shape 0,0 6,0 6,4 0,4` | A polygon with these points. A straight line joins the last point to the first. |
| `shape 0,0 6,0 ~8,2 6,4 0,4` | The same, with an arc. A point with `~` is not a corner. The points before and after it are joined by an arc that passes through it. |
| `shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6` | The same, with a [curve](#curves). Several points with `~` in a row make a smooth curve that passes through all of them. |
| `shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7` | A curve around the whole shape. No point is a corner. |

The position of a rectangle is its top left corner. A circle and an ellipse have the position of the rectangle that they fit in. The points of a polygon count from the position, so moving a room does not change them.

For a polygon:

- There are at least three points, counting those with `~`. They are not all on one line.
- Two neighboring points are different. The first and the last point are neighbors too, so the first point is not repeated at the end.
- If the shape has a corner, the first point is one. It has no `~`.
- The last point can have `~`. The arc or curve then ends at the first point.
- A single point with `~` between two corners is not on the straight line through them.
- The arc is the part of the circle through the three points that contains the point with `~`.
- If sides cross each other, a place is inside when a line from it to the outside crosses the sides an odd number of times.

Distances smaller than 0.000001 count as zero in these rules.

### Curves

Two or more points with `~` in a row make a curve, together with the corner before them and the corner after them. If all points of a shape have `~`, the curve is closed, and the first point follows the last.

- The points of a curve are not all on one line.
- Each point with `~` lies between its neighbors: in the triangle of the three points, the angles at both neighbors are less than 90 degrees. Otherwise the curve turns too sharply, which is an error. The message SHOULD say at which point.

A program that draws a shape can take the curve from the results, where it consists of arcs. The arcs are found like this:

1. At a point with `~`, the curve has the direction of the circle through this point and its neighbors, or of the line if they are on one.
2. At a corner, the curve has the direction of the circle through the corner and the two nearest points of the curve, or of the line if they are on one.
3. Between two neighboring points P and Q, the curve consists of two arcs that meet at `M = (P + Q + D * (p - q)) / 2`. Here p and q are the directions at P and Q as vectors of length 1, and D is the positive number for which the distance between `P + D * p` and `Q - D * q` is `2 * D`.
4. The first arc leaves P in the direction p and ends at M. The second arc starts at M and reaches Q in the direction q. If the direction is that of the line to M, the arc is a straight side.
:::
:::kiritan{locale=ja}
## 形

| 形 | 意味 |
| --- | --- |
| `8x6` | 幅 8、高さ 6 の長方形。どちらも 0 より大きい数にする。 |
| `8x6 round` | その長方形にちょうど収まる円か楕円。 |
| `shape 0,0 6,0 6,4 0,4` | これらの点を結ぶ多角形。最後の点と最初の点も直線で結ぶ。 |
| `shape 0,0 6,0 ~8,2 6,4 0,4` | 円弧のある多角形。`~` の付いた点は角にならない。その前後の点を、`~` の点を通る円弧で結ぶ。 |
| `shape 0,0 ~2,-2 ~6,2 8,0 8,6 0,6` | [曲線](#曲線)のある多角形。`~` の付いた点を続けて書くと、そのすべてを通るなめらかな曲線になる。 |
| `shape ~0,2 ~4,0 ~9,3 ~5,5 ~3,7` | 周りのすべてが曲線の形。角はない。 |

長方形の位置は、左上の角です。円と楕円の位置は、収まる長方形の左上の角です。多角形の点は部屋の位置から数えるので、部屋を動かしても点は変わりません。

多角形の決まりは次のとおりです。

- 点は、`~` の付いたものも含めて 3 つ以上書きます。すべての点が 1 本の直線に乗っていてはいけません。
- 隣り合う 2 つの点は、違う位置にします。最初と最後の点も隣り合うものとして扱うので、最後に最初の点をもう一度書く必要はありません。
- 角のある形は、角から書き始めます。最初の点に `~` は付けられません。
- 最後の点には `~` を付けられます。円弧や曲線は最初の点で終わります。
- 2 つの角の間に `~` の付いた点が 1 つだけあるとき、その点は 2 つの角を通る直線の上には置けません。
- 円弧は、3 つの点を通る円のうち、`~` の付いた点を含む側です。
- 辺どうしが交わるときは、ある場所から外へ引いた線が辺と奇数回交われば、その場所を内側とします。

これらの決まりでは、0.000001 より小さい距離を 0 とみなします。

### 曲線

`~` の付いた点を 2 つ以上続けて書くと、その前後の角と合わせて 1 本の曲線になります。すべての点に `~` を付けると閉じた曲線になり、最後の点の次に最初の点が続きます。

- 曲線の点は、すべてが 1 本の直線に乗っていてはいけません。
- `~` の付いた点は、隣の 2 つの点の間に置きます。3 つの点が作る三角形で、隣の点の角度がどちらも 90 度より小さいという意味です。そうでなければ曲がり方が急すぎるので、エラーになります。エラーのメッセージでは、どの点かを示すべきです (SHOULD)。

形を描くプログラムは、曲線を結果から読み取れます。結果の中では、曲線は円弧の並びになっています。円弧は次のように求めます。

1. `~` の付いた点での曲線の向きは、その点と隣の 2 つの点を通る円の、その点での向きと同じです。3 つの点が直線に乗っていれば、その直線の向きです。
2. 角での曲線の向きは、その角と、曲線の点のうち角に近い 2 つを通る円の、その角での向きと同じです。3 つの点が直線に乗っていれば、その直線の向きです。
3. 隣り合う 2 つの点 P と Q の間は、2 つの円弧で結びます。2 つの円弧は `M = (P + Q + D * (p - q)) / 2` でつながります。p と q は、P と Q での向きを表す長さ 1 のベクトルです。D は、`P + D * p` と `Q - D * q` の距離が `2 * D` になる正の数です。
4. 1 つ目の円弧は、P から p の向きに出て M で終わります。2 つ目の円弧は、M から始まり、q の向きで Q に着きます。M への直線と向きが同じなら、円弧ではなく直線の辺になります。
:::

:::kiritan{locale=en}
## Adding and cutting

```text
[Reception] at 11,1 3x2 .counter {
  add at 0,2 1x2
}
[Gallery] at 28,13 10x9 .hall {
  cut at 4,3 2x2 round  // a pillar
}
```

In the block of a room, `add` joins a shape to the room and `cut` removes one. Both are followed by `at X,Y`, an optional `turn ANGLE`, and a shape, in this order. The position counts from the position of the room.

- The room is everything inside its own shape or an `add`, and not inside a `cut`. The order of the statements does not matter.
- An `add` does not have to touch the room. One room can consist of two separate places.
- `add` and `cut` have no name, ID, kind, or block.
- A point has no `add` or `cut`.
:::
:::kiritan{locale=ja}
## 形を足す、切り取る

```text
[Reception] at 11,1 3x2 .counter {
  add at 0,2 1x2
}
[Gallery] at 28,13 10x9 .hall {
  cut at 4,3 2x2 round  // a pillar
}
```

部屋のブロックの中では、`add` で部屋に形を足し、`cut` で形を切り取ります。どちらも、後ろに `at X,Y`、`turn 角度`、形をこの順に書きます。`turn` は省けます。位置は、部屋の位置から数えます。

- 部屋の範囲は、部屋の形か `add` のどれかの内側で、`cut` のどれの内側でもないところです。文の順番は関係ありません。
- `add` は部屋に接していなくてもかまいません。離れた 2 か所を 1 つの部屋にできます。
- `add` と `cut` には、名前、ID、種類、ブロックを付けられません。
- 点に `add` と `cut` は書けません。
:::

:::kiritan{locale=en}
## Outlines

```text
floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
  outline at 40,4 10x16
}
```

An `outline` in the block of a floor gives the shape of the floor itself. It is optional. It is written like an `add`, and its block can contain `allow`, `add`, and `cut` but nothing else. The floor is everything inside at least one of its outlines. A `cut` only removes a shape from the outline that it is in.
:::
:::kiritan{locale=ja}
## 階の輪郭

```text
floor 1 {
  outline at 0,0 40x24 { cut at 16,8 8x8 round }
  outline at 40,4 10x16
}
```

階のブロックに `outline` を書くと、階そのものの形を表せます。省いてもかまいません。書き方は `add` と同じです。ブロックには `allow`、`add`、`cut` だけを書けます。階の範囲は、`outline` のどれかの内側です。`cut` で切り取るのは、それを書いた `outline` の形だけです。
:::

:::kiritan{locale=en}
## Elevations

```text
[Stage] at 3,1 6x4 { elevation 0.6 }
[Ramp] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

`elevation` in the block of a room says how high the floor of the room is, compared with the floor of the building that it is on. It has the same unit as positions. A negative number is below that floor.

- With only a number, the whole room has this elevation.
- With places, the elevation changes evenly from each place to the next, along a straight line. After the second place, more can follow with `to`, for example for a ramp with a landing: `elevation 0 at 1,7 to 0.5 at 1,1 to 0.5 at 3,1 to 1 at 3,7`.
- Every other place in the room has the elevation of the nearest place on these lines. So a ramp with two places is level from side to side, and level before its first and after its last place. If several places on the lines are equally near, the first one counts.
- The places count from the position of the room and turn with it. They can be outside the room. Two neighboring places are different.
- A room has at most one `elevation`. A point and a floor have none.
- A room without `elevation` has the elevation of the room whose block it is in, at the same place. If it is not in the block of a room, its elevation is 0.

The distance between two floors is not part of a file. If a ramp is on several floors, its elevation on each of them counts from that floor.

## Places for names

```text
[Delta vista] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

`name` in the block of a room gives a rectangle for the name of the room. The position is counted from the position of the room, and the rectangle turns with the room.

- A program that writes the name on the map SHOULD keep it inside this rectangle. It chooses the size of the text and the number of lines.
- Without `name`, the program chooses the place.
- The rectangle can be partly or completely outside of the room. It does not change the shape of the room.
- A room has at most one `name`. A room without a name, a point, and a floor have none.
- `name` has no `turn`, `round`, kind, or block.

## Doors and windows

```text
floor 1 {
  outline at 0,0 12x8
  row at 0,0 each 3x4 .guest-room {
    [101..104] { door at 1,4 }
  }
  [Lounge] at 8,4 4x4 .hall {
    door at 0,2 to 0,3 .wide { alt: "Opens by itself" }
    window at 1,4 to 3,4
  }
  door at 0,6 .entrance
}
```

```text
door at X,Y to X,Y .KIND { ... }
window at X,Y to X,Y .KIND { ... }
```

A `door` is a place in a wall where people can go through, with or without a door in it. A `window` is one where they can only look through. Both are written in the block of a floor or a room.

- The parts are always in this order. Only `at` is required.
- `at` is the position of the door or window. With `to`, it extends from the first position to the second in a straight line. Both count from the same place, like the position of a room in that block. They are different.
- A door or window can have several different kinds, like a room. Its block contains only properties.
- A door or window has no name, ID, `turn`, or shape.

### What a door connects

A door connects the places on its two sides. The file does not name them, because they follow from the positions. The same rules say what is on the sides of a window.

There are three sorts of places: a room that is not a point, the part of the floor that is in no room, and the outside. A place inside several rooms, one in the block of the other, belongs to the innermost one.

Positions on slanted and round walls are rounded, so a door does not have to be exactly on the wall. Each room is compared with a small square around the middle of the door. The sides of the square are horizontal and vertical. They are 2% as long as the shorter side of the smallest rectangle around the whole shape of that room, including every `add`, with horizontal and vertical sides. A part of the square only counts if it is more than 0.1% of the square.

1. A room is on a side of the door if a part of its square is inside the room, but not inside any of the rooms directly in its block.
2. If there are two such rooms or more, the door connects them.
3. If there is one, and a part of its square is not inside it, the door connects this room with the floor around it. If the floor has outlines and no such part is inside any of them, it connects the room with the outside instead.
4. If there is none, the door can be on the edge of the floor. The square then belongs to the smallest rectangle around all outlines. If a part of it is inside an outline and another part is not inside any, the door connects the floor with the outside.
5. In all other cases, the door is not on a wall and connects nothing.

- The outside only exists on a floor with an outline.
- Everything on a floor that is in no room counts as one place, even if it consists of separate parts. A corridor that has to be told apart from others is written as a room.

Close to the limits of 2% and 0.1%, programs can disagree, because they may calculate arcs in different ways.

## Runs of rooms

```text
row at 0,0 each 3x5 .guest-room {
  [101..108]
  skip to 30
  [109] 4x5 .suite { alt: "Corner suite" }
}
```

A run places rooms one after another, so that they need no positions of their own. There are three kinds. All of them are written in the block of a floor or a room, but not in another run.

| Run | Places the rooms |
| --- | --- |
| `row at X,Y each SIZE .KIND { ... }` | From left to right. The top left corner of the first room is at X,Y. |
| `column at X,Y each SIZE .KIND { ... }` | From top to bottom. The top left corner of the first room is at X,Y. |
| `ring at X,Y WIDTHxHEIGHT inner WIDTHxHEIGHT each ANGLE .KIND { ... }` | Clockwise in a ring, starting at the top |

The parts are always in this order. Only `at` is required, and the size of a `ring`. The block contains only rooms and `skip`.

A room in a run is written as `[NAME] #ID SIZE .KIND { ... }`:

- SIZE is `3x5` or `3x5 round`, as in [Shapes](#shapes). In a ring, it is an angle greater than 0 instead, such as `30deg`.
- Without a size, the room has the size after `each`. One of the two is required.
- Without a kind, the room has the kinds of the run. If the room has any kind, it does not get the ones of the run.
- Several names can be written before the other parts, as in `[A] [B] 3x4 .office`. Each of them is a room, and all of them have the same size, kinds, and block. An ID can only be written after a single name.
- The position of a room is the top left corner of its rectangle, and the position of the ring for a room in a ring. Positions in its block count from there.

The rooms of a run belong to the floor or room whose block contains the run, in the order of the file. The run itself is not part of the result.
:::
:::kiritan{locale=ja}
## 床の高さ

```text
[Stage] at 3,1 6x4 { elevation 0.6 }
[Ramp] at 4,8 2x10 .ramp { elevation 0 at 1,0 to 0.5 at 1,10 }
```

部屋のブロックに `elevation` を書くと、部屋の床が、その階の床よりどれだけ高いかを表します。単位は位置と同じです。階の床より低ければ、負の数にします。

- 数だけを書くと、部屋全体がその高さになります。
- 場所も書くと、高さは場所から次の場所まで、直線に沿って一定の割合で変わります。3 つ目からの場所も `to` で続けられます。踊り場のあるスロープなら `elevation 0 at 1,7 to 0.5 at 1,1 to 0.5 at 3,1 to 1 at 3,7` のように書きます。
- 部屋の中のほかの場所は、この直線の上でいちばん近い場所と同じ高さです。そのため、場所が 2 つのスロープは、横の向きには傾きません。最初の場所の手前と、最後の場所の先も平らです。いちばん近い場所がいくつかあれば、先に書いたほうの高さになります。
- 場所は部屋の位置から数え、部屋と一緒に回ります。部屋の外でもかまいません。隣り合う 2 つの場所は、違う位置にします。
- `elevation` は、1 つの部屋に 1 つだけ書けます。点と階には書けません。
- `elevation` のない部屋は、それを書いたブロックの部屋の、同じ場所の高さになります。部屋のブロックの中になければ、高さは 0 です。

階と階の間の高さは、ファイルに書けません。スロープが複数の階にあるときは、どの階でも、その階の床から数えます。

## 名前を置く場所

```text
[デルタビスタ] at 10,0 shape 0,0 2,0 4,11 0,11 {
  name at 0.5,6 2.5x4
}
```

部屋のブロックに `name` を書くと、部屋の名前を書き込む場所を長方形で決められます。位置は部屋の位置から数えます。長方形は部屋と一緒に回ります。

- 地図に名前を書くプログラムは、名前をこの長方形の中に収めるべきです (SHOULD)。文字の大きさと行の数は、プログラムが決めます。
- `name` がなければ、場所はプログラムが決めます。
- 長方形は、部屋からはみ出していても、部屋の外にあってもかまいません。部屋の形は変わりません。
- `name` は、1 つの部屋に 1 つだけ書けます。名前のない部屋、点、階には書けません。
- `name` には、`turn`、`round`、種類、ブロックを付けられません。

## 扉と窓

```text
floor 1 {
  outline at 0,0 12x8
  row at 0,0 each 3x4 .guest-room {
    [101..104] { door at 1,4 }
  }
  [Lounge] at 8,4 4x4 .hall {
    door at 0,2 to 0,3 .wide { alt: "Opens by itself" }
    window at 1,4 to 3,4
  }
  door at 0,6 .entrance
}
```

```text
door at X,Y to X,Y .種類 { ... }
window at X,Y to X,Y .種類 { ... }
```

`door` は、壁のうち人が通れるところです。扉が付いていなくてもかまいません。`window` は、通れずに向こうが見えるだけのところです。どちらも、階か部屋のブロックに書きます。

- 要素は、いつもこの順に書きます。必須なのは `at` だけです。
- `at` は扉や窓の位置です。`to` を書くと、1 つ目の位置から 2 つ目の位置までまっすぐに延びます。どちらの位置も、同じブロックに書いた部屋の位置と同じところから数えます。2 つの位置は違うものにします。
- 部屋と同じように、違う種類をいくつも付けられます。ブロックには情報だけを書けます。
- 名前、ID、`turn`、形は付けられません。

### 扉がつなぐ場所

扉は、その両側にある場所をつなぎます。どこをつなぐかは位置から決まるので、ファイルには書きません。窓の両側に何があるかも、同じ決まりで決まります。

場所には、点ではない部屋、階のうちどの部屋でもないところ、階の外の 3 種類があります。部屋の中に部屋があるところは、いちばん内側の部屋に属します。

斜めの壁や丸い壁の上の位置は丸めて書くことになるので、扉は壁からわずかにずれていてもかまいません。部屋ごとに、扉の真ん中を中心とする小さな正方形と比べます。正方形の辺は水平と垂直です。辺の長さは、`add` も含めた部屋の形全体を水平と垂直の辺でちょうど囲む長方形の、短いほうの辺の 2% です。正方形の一部は、正方形の面積の 0.1% を超えるときだけ数えます。

1. 正方形の一部が、部屋の内側にあり、その部屋のブロックに直接書いたどの部屋の内側でもないとき、その部屋は扉に面しています。
2. 面している部屋が 2 つ以上あれば、扉はそれらをつなぎます。
3. 1 つだけで、正方形の一部がその部屋の外にあれば、扉はその部屋と、まわりの階をつなぎます。階に輪郭があり、部屋の外にある部分がどの輪郭の内側にもなければ、代わりに階の外とつなぎます。
4. 1 つもなければ、扉は階の縁にあるかもしれません。このときの正方形の大きさは、すべての輪郭をちょうど囲む長方形から決めます。輪郭の内側にある部分と、どの輪郭の内側でもない部分の両方があれば、扉は階とその外をつなぎます。
5. どれにも当てはまらなければ、扉は壁の上になく、何もつなぎません。

- 階の外という場所があるのは、輪郭のある階だけです。
- 階のうちどの部屋でもないところは、離れていくつかに分かれていても、1 つの場所とみなします。ほかと区別したい廊下は、部屋として書きます。

円弧の計算方法はプログラムによって違ってもよいので、2% と 0.1% の境目の近くでは結果が分かれることがあります。

## 部屋の並び

```text
row at 0,0 each 3x5 .guest-room {
  [101..108]
  skip to 30
  [109] 4x5 .suite { alt: "Corner suite" }
}
```

部屋を順に並べて書くと、1 つずつの位置を書かずに済みます。並べ方は 3 種類あります。どれも階か部屋のブロックに書き、並びの中には書けません。

| 並び | 並べ方 |
| --- | --- |
| `row at X,Y each 大きさ .種類 { ... }` | 左から右へ並べる。最初の部屋の左上の角が X,Y になる。 |
| `column at X,Y each 大きさ .種類 { ... }` | 上から下へ並べる。最初の部屋の左上の角が X,Y になる。 |
| `ring at X,Y 幅x高さ inner 幅x高さ each 角度 .種類 { ... }` | 輪に沿って、真上から時計回りに並べる。 |

要素は必ずこの順に書きます。必須なのは `at` と、`ring` の大きさだけです。ブロックには部屋と `skip` だけを書けます。

並びの中の部屋は、`[名前] #ID 大きさ .種類 { ... }` と書きます。

- 大きさは、「[形](#形)」にある `3x5` か `3x5 round` です。`ring` の中では、代わりに `30deg` のような 0 より大きい角度を書きます。
- 大きさを省くと、`each` の後ろの大きさになります。どちらかは必ず書きます。
- 種類を省くと、並びの種類になります。部屋に種類を 1 つでも書くと、並びの種類は付きません。
- `[A] [B] 3x4 .office` のように、名前をいくつか続けて書けます。それぞれが別の部屋になり、大きさ、種類、ブロックはすべての部屋に付きます。ID は、名前が 1 つのときだけ書けます。
- 部屋の位置は、長方形の左上の角です。`ring` の中の部屋の位置は、`ring` の位置と同じです。部屋のブロックの中では、ここから数えます。

並びの中の部屋は、並びを書いたブロックの階か部屋に、ファイルに書かれた順で属します。並びそのものは、読んだ結果に残りません。
:::

:::kiritan{locale=en}
### Leaving a space

`skip to` moves the place where the next room starts.

- In a `row` it is followed by an X, and in a `column` by a Y. Both count like the position of the run itself, not from the start of the run.
- In a `ring` it is followed by an angle, counted clockwise from the top and at most `360deg`.
- It cannot go back to a place before the start of the run or before the end of the last room.
- It has no block.
:::
:::kiritan{locale=ja}
### 間を空ける

`skip to` を書くと、次の部屋を置き始める場所が変わります。

- `row` では X を、`column` では Y を書きます。どちらも、並びの先頭からではなく、並びの位置と同じ原点から数えます。
- `ring` では、真上から時計回りに数えた角度を書きます。`360deg` を超える角度は書けません。
- 並びの始まりや、直前の部屋の終わりより前には戻れません。
- ブロックは付けられません。
:::

:::kiritan{locale=en}
### Rings

```text
ring at 0,0 40x40 inner 20x20 each 30deg .shop {
  [Tickets]
  skip to 90deg
  [Books] [Coffee] 45deg
}
```

- The first size is the rectangle that the outer circle or ellipse fits in. `at` is the top left corner of this rectangle.
- `inner` is the size of the hole, which has the same center. It is greater than 0 and smaller than the first size in both directions. Without `inner`, the rooms reach the center.
- The rooms together, including the spaces between them, cover at most `360deg`.
- In an ellipse, angles are measured on a circle that is then stretched to the size of the ring. The point at an angle A is `X = CX + RX * sin A`, `Y = CY - RY * cos A`, where CX,CY is the center and RX and RY are half of the width and the height.
:::
:::kiritan{locale=ja}
### 輪

```text
ring at 0,0 40x40 inner 20x20 each 30deg .shop {
  [Tickets]
  skip to 90deg
  [Books] [Coffee] 45deg
}
```

- 1 つ目の大きさは、外側の円か楕円がちょうど収まる長方形の大きさです。`at` は、この長方形の左上の角です。
- `inner` は穴の大きさです。中心は外側と同じです。幅も高さも 0 より大きく、1 つ目の大きさより小さくします。`inner` を省くと、部屋は中心まで届きます。
- 部屋とその間を合わせて、`360deg` までです。
- 楕円では、円の上で測った角度を、輪の大きさに合わせて引き伸ばします。角度 A の点は `X = CX + RX * sin A`、`Y = CY - RY * cos A` です。CX,CY は中心、RX と RY は幅と高さの半分です。
:::

:::kiritan{locale=en}
### Ranges

In a run, `[101..108]` stands for the eight names `[101]` to `[108]`. In the labels of a floor, `5..7` stands for `5,6,7`.

- Both ends consist of the same text followed by 1 to 9 digits, as in `[Room A-1..Room A-12]`. The text can be empty. It is compared as it is written, before any `\` is removed.
- If the first number is larger, the names count down.
- If a number has extra zeros at the start, as in `[E01..E12]`, both ends need the same number of digits, and every number in the range gets that many.
- There is no space next to the `..`.

## Routes

```text
floor 1 {
  [Lobby] #lobby at 0,0 8x6 {
    door at 8,3
  }
  [Escalator] #escalator at 8,0 2x6 { pass: "up" }
}
floor 2 {
  [Escalator] #escalator at 8,0 2x6 {
    pass: "up"
    door at 0,3
  }
  [Room A] #room-a at 0,0 8x6
}

route [Highlights] 1#lobby 2#escalator #room-a .tour { alt: "Takes about 40 minutes" }
```

Which ways lead from one place to another follows from the rooms, the doors, and `pass`. A program can find a way by itself, for example from the entrance to a room that a visitor is looking for. With `route`, the author can also recommend one, such as the order in which to see an exhibition.

### Ways through the building

A way goes from place to place. The places are the ones in [What a door connects](#what-a-door-connects), and also points. A way can go

- through a door, between the places that it connects;
- between a room that no door is on a side of and the place around it, which is the room or the floor whose block it is written in;
- between a point and each place that it is in or next to;
- between two rooms or points with the same ID on different floors, in the directions that both have in [`pass`](#where-people-can-go). A way goes to the nearest floor in that direction where the ID has `"up"` or `"down"`. If two floors have the same level, the one that comes first in the file counts as the lower one.

The same ID alone does not connect two floors. A corridor that has one ID on every floor does not lead through the ceiling.

A way that comes to a point from a place on the same floor cannot go on to another place on that floor.

The place that a point is in or next to is found in the same way as [the sides of a door](#what-a-door-connects), with two differences. If its square is completely inside one room, it is in that room. If no room is on a side of it and it is not on the edge of the floor, it is in the floor, or outside if the floor has outlines and it is inside none of them.

This specification does not say which way is the best one.

### Where people can go

`pass` in the block of a door limits where a way can go. In the block of a room, it also says that the room leads to other floors.

| Value | Where | Meaning |
| --- | --- | --- |
| `"none"` | Door | No way goes through the door. |
| `"in"` | Door | A way only goes through the door into the room whose block it is in. In the block of a floor, it only goes from the outside to other places. |
| `"out"` | Door | The same in the other direction. |
| `"none"` | Room | A way can start or end in the room, but not go through it. |
| `"up"` | Room | The room leads up to the room with the same ID on a higher floor, as an escalator does. That room needs `"up"` too. |
| `"down"` | Room | The same in the other direction. |

- Stairs and elevators lead in both directions, so they have `pass: "up", "down"`. The order does not matter.
- Any other value is an error, and so is a value in a place that the table does not list. Only `"up"` and `"down"` can be written together, and writing one of them twice is an error.
- A door with `pass: "none"` still counts as a door of its room, so the room is not open to the place around it.
- On a floor where an elevator does not stop, leave out its `pass`. A way then goes past that floor.
- An open space above a hall can have the same ID as the hall. Without `pass`, no way leads through the air to the floor above.

### Recommended routes

```text
route [NAME] FLOOR#ID FLOOR#ID ... .KIND { ... }
```

A `route` is written in the file, not inside a floor. It can come before the floors that it mentions.

- The parts are always in this order. The name and at least two stops are required. An empty name is an error, but several routes can have the same name.
- A stop is the label of a floor, `#`, and the ID of a room or a point on that floor, without spaces. Without the label, as in `#cafe`, the stop is on the same floor as the one before it. The first stop needs a label.
- A stop that does not exist is an error. The same stop twice in a row is an error too, but a route can come back to a stop later.
- A route can have several different kinds. Its block contains only properties.
- A route does not say how to get from one stop to the next. That follows from the [ways through the building](#ways-through-the-building).

## Languages

```text
language: "ja"
building: "本部棟"
building-en: "Main Building"
floor 1 [1階] {
  name-en: "First floor"
  [図書館] at 0,0 4x3 {
    name-en: "Library"
    name-zh-hant: "圖書館"
  }
}
```

`language` in the file header says in which language the names and descriptions in the file are. Names and descriptions in other languages have keys that end with a language tag:

- `building-en` in the file header is the name of the building in English.
- `name-en` in the block of a floor, a room, or a route is its name in English.
- `alt-en` is its `alt` in English. It can be used wherever `alt` can.

These rules apply:

- A language tag has the form of [BCP 47](https://www.rfc-editor.org/info/bcp47), such as `en`, `zh-hant`, or `pt-br`, and is written in lowercase: two or three letters, then any number of parts that start with `-` and have one to eight letters and digits. A parser does not check whether the language exists.
- A translation needs the text that it translates, so `name-en` is an error for a room with an empty name or a floor without one, and `alt-en` is an error without `alt`.
- A translation into the language of the file is an error. It is also an error if a translation is empty or contains only spaces and tabs.
- `{floor}` works as in other strings, and [`{wrap}`](#places-where-a-name-can-wrap) in `name-en` as in the name itself.
- If a text is not available in the language that a person wants, a program SHOULD look for a translation with a shorter tag, such as `pt` for `pt-br`, and otherwise use the text without a tag.

`alias` has no translations. It can contain words in any language.

## Links to other buildings

```text
floor 2 {
  [Bridge to the main building] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

A file describes one building, but a bridge or a tunnel can lead to another one. `link` in the block of a room says that the room continues there. A point can have a `link` too, for example where two buildings touch.

- The string is the path of the `.layia` file of the other building, even if its floors have files of their own.
- After it, a stop as in a [route](#recommended-routes) can say which room it is. Without the label, as in `#bridge`, the room is on the floor with the same label as this one.
- A program that has both files can continue a [way](#ways-through-the-building) from this room to that one. The other direction needs a `link` in the other file, which SHOULD be there unless people cannot go back.
- A parser does not open the other file. A `link` to a file or a room that does not exist is not an error.
- The two files have nothing else in common. Their positions, floor labels, levels, and units can differ.

### Paths

A path is relative to the file that it is written in. It consists of the names of folders and the name of the file, separated by `/`, as in `"north/main.layia"`.

- The name of the file ends with `.layia`, or with `.css` in a [`style`](#styles), and has at least one character before that.
- `..` stands for the folder above. It can only be used at the start, as in `"../../main.layia"`. `.` cannot be used as a folder.
- A path has no empty part, so it does not start with `/`. It does not contain a tab or any of `\ : ? # % * < > | "`, and the name of a folder does not end with a space or `.`. This rules out addresses of websites, the names of drives, and characters that Windows does not allow in names.
- Uppercase and lowercase letters are written as in the names of the folders and the file. A different case only works on some computers.
- A program that opens files SHOULD NOT follow a path out of the folder that its user chose.

## Styles

```text
building: "Example Library"

floor 1 { [Lobby] #lobby at 0,0 12x8 .hall }

style from "library.css"
style {
  .hall { fill: #cfe3f5 }
  #lobby { stroke: crimson }
}
```

A `style` contains CSS for programs that draw the map, or names a file with it. It only changes how the map looks. Without it, everything else in the file means the same.

- A `style` is written in the file, in the block of a floor, or in the block of a room. This decides [what it applies to](#styles-in-blocks). It can come before or after the other statements there, but not before a property.
- After `from` comes the [path](#paths) of a CSS file as a string. A program MUST NOT use a CSS file that no `style` names, even if it is in the same folder.
- The text between `{` and `}` is CSS, not Layia. A comment is written as `/* ... */`, and `;` and `//` mean what they mean in CSS. A `style` has either `from` or braces.
- The `{` is closed by the first `}` that is not escaped with a `\` and is not in a string, a comment, or another pair of braces of the CSS.
- A string or a comment in the CSS that is not closed is an error, and a string can only continue on the next line after a `\`. A parser does not look for other mistakes in the CSS.
- An address in `url()` that contains a quotation mark, a brace, or `/*` is written in quotation marks. Without them, these characters mean the same as everywhere else in the CSS.
- A file or a block can have several `style` statements. Each of them is a style sheet of its own, like several `<style>` elements of a web page. They apply in the order of the file, so a later one can replace what an earlier one says.
- A parser does not need the CSS files. A `style` with a file that does not exist is not an error, but a program that draws the map SHOULD report it.

### What the CSS applies to

A program that uses the CSS SHOULD draw SVG, or something with the same CSS properties, and give its elements these classes and IDs:

| Selector | Element |
| --- | --- |
| `.KIND`, such as `.hall` | Every room, door, and window of this kind |
| `#ID`, such as `#lobby` | The room with this ID |
| `.layia` | The whole drawing |
| `.layia-outline` | The shape of the floor |
| `.layia-room` | Every room that is not a point |
| `.layia-point` | Every point |
| `.layia-door`, `.layia-window` | Every door, every window |
| `.layia-name` | The name of a room or a point |

The program's own style sheet SHOULD take its colors from these variables on `.layia`, so that `.layia { --layia-room: white }` changes all rooms at once:

| Variable | Color |
| --- | --- |
| `--layia-background` | Behind the map |
| `--layia-floor` | The floor, inside its outline |
| `--layia-room` | The rooms |
| `--layia-wall` | The lines around the floor and the rooms |
| `--layia-door`, `--layia-window` | The doors, the windows |
| `--layia-point` | The points |
| `--layia-text` | The names |

The CSS comes after the program's own style sheet, so that it wins with the same specificity. A program can let its user replace the CSS or turn it off.

### Styles in blocks

```text
floor 1 {
  [Hall] at 0,0 10x9 .hall {
    door at 10,4
    style { .layia-room { fill: #fbe6cd } }  // only this room
  }
  [Garden] at 10,0 6x9 .garden
  style { .garden { fill: #dfeed8 } }  // only this floor
}
```

- A `style` in the block of a floor only applies to the drawing of this floor. If several floors share the block, it applies to each of them.
- A `style` in the block of a room only applies to this room and everything in its block: its shape and name, its doors and windows, and the rooms inside, with everything in theirs. If several rooms share the block, it applies to each of them. A point can have a `style` too.
- With the same specificity, a `style` of a floor wins over one of the file, and a `style` of a room wins over both. Among rooms, the one of the inner room wins. In the same block, the later one wins.
- The selectors in the block of a room mean the same as in a rule `@scope` of CSS whose root contains the room. So `.layia-room` stands for the room itself and for the rooms inside, and rules that CSS does not allow in `@scope`, such as `@import`, have no effect.
- In the block of a floor, `style from "{floor}.css"` names a file for [each of the floors](#several-floors-with-the-same-plan) that share it.
- A floor file can contain CSS in braces, but no `style from`. This way, the file of the building is enough to know all other files.

### CSS from other people

CSS can load images and other files from the network, and CSS inside a web page also changes the rest of the page. A program that draws maps from people it does not trust SHOULD prevent both.

## Limits

A file can contain 100,000 statements, counted as if every room of a run and every floor had its own statement with its own block. The contents of floor files count as well. A file with more is an error on the line where the number is exceeded.

A parser MAY also report an error for a file that would need too much time or memory for another reason, such as a very long name that is repeated by a range.
:::
:::kiritan{locale=ja}
### 連番

並びの中では、`[101..108]` と書くと `[101]` から `[108]` までの 8 つの名前になります。階の記号では、`5..7` と書くと `5,6,7` になります。

- 両端には、`[Room A-1..Room A-12]` のように、同じ文字の後ろに 1 桁から 9 桁の数字を書きます。数字の前の文字はなくてもかまいません。文字は、`\` を取り除く前の、書いてあるとおりの形で比べます。
- 1 つ目の数のほうが大きければ、減っていく順になります。
- `[E01..E12]` のように数の先頭に余分な 0 があるときは、両端の桁数をそろえます。間の数字も、すべてその桁数になります。
- `..` の隣に空白は書けません。

## 経路

```text
floor 1 {
  [Lobby] #lobby at 0,0 8x6 {
    door at 8,3
  }
  [Escalator] #escalator at 8,0 2x6 { pass: "up" }
}
floor 2 {
  [Escalator] #escalator at 8,0 2x6 {
    pass: "up"
    door at 0,3
  }
  [Room A] #room-a at 0,0 8x6
}

route [Highlights] 1#lobby 2#escalator #room-a .tour { alt: "Takes about 40 minutes" }
```

ある場所から別の場所へどう行けるかは、部屋、扉、`pass` から決まります。たとえば、入口から来訪者の探している部屋までの行き方を、プログラムが自動で見つけられます。展示を見る順番のように、書き手が勧めたい経路は `route` で書けます。

### 建物の中の通り方

通り道は、場所から場所へ進みます。場所とは、「[扉がつなぐ場所](#扉がつなぐ場所)」で挙げたものと、点のことです。次のところを通れます。

- 扉。その扉がつなぐ場所の間を通れます。
- どの扉にも面していない部屋と、そのまわりの場所の間。まわりの場所とは、その部屋を書いたブロックの部屋か階のことです。
- 点と、その点のある場所や、点が面している場所の間。
- 違う階にある、同じ ID の部屋や点の間。両方の [`pass`](#通れるところを決める) にある向きにだけ通れます。行き先は、その ID に `"up"` か `"down"` が付いている階のうち、その向きでいちばん近い階です。`level` が同じ階どうしでは、ファイルで先に書いたほうを下の階とみなします。

同じ ID を付けただけでは、階どうしはつながりません。どの階の廊下にも同じ ID を付けたとき、天井を通り抜けて上の階へ行けることにはなりません。

同じ階の場所から点に来た通り道は、その階の別の場所には進めません。

点がどの場所にあるかは、[扉がつなぐ場所](#扉がつなぐ場所)と同じ方法で調べます。違うのは次の 2 点です。正方形の全体が 1 つの部屋の内側にあれば、点はその部屋にあります。どの部屋にも面しておらず、階の縁にもなければ、点は階にあります。ただし、階に輪郭があり、点がどの輪郭の内側にもなければ、階の外にあります。

どの通り道がいちばんよいかは、この仕様では定めません。

### 通れるところを決める

扉のブロックに `pass` を書くと、通れるところを減らせます。部屋のブロックでは、その部屋からほかの階へ行けることも表せます。

| 値 | 場所 | 意味 |
| --- | --- | --- |
| `"none"` | 扉 | 扉を通れない。 |
| `"in"` | 扉 | 扉を書いたブロックの部屋に入る向きにだけ通れる。階のブロックに書くと、外からほかの場所へ入る向きにだけ通れる。 |
| `"out"` | 扉 | 逆の向きにだけ通れる。 |
| `"none"` | 部屋 | その部屋から出発したり、その部屋に着いたりはできるが、通り抜けられない。 |
| `"up"` | 部屋 | エスカレーターのように、上の階にある同じ ID の部屋へ行ける。行き先の部屋にも `"up"` が要る。 |
| `"down"` | 部屋 | 逆に、下の階にある同じ ID の部屋へ行ける。 |

- 階段やエレベーターは上にも下にも行けるので、`pass: "up", "down"` と書きます。どちらを先に書いてもかまいません。
- 表にない値はエラーです。表にない場所に書いた値もエラーです。一緒に書けるのは `"up"` と `"down"` だけで、同じ値を 2 回書くとエラーです。
- `pass: "none"` を書いた扉も、部屋に面した扉として数えます。そのため、扉がそれだけの部屋には、まわりの場所からも入れません。
- エレベーターが止まらない階では、`pass` を書きません。通り道は、その階を飛ばして進みます。
- ホールの上の吹き抜けには、ホールと同じ ID を付けられます。`pass` を書かなければ、空中を通って上の階へ行けることにはなりません。

### 勧める経路

```text
route [名前] 階#ID 階#ID ... .種類 { ... }
```

`route` は、階の中ではなくファイルに直接書きます。経路に出てくる階より前に書いてもかまいません。

- 要素は、いつもこの順に書きます。名前と、2 つ以上の立ち寄り先が必須です。空の名前はエラーですが、同じ名前の経路がいくつあってもかまいません。
- 立ち寄り先は、階の記号、`#`、その階にある部屋か点の ID を、空白を入れずに並べたものです。`#cafe` のように階の記号を省くと、1 つ前の立ち寄り先と同じ階になります。最初の立ち寄り先では省けません。
- 存在しない立ち寄り先はエラーです。同じ立ち寄り先を 2 回続けて書くのもエラーですが、あとで同じところに戻ることはできます。
- 違う種類をいくつも付けられます。ブロックには情報だけを書けます。
- 立ち寄り先から次の立ち寄り先までの行き方は、経路には書きません。それは「[建物の中の通り方](#建物の中の通り方)」で決まります。

## 言語

```text
language: "ja"
building: "本部棟"
building-en: "Main Building"
floor 1 [1階] {
  name-en: "First floor"
  [図書館] at 0,0 4x3 {
    name-en: "Library"
    name-zh-hant: "圖書館"
  }
}
```

ファイルの冒頭の `language` は、ファイルに書いた名前や説明がどの言語かを表します。ほかの言語での名前や説明は、言語タグで終わるキーに書きます。

- ファイルの冒頭の `building-en` は、建物の英語名です。
- 階、部屋、経路のブロックの `name-en` は、その英語名です。
- `alt-en` は、英語の `alt` です。`alt` を書けるところならどこにでも書けます。

決まりは次のとおりです。

- 言語タグは、`en`、`zh-hant`、`pt-br` のような [BCP 47](https://www.rfc-editor.org/info/bcp47) の形で、小文字で書きます。2 文字か 3 文字の英字の後ろに、`-` と 1 文字から 8 文字の英数字の組をいくつでも続けられます。その言語が実際にあるかは、パーサーは調べません。
- 翻訳には、元の文字が要ります。名前が空の部屋や、名前のない階に `name-en` を書くとエラーです。`alt` がないのに `alt-en` を書いてもエラーです。
- ファイルの言語への翻訳はエラーです。空の翻訳や、空白とタブだけの翻訳もエラーです。
- `{floor}` は、ほかの文字列と同じように使えます。`name-en` では、名前と同じように [`{wrap}`](#名前を折り返す場所) も使えます。
- 利用者の言語の翻訳がないとき、プログラムは、`pt-br` に対する `pt` のような短いタグの翻訳を探すべきです。それもなければ、タグの付かない名前や説明を使うべきです (SHOULD)。

`alias` には翻訳がありません。どの言語の言葉でも、そのまま書けます。

## 別の建物とのつながり

```text
floor 2 {
  [Bridge to the main building] #bridge at 40,4 8x2 { link: "main.layia" 3#bridge }
}
```

1 つのファイルには 1 つの建物を書きますが、渡り廊下や地下通路が別の建物に続いていることがあります。部屋のブロックに `link` を書くと、その部屋の続きが別の建物にあることを表します。2 つの建物が接しているところなどでは、点にも書けます。

- 文字列には、別の建物の `.layia` ファイルのパスを書きます。階ごとのファイルに分かれた建物でも、建物のファイルを指します。
- その後ろに、[経路](#勧める経路)の立ち寄り先と同じ書き方で、どの部屋に続くかを書けます。`#bridge` のように階の記号を省くと、この階と同じ記号の階にある部屋を指します。
- 両方のファイルを持つプログラムは、この部屋からその部屋へ[通り道](#建物の中の通り方)をつなげられます。逆の向きには、別の建物のファイルにも `link` が要ります。戻れない場合を除いて、書いておくべきです (SHOULD)。
- パーサーは、別の建物のファイルを開きません。存在しないファイルや部屋を指していても、エラーにはなりません。
- 2 つのファイルの間に、ほかの関係はありません。位置、階の記号、`level`、`unit` は、違っていてもかまいません。

### パス

パスは、それを書いたファイルを基準にします。`"north/main.layia"` のように、フォルダーの名前とファイルの名前を `/` で区切って並べます。

- ファイルの名前は、`.layia` で終わります。[`style`](#スタイル) では `.css` で終わります。どちらも、その前に 1 文字以上が要ります。
- `..` は 1 つ上のフォルダーを表します。`"../../main.layia"` のように、先頭にだけ書けます。`.` はフォルダーとして書けません。
- 空の部分は作れないので、`/` で始まるパスは書けません。タブと、`\`、`:`、`?`、`#`、`%`、`*`、`<`、`>`、`|`、`"` も使えません。フォルダー名の末尾に、空白と `.` は書けません。そのため、Web サイトのアドレスとドライブの名前は書けません。Windows のファイル名に使えない文字も書けません。
- 大文字と小文字は、フォルダーやファイルの実際の名前のとおりに書きます。違っていても読めるのは、一部のコンピューターだけです。
- ファイルを開くプログラムは、利用者が選んだフォルダーの外へ出るパスをたどるべきではありません (SHOULD NOT)。

## スタイル

```text
building: "Example Library"

floor 1 { [Lobby] #lobby at 0,0 12x8 .hall }

style from "library.css"
style {
  .hall { fill: #cfe3f5 }
  #lobby { stroke: crimson }
}
```

`style` には、地図を描くプログラムのための CSS か、CSS ファイルのパスを書きます。変わるのは地図の見た目だけです。`style` がなくても、ファイルのほかの部分の意味は同じです。

- `style` は、ファイルの直下、階のブロック、部屋のブロックに書けます。書いた場所によって、[CSS を適用する範囲](#ブロックの中のスタイル)が変わります。同じ場所のほかの文より前にも後ろにも書けますが、情報より前には書けません。
- `from` の後ろには、CSS ファイルの[パス](#パス)を文字列で書きます。`style` に書いていない CSS ファイルは、同じフォルダーにあっても使ってはなりません (MUST NOT)。
- `{` と `}` の間は、Layia ではなく CSS です。コメントは `/* ... */` と書き、`;` と `//` の意味も CSS と同じです。`from` と波括弧は、どちらか一方だけを書きます。
- `{` を閉じるのは、`\` でエスケープされていない `}` のうち、CSS の文字列、コメント、別の波括弧の組のどれにも入っていない最初のものです。
- 閉じていない文字列とコメントはエラーです。文字列を次の行に続けられるのは、`\` の後ろだけです。CSS のほかの間違いは、パーサーは調べません。
- `url()` のアドレスに引用符、波括弧、`/*` が入るときは、アドレスを引用符で囲みます。囲まなければ、これらの文字は CSS のほかの場所と同じ意味になります。
- 同じファイルやブロックに、`style` はいくつでも書けます。Web ページにいくつも書いた `<style>` と同じように、それぞれを別のスタイルシートとして、ファイルに書いた順に使います。後ろの `style` で、前の `style` の指定を上書きできます。
- パーサーに CSS ファイルは要りません。存在しないファイルを指していても、エラーにはなりません。ただし、地図を描くプログラムは、そのことを知らせるべきです (SHOULD)。

### CSS が当たるもの

この CSS を使うプログラムは、SVG か、同じ CSS のプロパティを使えるもので地図を描き、次のクラスと ID を付けるべきです (SHOULD)。

| セレクター | 要素 |
| --- | --- |
| `.hall` のような `.種類` | その種類の部屋、扉、窓のすべて |
| `#lobby` のような `#ID` | その ID の部屋 |
| `.layia` | 図の全体 |
| `.layia-outline` | 階の形 |
| `.layia-room` | 点を除くすべての部屋 |
| `.layia-point` | すべての点 |
| `.layia-door`、`.layia-window` | すべての扉、すべての窓 |
| `.layia-name` | 部屋か点の名前 |

プログラムが持つスタイルシートの色は、`.layia` に書いた次の変数から取るべきです (SHOULD)。`.layia { --layia-room: white }` と書くと、すべての部屋の色が一度に変わります。

| 変数 | 色 |
| --- | --- |
| `--layia-background` | 地図の背景 |
| `--layia-floor` | 輪郭の内側の階 |
| `--layia-room` | 部屋 |
| `--layia-wall` | 階と部屋のまわりの線 |
| `--layia-door`、`--layia-window` | 扉、窓 |
| `--layia-point` | 点 |
| `--layia-text` | 名前 |

この CSS は、プログラムが持つスタイルシートの後ろに置きます。詳細度が同じなら、この CSS が優先されます。利用者が CSS を差し替えたり、使わないようにしたりできてもかまいません。

### ブロックの中のスタイル

```text
floor 1 {
  [ホール] at 0,0 10x9 .hall {
    door at 10,4
    style { .layia-room { fill: #fbe6cd } }  // この部屋だけ
  }
  [中庭] at 10,0 6x9 .garden
  style { .garden { fill: #dfeed8 } }  // この階だけ
}
```

- 階のブロックに書いた `style` は、その階の図だけに適用します。複数の階で同じブロックを使うときは、それぞれの階に適用します。
- 部屋のブロックに書いた `style` は、その部屋と、ブロックの中にあるものだけに適用します。部屋の形と名前、扉、窓、中の部屋と、さらにその中にあるものです。複数の部屋で同じブロックを使うときは、それぞれの部屋に適用します。点にも `style` を書けます。
- 詳細度が同じなら、ファイルの直下の `style` より階の `style` が、階の `style` より部屋の `style` が優先されます。部屋どうしでは、内側の部屋の `style` が優先されます。同じブロックの中では、後ろの `style` が優先されます。
- 部屋のブロックに書いたセレクターの意味は、その部屋を含む要素を起点にした CSS の `@scope` の中と同じです。`.layia-room` は、その部屋と中の部屋を表します。`@import` のように CSS が `@scope` の中で認めていない規則は、効果がありません。
- 階のブロックに `style from "{floor}.css"` と書くと、そのブロックを使う[それぞれの階](#同じ間取りの階)で別のファイルを指せます。
- 階のファイルには、波括弧に入れた CSS は書けますが、`style from` は書けません。建物のファイルだけを読めば、ほかに必要なファイルがすべて分かるようにするためです。

### ほかの人が書いた CSS

CSS は、画像などのファイルをネットワークから読み込めます。また、Web ページに入れた CSS は、ページのほかの部分も変えます。信頼できない人の地図を描くプログラムは、どちらも防ぐべきです (SHOULD)。

## 上限

1 つのファイルに書ける文は 100,000 個までです。並びの中の部屋と、まとめて書いた階は、それぞれを別の文とブロックで書いたものとして数えます。階のファイルの中身も数えます。超えると、超えた行のエラーになります。

ほかの理由で読むのに時間やメモリがかかりすぎるファイルも、パーサーはエラーにしてかまいません (MAY)。たとえば、とても長い名前を連番で繰り返したファイルです。
:::

:::kiritan{locale=en}
## Errors

Anything that does not follow this specification is an error. A parser MUST report an error with the number of the line it is on, counted from 1, and MUST NOT present the file as valid. If the line is in a floor file, it MUST also say in which one. It MAY report more than one error.

| Mistake | Line to report |
| --- | --- |
| A block or the CSS of a `style` that is never closed | The line of its `{`. If there are several, the innermost one |
| A name or string that is not closed on its line | The line where it starts. For a string in CSS that continues with a `\`, the last line of the string |
| A comment in CSS that is never closed | The line where it starts |
| A key, label, ID, or kind that is used twice | The line of the second one |
| A floor file that is missing, or a floor file without a `level` that the floor needs | The `floor` statement |
| Anything else | The line where the mistake is |

The wording of messages is not specified.

## Warnings

A warning is about something that is valid but probably a mistake. It has one of these codes, and the number of a line, with the floor file if the line is in one:

| Code | Condition | Line |
| --- | --- | --- |
| `rooms-overlap` | Two rooms in the same block share a place. | The room that comes later |
| `room-outside` | A room is not completely inside the room whose block it is in. | The inner room |
| `cut-misses` | A `cut` has nothing in common with the shape and the `add` statements of its room or outline. | The `cut` |
| `add-apart` | An `add` touches no other part of its room or outline. | The `add` |
| `sides-cross` | The sides of a polygon cross, so that they surround some place more than once or in both directions. | The statement with the polygon |
| `shape-empty` | A polygon has no inside, because its sides go back the same way. Or the `cut` statements of a room or an outline leave nothing of it. | The statement with the polygon, or the room or outline |
| `wall-missing` | A door or a window is not on a wall. In the block of a room, none of the places on its sides is that room or a room inside it. | The door or window |
| `door-unclear` | A door connects more than two places, or its `pass` is `"in"` or `"out"` and gives no direction. This is so if the room whose block it is in is not on a side of the door. In the block of a floor, it is so if the outside is not on a side of it. | The door |
| `route-broken` | There is no way from one stop of a `route` to the next. | The `route` |

- Rooms that only share a wall do not overlap. The rooms of a run count as rooms of the block that contains the run.
- An area only counts if it is more than 0.1% of the smaller room, the inner room, the `cut`, everything that the sides of the polygon surround, or the shape before the `cut` statements. Close to this limit, programs can disagree, because they may calculate arcs in different ways.
- For `add-apart`, a part stands for the smallest rectangle around it with horizontal and vertical sides. Two parts touch if their rectangles have at least one point in common.
- A point does not overlap anything. It is outside a room if it is outside the smallest rectangle around the whole shape of that room, including every `add`, with horizontal and vertical sides.
- Being outside the outline of a floor causes no warning.
- One warning for each line and code is enough.

### Intended warnings

```text
floor 1 {
  [Shop] at 0,0 4x4 .shop {
    allow: "add-apart"
    add at 10,0 4x4
  }
  [Hall] at 0,5 12x8 .hall
  [Sign] at 5,6 2x1 { allow: "rooms-overlap" }
}
```

`allow` in the block of a room, an outline, a door, a window, or a route gives the codes of warnings that are intended. A checker MUST NOT report these warnings for the statement with the block itself or for an `add` or a `cut` in the block.

- Rooms, doors, and windows in the block of the room are not included. Each of them can have its own `allow`.
- For `rooms-overlap`, it is enough if one of the two rooms has the `allow`. If the room also overlaps others, those overlaps are allowed too.
- Each string is written like a word. Anything else is an error.
- A code that a program does not know is not an error and has no effect, because other checkers can have their own codes.

## Conformance

A file is valid if nothing in it is an error. Warnings make no difference.

- A **parser** reads files. It MUST report an error for a file that is not valid, and MUST NOT report one for a valid file, except as described in [Limits](#limits). What it says about the contents of a file MUST agree with this specification. It does not have to offer all of the contents.
- A **checker** is a parser that also reports warnings. It MUST report the warnings of this specification, except [intended ones](#intended-warnings), and no others, unless their code starts with `x-`. If it gives up on a file that would take too much time, it MUST say so.
- A **formatter** writes the file again. The new file MUST have the same contents and the same comments, and SHOULD follow the [canonical style](#canonical-style). A formatter can work on one file at a time, such as a floor file without its building. It MUST report an error if it cannot split the file into statements and blocks. It does not have to report other errors, but a file that is not valid MUST NOT become valid.

Each of them gives the expected outcome for all [conformance tests](#conformance-tests) that apply to it. The tests cannot cover everything, so passing them is not enough. If a test and this document disagree, this document is correct.
:::
:::kiritan{locale=ja}
## エラー

この仕様に従っていないものは、すべてエラーです。パーサーは、1 から数えた行番号を付けてエラーを知らせなければならず (MUST)、そのファイルを正しいものとして扱ってはなりません (MUST NOT)。階のファイルの行なら、どのファイルかも知らせなければなりません (MUST)。複数のエラーをまとめて知らせてもかまいません (MAY)。

| 間違い | 知らせる行 |
| --- | --- |
| 閉じていないブロックや `style` の CSS | `{` のある行。いくつもあれば、いちばん内側のもの |
| 同じ行で閉じていない名前や文字列 | 名前や文字列が始まる行。CSS で `\` を使って次の行に続けた文字列なら、その最後の行 |
| 閉じていない CSS のコメント | コメントが始まる行 |
| 2 回使ったキー、階の記号、ID、種類 | 2 つ目の行 |
| 見つからない階のファイル。`level` が要るのに書いていない階のファイル | `floor` の文 |
| そのほか | 間違いのある行 |

メッセージの文面は定めません。

## 警告

警告は、書き方は正しくても、間違いの疑いが強いところを知らせるものです。次のどれかのコードと、行番号を付けます。階のファイルの行なら、そのファイルも示します。

| コード | 条件 | 行 |
| --- | --- | --- |
| `rooms-overlap` | 同じブロックの 2 つの部屋が重なっている。 | 後に書いた部屋 |
| `room-outside` | 部屋の一部か全部が、その部屋を書いたブロックの部屋からはみ出している。 | 中の部屋 |
| `cut-misses` | `cut` が、部屋や階の輪郭自身の形にも `add` にも重なっていない。 | `cut` |
| `add-apart` | `add` が、同じ部屋や階の輪郭のほかの部分に接していない。 | `add` |
| `sides-cross` | 多角形の辺どうしが交わり、2 重に囲まれた場所か、逆向きに囲まれた場所ができている。 | 多角形のある文 |
| `shape-empty` | 多角形の辺が同じところを往復していて、内側がない。または、部屋や階の輪郭が `cut` ですべて切り取られている。 | 多角形のある文。または、部屋か階の輪郭 |
| `wall-missing` | 扉や窓が壁の上にない。部屋のブロックに書いた扉や窓では、その部屋にも、その中の部屋にも面していない。 | 扉か窓 |
| `door-unclear` | 扉が 3 つ以上の場所をつないでいる。または、`pass` が `"in"` か `"out"` なのに向きが決まらない。部屋のブロックに書いた扉ではその部屋が、階のブロックに書いた扉では階の外が、扉に面していないときである。 | 扉 |
| `route-broken` | `route` の立ち寄り先から次の立ち寄り先まで、通り道がない。 | `route` |

- 壁を共有するだけの部屋は、重なっているとはみなしません。並びの中の部屋は、並びを書いたブロックの部屋として扱います。
- 面積は、0.1% を超えるときだけ、あるものとして扱います。比べる相手は、小さいほうの部屋、中の部屋、`cut`、多角形の辺が囲む全体、`cut` で切り取る前の形です。円弧の計算方法はプログラムによって違ってもよいので、この境目の近くでは結果が分かれることがあります。
- `add-apart` では、それぞれの部分を、水平と垂直の辺でちょうど囲む長方形に置き換えて調べます。長方形どうしに共通の点が 1 つでもあれば、接しているとみなします。
- 点は、何とも重なりません。`add` も含めた部屋の形全体を、水平と垂直の辺でちょうど囲む長方形の外にあるときに、はみ出しているとみなします。
- 階の輪郭からはみ出しても、警告はしません。
- 同じ行の同じコードの警告は、1 つで十分です。

### 警告を止める

```text
floor 1 {
  [売店] at 0,0 4x4 .shop {
    allow: "add-apart"
    add at 10,0 4x4
  }
  [ホール] at 0,5 12x8 .hall
  [案内板] at 5,6 2x1 { allow: "rooms-overlap" }
}
```

わざとそうしているときは、部屋、階の輪郭、扉、窓、経路のブロックに `allow` を書き、警告のコードを並べます。検査ツールは、そのブロックを付けた文自身と、ブロックの中の `add` と `cut` について、書かれたコードの警告を出してはなりません (MUST NOT)。

- 部屋のブロックの中にある部屋、扉、窓の警告は止まりません。それぞれに `allow` を書けます。
- `rooms-overlap` は、重なっている 2 つの部屋のどちらかに `allow` があれば止まります。その部屋がほかの部屋とも重なっているときは、その警告も止まります。
- それぞれの文字列は、単語の書き方に従います。従わないものはエラーです。
- プログラムが知らないコードはエラーにならず、何も起こりません。ほかの検査ツールには独自のコードがあるかもしれないためです。

## 適合の条件

エラーになるところが 1 つもないファイルを、正しいファイルとします。警告があってもかまいません。

- **パーサー**はファイルを読むプログラムです。正しくないファイルではエラーを知らせなければならず (MUST)、正しいファイルでエラーを出してはなりません (MUST NOT)。例外は「[上限](#上限)」にあるものだけです。ファイルの内容として伝えることは、この仕様と一致しなければなりません (MUST)。内容のすべてを伝えなくてもかまいません。
- **検査ツール**は、警告も知らせるパーサーです。この仕様にある警告を、`allow` で[止めたもの](#警告を止める)を除いて、知らせなければなりません (MUST)。ほかの警告も出すときは、`x-` で始まるコードを付けなければなりません (MUST)。時間がかかりすぎるために検査をやめたときは、そのことを知らせなければなりません (MUST)。
- **整形ツール**は、ファイルを書き直すプログラムです。書き直したファイルの内容とコメントは、元のファイルと同じでなければなりません (MUST)。書き方は「[標準の書き方](#標準の書き方)」に従うべきです (SHOULD)。建物のファイルなしで階のファイルだけを整えるように、1 つのファイルだけを扱ってもかまいません。ファイルを文とブロックに分けられないときは、エラーを知らせなければなりません (MUST)。ほかのエラーは知らせなくてもかまいませんが、正しくないファイルを正しいファイルに変えてはなりません (MUST NOT)。

どのプログラムも、自分に当てはまる[適合テスト](#適合テスト)のすべてで、期待どおりの結果を出します。ただし、テストですべてを確かめることはできないので、テストに通るだけでは十分ではありません。テストとこの文書が食い違うときは、この文書が正しいものとします。
:::

:::kiritan{locale=en}
## Canonical style

A file can be written in any style that the rules above allow. A formatter SHOULD produce this one, so that files look the same everywhere:

- Each statement is on its own line, indented by two spaces for each block around it.
- A block that contains one statement is on one line: `{ alt: "Staff only" }`. If the block contains more statements or a comment, or if its only statement has a block of its own, it takes several lines. The length of the line makes no difference. An empty block is removed.
- The `;` at the end of a line is removed.
- Strings use `"`. A string that contains `"` but not `'` uses `'` instead, so that it needs no `\`.
- A `\` that is not needed is removed. In a name, `\.` beside another `.` stays, so that it does not look like a range. Both ends of a range keep the same ones.
- Spaces at the start and the end of a name are removed.
- `"up"` comes before `"down"` in `pass`.
- Parts of a statement are separated by one space. There is one space after `:` and after the `,` between strings, and two spaces before a comment that follows something else on the line.
- Comments and single blank lines stay. Several blank lines in a row become one. Blank lines at the start and the end of a file or a block are removed.
- Each line ends with a line feed, without spaces before it, and the file does not start with a byte order mark.
- The CSS between the braces of a `style` stays as it is, except that its lines end with a line feed. The braces stay even if there is no CSS.
:::
:::kiritan{locale=ja}
## 標準の書き方

上の決まりに従っていれば、どんな見た目で書いてもかまいません。どのファイルも同じ見た目になるように、整形ツールは次の書き方で出力すべきです (SHOULD)。

- 1 つの文を 1 行に書き、ブロックの入れ子 1 段につき半角の空白 2 つで字下げします。
- 中身の文が 1 つのブロックは、`{ alt: "Staff only" }` のように 1 行に書きます。文が 2 つ以上あるとき、コメントがあるとき、1 つだけの文がさらにブロックを持つときは、複数の行に分けます。行の長さは関係しません。空のブロックは取り除きます。
- 行の終わりの `;` は取り除きます。
- 文字列は `"` で囲みます。`"` を含み `'` を含まない文字列は、`\` が要らないように `'` で囲みます。
- 必要のない `\` は取り除きます。ただし、名前の中で別の `.` と隣り合う `\.` は、連番と見間違えないように残します。連番の両端では、同じ `\` を残します。
- 名前の先頭と末尾の空白は取り除きます。
- `pass` では、`"up"` を `"down"` より先に書きます。
- 文の要素は 1 つの空白で区切ります。`:` の後ろと、文字列を区切る `,` の後ろには空白を 1 つ、行の途中から始まるコメントの前には空白を 2 つ置きます。
- コメントと 1 行の空行は残します。続いた空行は 1 行にまとめます。ファイルとブロックの最初と最後の空行は取り除きます。
- どの行も改行 (LF) で終わり、その前に空白を残しません。ファイルの先頭に BOM は付けません。
- `style` の波括弧の中の CSS は、行の終わりを LF にするほかは、元のまま残します。CSS が空でも、波括弧は残します。
:::

:::kiritan{locale=en}
## Changes to the format

A file does not say which version of this specification it follows, and does not need to. From version 1.0.0 of the `layia` package on, the format only changes in these ways:

- A release can add keys, words, and other syntax. Such an addition only uses what was an error before, so every valid file stays valid and means the same.
- A part of the format is only removed, or replaced with another way to write it, if there is no other way to solve a problem. Two releases are needed:
  1. The first one deprecates it. It still works, but a checker reports the warning `deprecated` and says what to write instead. The release contains a command that rewrites files.
  2. A later release with a new major version removes it. It is an error from then on, and the message SHOULD name the command.
- What a valid file means never changes. Syntax that was removed is not used again for something else, so an old file can become an error but not a different map.

Corrections that make this document clearer can come with any release, and so can new warnings.

An older program reports an error for an addition that it does not know. The program has to be updated then, not the file.

## Extensions

Keys that start with `x-` are the only place for information that this specification does not cover. It will never define such a key.

- A name such as `x-library-shelf`, with the program or organization before the rest, is less likely to mean something else to another program. This is only a recommendation.
- The rest of the file MUST NOT depend on these keys. A program that ignores all of them still has a correct map.
- A parser MUST accept any key of this kind where the [table](#properties) allows it. It SHOULD give the keys and their values to the program that uses it.
- A program SHOULD ignore the ones that it does not know.

A parser MUST NOT accept any other addition to the format, not even as an option.

## Conformance tests

[`tests/`](../../../tests) contains pairs of files with the same name. The `.layia` file is the input, and the `.json` file is the expected outcome. Each input that has an error has only one. A `.layia` file without a `.json` file is a floor file of a test, which refers to it with a path.

- `{ "error": { "line": 4 } }` means that the parser reports an error on that line. If the line is in a floor file, there is also a `file` with its path, as in `{ "file": "1.layia", "line": 4 }`. Warnings have it in the same way.
- `{ "result": ... }` means that the file is valid and has these contents. The shape of this JSON is only for the tests. A parser can offer its results in any form.
- `{ "warnings": [{ "line": 4, "code": "rooms-overlap" }] }` means that the file is valid and causes exactly these warnings. They are in the order of their lines and, on the same line, in the alphabetical order of their codes. The other tests do not say whether a file causes warnings.

In a result, a key that is missing means that the file does not say anything about it.

| Key | Where | Value |
| --- | --- | --- |
| `language` | File | The language tag of the file |
| `building` | File | The name of the building |
| `names`, `alts` | File, floor, room, door, window, route | The translations of the name and of `alt`, with the language tags as keys: `{ "en": "Library" }`. Doors and windows only have `alts`, and files and floors only `names` |
| `unit` | File | The length of 1, in meters |
| `styles` | File, floor, room | The `style` statements written there, in the order of the file: `{ "css": "..." }` with the text between the braces, in which every line ends with a line feed, or `{ "file": "library.css" }` |
| `floors` | File | The floors, in the order of the file. Floors that share a plan are in the order of their labels in the list |
| `label`, `level`, `name` | Floor | The label, the level, and the name if there is one. The level is always present, even if it comes from the label |
| `file` | Floor | The path of its floor file, if it has one, with `{floor}` replaced |
| `outlines` | Floor | The outlines, in the order of the file. Each has `parts` and `cuts`, and can have `allow` |
| `routes` | File | The routes, in the order of the file |
| `rooms` | Floor, room | The rooms, in the order of the file |
| `elevations` | Room | A list with the places in its `elevation`, such as `{ "at": [5, 2], "elevation": 0.6 }`. If the elevation is only a number, `at` is the position of the room |
| `namePlace` | Room | The rectangle in its `name`, as a shape like those in `parts`. Only present if there is a `name` |
| `doors`, `windows` | Floor, room | The doors and the windows in its block, in the order of the file |
| `name` | Room, route | The name. It is `""` for a room without a name |
| `wrap` | Floor, room, route | The pieces of the name before, between, and after the places marked with `{wrap}`, such as `["心理学", "実験室"]`. Together, they are `name`. Only present if the name has such a place |
| `wraps` | Floor, room, route | The same for the translations in `names` that have such a place: `{ "en": ["Psychology ", "laboratory"] }` |
| `id`, `alias` | Room | A string and a list |
| `kinds`, `alt` | Room, door, window, route | A list and a string |
| `pass` | Room, door | For a room, a list of the values, with `"up"` before `"down"`. For a door, a string |
| `link` | Room | `{ "file": "main.layia", "floor": "3", "id": "bridge" }`. The label of the floor is there even if the file leaves it out. Without a stop, only `file` is there |
| `stops` | Route | The stops. `{ "floor": 1, "room": [2, 0] }` stands for the first room in the block of the third room of the second floor in `floors`, counted from 0 |
| `allow` | Room, outline, door, window, route | A list of codes, in the order of the file |
| `at` | Room, door, window | The position, counted from the origin of the floor |
| `to` | Door, window | The second position, counted in the same way |
| `between` | Door, window, point | The [places on its sides](#what-a-door-connects), or the places that a point is [in or next to](#ways-through-the-building), first the rooms in the order of the file. A room is `{ "room": [2, 0] }`, which stands for the first room in the block of the third room of the floor, counted from 0. The rest is `"floor"` and `"outside"`, in this order |
| `parts` | Room, outline | The paths of its own shape and of each `add`, in the order of the file. A point has no `parts` |
| `cuts` | Room, outline | The paths of each `cut`, in the order of the file |
| `custom` | File, floor, room, door, window, route | The keys that start with `x-`, and their values |

A path is a list that starts with a point. Each item after it is the end of the next side: a point for a straight line, or an object for an arc. Positions count from the origin of the floor, after every `turn`.

- The path of a rectangle starts at the top left corner and goes clockwise, as seen before any `turn`.
- The path of a circle or an ellipse starts at the top, as seen before any `turn`, and consists of two arcs clockwise.
- The path of a polygon has the points in the order of the file. If the last side is a straight line, it is left out.
- The path of a room in a ring starts at the outer end of the side where the room begins, follows the outer arc clockwise, goes to the inner arc or the center, and follows the inner arc back.
- An arc is `{ "arc": [RX, RY], "turn": ANGLE, "clockwise": BOOLEAN, "to": [X, Y] }`. RX and RY are the radii of its ellipse, and ANGLE is how far the ellipse is turned, in degrees, by all the turns around it. An arc longer than half of its circle or ellipse is split into two equal arcs, so that every arc in a result is at most half a circle or ellipse.

Numbers in a result are correct if they differ from the expected ones by less than 0.000001.
:::
:::kiritan{locale=ja}
## 形式の変更

ファイルには、この仕様のどのバージョンに従っているかを書きません。書く必要もありません。`layia` パッケージのバージョン 1.0.0 からは、形式を次のようにだけ変えます。

- キー、単語、そのほかの文法を足すことがあります。足すのは、それまでエラーだった書き方だけです。そのため、正しいファイルは正しいままで、意味も変わりません。
- 形式の一部を消したり、別の書き方に置き換えたりするのは、ほかに問題を解決する方法がないときだけです。必ず 2 つのリリースに分けます。
  1. 1 つ目のリリースで非推奨にします。書き方はそのまま使えますが、検査ツールは `deprecated` という警告を出し、代わりの書き方を知らせます。このリリースには、ファイルを書き換えるコマンドを入れます。
  2. それよりあとの、メジャーバージョンが上がるリリースで削除します。そこからはエラーになります。エラーのメッセージでは、書き換えるコマンドを示すべきです (SHOULD)。
- 正しいファイルの意味は変えません。削除した書き方に、別の意味を付け直すこともしません。古いファイルがエラーになることはあっても、違う地図になることはありません。

この文書を分かりやすくする訂正と、警告の追加は、どのリリースでも行います。

古いプログラムは、あとから足された書き方を知らないのでエラーにします。そのときに更新するのはプログラムで、ファイルを直す必要はありません。

## 拡張

この仕様にない情報を書ける場所は、`x-` で始まるキーだけです。この仕様で `x-` で始まるキーを定めることはありません。

- `x-library-shelf` のように、プログラムや組織の名前を先に書くと、ほかのプログラムで別の意味になることが少なくなります。これは推奨にすぎません。
- ファイルのほかの部分の意味を、これらのキーによって変えてはなりません (MUST NOT)。すべての `x-` のキーを無視するプログラムでも、正しい地図が得られるようにします。
- [表](#情報)で認めている場所にあれば、パーサーはどんな `x-` のキーも受け入れなければなりません (MUST)。キーと値は、パーサーを利用するプログラムに渡すべきです (SHOULD)。
- プログラムは、知らない `x-` のキーを無視すべきです (SHOULD)。

パーサーは、これ以外の形で形式を広げたものを受け入れてはなりません (MUST NOT)。設定で選べるようにすることも認めません。

## 適合テスト

[`tests/`](../../../tests) には、同じ名前のファイルの組があります。`.layia` が入力で、`.json` が期待する結果です。エラーになる入力には、間違いが 1 つだけあります。`.json` のない `.layia` は、テストの階のファイルです。入力の中のパスが、このファイルを指しています。

- `{ "error": { "line": 4 } }` は、パーサーがその行のエラーを知らせることを表します。階のファイルの行なら、`{ "file": "1.layia", "line": 4 }` のように、そのパスが `file` に入ります。警告でも同じです。
- `{ "result": ... }` は、ファイルが正しく、その内容を持つことを表します。この JSON の形はテストだけのもので、パーサーはどんな形で結果を返してもかまいません。
- `{ "warnings": [{ "line": 4, "code": "rooms-overlap" }] }` は、ファイルが正しく、ちょうどこれらの警告が出ることを表します。行の順に並べ、同じ行ではコードのアルファベット順に並べます。ほかのテストでは、警告が出るかどうかを示しません。

結果にないキーは、そのことがファイルに書かれていないという意味です。

| キー | 場所 | 値 |
| --- | --- | --- |
| `language` | ファイル | ファイルの言語タグ |
| `building` | ファイル | 建物の名前 |
| `names`、`alts` | ファイル、階、部屋、扉、窓、経路 | 名前と `alt` の翻訳。`{ "en": "Library" }` のように、言語タグをキーにする。扉と窓には `alts` だけ、ファイルと階には `names` だけがある |
| `unit` | ファイル | 1 の長さ。単位はメートル |
| `styles` | ファイル、階、部屋 | その場所に書いた `style` の文。ファイルに書かれた順。波括弧の中のテキストなら `{ "css": "..." }` で、行の終わりはどれも LF にする。ファイルなら `{ "file": "library.css" }` |
| `floors` | ファイル | 階。ファイルに書かれた順。まとめて書いた階は、記号を並べた順 |
| `label`、`level`、`name` | 階 | 記号、`level`、あれば名前。`level` は、記号から決まるときも必ずある |
| `file` | 階 | 階のファイルがあれば、そのパス。`{floor}` は置き換えてある |
| `outlines` | 階 | 階の輪郭。ファイルに書かれた順。それぞれ `parts` と `cuts` を持ち、`allow` を持つこともある |
| `routes` | ファイル | 経路。ファイルに書かれた順 |
| `rooms` | 階、部屋 | 部屋。ファイルに書かれた順 |
| `elevations` | 部屋 | `elevation` に書いた場所の並び。`{ "at": [5, 2], "elevation": 0.6 }` のように書く。`elevation` が数だけなら、`at` は部屋の位置になる |
| `namePlace` | 部屋 | `name` に書いた長方形。`parts` の中の形と同じ書き方をする。`name` があるときだけある |
| `doors`、`windows` | 階、部屋 | そのブロックに書いた扉と窓。ファイルに書かれた順 |
| `name` | 部屋、経路 | 名前。名前のない部屋では `""` |
| `wrap` | 階、部屋、経路 | 名前を `{wrap}` の場所で分けた並び。`["心理学", "実験室"]` のように、つなげると `name` になる。名前に `{wrap}` があるときだけある |
| `wraps` | 階、部屋、経路 | `names` の翻訳のうち、`{wrap}` のあるものを同じように分けたもの。`{ "en": ["Psychology ", "laboratory"] }` のように書く |
| `id`、`alias` | 部屋 | 順に、文字列、並び |
| `kinds`、`alt` | 部屋、扉、窓、経路 | 順に、並び、文字列 |
| `pass` | 部屋、扉 | 部屋では値の並びで、`"up"` を `"down"` より先に入れる。扉では文字列 |
| `link` | 部屋 | `{ "file": "main.layia", "floor": "3", "id": "bridge" }`。ファイルで省いた階の記号も入れる。立ち寄り先がなければ `file` だけになる |
| `stops` | 経路 | 立ち寄り先。`{ "floor": 1, "room": [2, 0] }` は、`floors` の 2 つ目の階の、3 つ目の部屋の、ブロックの中の 1 つ目の部屋を指す (0 から数える) |
| `allow` | 部屋、階の輪郭、扉、窓、経路 | コードの並び。ファイルに書かれた順 |
| `at` | 部屋、扉、窓 | 位置。階の原点から数える |
| `to` | 扉、窓 | 2 つ目の位置。数え方は同じ |
| `between` | 扉、窓、点 | [両側にある場所](#扉がつなぐ場所)。点では、[点のある場所と面している場所](#建物の中の通り方)。先に、部屋をファイルに書かれた順に並べる。部屋は `{ "room": [2, 0] }` のように表す。これは、階の 3 つ目の部屋の、ブロックの中の 1 つ目の部屋を指す (0 から数える)。残りは `"floor"`、`"outside"` の順に並べる |
| `parts` | 部屋、階の輪郭 | 自身の形と、それぞれの `add` の経路。ファイルに書かれた順。点には `parts` がない |
| `cuts` | 部屋、階の輪郭 | それぞれの `cut` の経路。ファイルに書かれた順 |
| `custom` | ファイル、階、部屋、扉、窓、経路 | `x-` で始まるキーとその値 |

形の経路は、点から始まる並びです。2 つ目からは、次の辺の終わりを表します。直線なら点、円弧ならオブジェクトです。位置は、すべての `turn` を当てはめたあとのもので、階の原点から数えます。

- 長方形の経路は、`turn` の前の向きで見て、左上の角から時計回りに進みます。
- 円と楕円の経路は、`turn` の前の向きで見て、いちばん上から時計回りに進む 2 つの円弧です。
- 多角形の経路は、ファイルに書かれた順に点を並べたものです。最後の辺が直線なら省きます。
- `ring` の中の部屋の経路は、部屋が始まる側の、外側の円弧の端から始まります。外側の円弧を時計回りに進み、内側の円弧か中心へ移り、内側の円弧を逆向きに戻ります。
- 円弧は `{ "arc": [RX, RY], "turn": 角度, "clockwise": 真偽値, "to": [X, Y] }` です。RX と RY は楕円の半径、角度は、外側のものも含めたすべての `turn` で楕円が回った角度 (度) です。円や楕円の半分より長い円弧は、同じ長さの 2 つに分けます。そのため、結果の円弧は、どれも円や楕円の半分以下になります。

結果の数は、期待する数との差が 0.000001 より小さければ正しいものとします。
:::

:::kiritan{locale=en}
## Grammar

This grammar uses ABNF (RFC 5234, with the case-sensitive strings of RFC 7405). The characters are Unicode code points. The rules above add conditions that the grammar does not express, such as where a key can be used.
:::
:::kiritan{locale=ja}
## 文法

次の文法は ABNF (RFC 5234。大文字と小文字を区別する文字列は RFC 7405) で書いています。文字は Unicode のコードポイントです。キーを書ける場所のように、文法では表していない条件は、上の説明で定めています。
:::

```abnf
file       = [%xFEFF] statements [comment]
statements = gap [statement *(separator gap statement) [*WSP ";"] gap]
separator  = *WSP (";" / [comment] newline)
gap        = *(WSP / [comment] newline)
comment    = "//" *(WSP / %x21-7E / non-ascii)
newline    = LF / CRLF

statement  = property / floor / outline / room / piece / opening / elevation
           / run / ring / run-room / skip / route / style / name-place
property   = word ":" *WSP (number / string *(*WSP "," *WSP string)
           / string 1*WSP [label] "#" word)
floor      = %s"floor" 1*WSP labels [1*WSP name]
             ([*WSP block] / 1*WSP %s"from" 1*WSP string)
outline    = %s"outline" 1*WSP place 1*WSP shape [*WSP block]
piece      = (%s"add" / %s"cut") 1*WSP place 1*WSP shape
room       = name [1*WSP "#" word] 1*WSP place [1*WSP shape]
             *(1*WSP "." word) [*WSP block]
opening    = (%s"door" / %s"window") 1*WSP %s"at" 1*WSP point
             [1*WSP %s"to" 1*WSP point] *(1*WSP "." word) [*WSP block]
elevation  = %s"elevation" 1*WSP number
             [1*WSP %s"at" 1*WSP point
             1*(1*WSP %s"to" 1*WSP number 1*WSP %s"at" 1*WSP point)]
name-place = %s"name" 1*WSP %s"at" 1*WSP point 1*WSP extent
run        = (%s"row" / %s"column") 1*WSP %s"at" 1*WSP point
             [1*WSP %s"each" 1*WSP size] *(1*WSP "." word) [*WSP block]
ring       = %s"ring" 1*WSP %s"at" 1*WSP point 1*WSP extent
             [1*WSP %s"inner" 1*WSP extent] [1*WSP %s"each" 1*WSP angle]
             *(1*WSP "." word) [*WSP block]
run-room   = name *(1*WSP name) [1*WSP "#" word] [1*WSP (size / angle)]
             *(1*WSP "." word) [*WSP block]
route      = %s"route" 1*WSP name 1*WSP label "#" word
             1*(1*WSP [label] "#" word) *(1*WSP "." word) [*WSP block]
style      = %s"style" (1*WSP %s"from" 1*WSP string / *WSP "{" css "}")
skip       = %s"skip" 1*WSP %s"to" 1*WSP (number / angle)
place      = %s"at" 1*WSP point [1*WSP %s"turn" 1*WSP angle]
shape      = size / %s"shape" 3*(1*WSP ["~"] point)
size       = extent [1*WSP %s"round"]
extent     = number %s"x" number
point      = number "," number
angle      = number %s"deg"
block      = "{" statements "}"

css        = *(css-char / css-string / css-comment / css-escape
           / "{" css "}")
css-char   = WSP / newline / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C / %x7E
           / non-ascii                    ; no "/" directly before "*"
css-string = DQUOTE *("'" / css-text) DQUOTE / "'" *(DQUOTE / css-text) "'"
css-text   = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7E / non-ascii
           / "\" (newline / WSP / %x21-7E / non-ascii)
css-comment = "/*" *(WSP / newline / %x21-7E / non-ascii) "*/"
                                          ; ends at the first "*/"
css-escape = "\" (newline / WSP / %x21-7E / non-ascii)

name       = "[" *(name-char / escape / placeholder) "]"
name-char  = WSP / %x21-5B / %x5E-7A / %x7C-7E / non-ascii
string     = DQUOTE *("'" / text-char / escape / placeholder) DQUOTE
           / "'" *(DQUOTE / text-char / escape / placeholder) "'"
text-char  = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C-7E / non-ascii
placeholder = %s"{floor}" / %s"{wrap}"
escape     = "\" (%x21-2F / %x3A-40 / %x5B-60 / %x7B-7E)

word       = lower *(lower / DIGIT / "-")
lower      = %x61-7A
labels     = label [".." label] *("," label [".." label])
label      = 1*(ALPHA / DIGIT / "-")
number     = ["-"] ("0" / %x31-39 *8DIGIT) ["." 1*6DIGIT]
non-ascii  = %xA0-2027 / %x202A-D7FF / %xE000-FEFE / %xFF00-FFFD
           / %x10000-10FFFF
```
