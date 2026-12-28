:::kiritan{locale=en}
# The LAYIA format
:::
:::kiritan{locale=ja}
# LAYIA の形式
:::

::kiritan{switcher}

:::kiritan{locale=en}
This is the specification of format version 0. Version 0 is unfinished and may change in incompatible ways. It covers files, floors, and rectangular rooms so far. [RFC 0002](../../rfcs/en/0002-goals-and-scope.md) lists what the first finished version will include.

If this document and its Japanese version disagree, this document is correct.

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT", and "MAY" are to be interpreted as described in BCP 14 (RFC 2119 and RFC 8174) when, and only when, they appear in all capitals.
:::
:::kiritan{locale=ja}
形式のバージョン 0 の仕様です。バージョン 0 は未完成で、互換性のない変更をする場合があります。今のところ、ファイル、階、長方形の部屋を扱います。完成した最初のバージョンに入れるものは [RFC 0002](../../rfcs/ja/0002-goals-and-scope.md) にあります。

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
format: 0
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

floor B1 [Basement] {
  [Archive] at 0,0 16x8 .storage
}
```

:::kiritan{locale=en}
## Files

- The file name ends with `.layia`.
- A file is encoded in UTF-8. A byte order mark at the start is ignored.
- A line ends with LF or CRLF.
- Control characters other than tab, LF, and the CR of a CRLF are errors. These are U+0000 to U+001F and U+007F.
- One file describes one building.
:::
:::kiritan{locale=ja}
## ファイル

- ファイル名は `.layia` で終わります。
- ファイルの文字コードは UTF-8 です。先頭の BOM は無視します。
- 行の終わりは LF か CRLF です。
- タブ、LF、CRLF の CR を除く制御文字 (U+0000〜U+001F と U+007F) はエラーです。
- 1 つのファイルに 1 つの建物を書きます。
:::

:::kiritan{locale=en}
## Statements and blocks

A file is a list of statements. A statement is a property, a floor, or a room.

- A statement ends at a line break, at `;`, at the `}` of the block it is in, or at the end of the file. A `;` can also be written before a line break or a `}`.
- A `;` with no statement before it is an error, as in `;;` or a line that starts with `;`. After the `}` of a block, another statement on the same line needs a `;` before it.
- A floor or a room can have a block, which is a list of statements between `{` and `}`. The `{` is on the same line as the floor or room it belongs to. The block can be on one line or span several.
- An empty block means the same as no block.
- Blocks can be nested up to 64 deep. The block of a floor counts as the first.
- In the file and in every block, properties come before floors and rooms.
- Spaces and tabs separate the parts of a statement. Indentation, blank lines, and the number of spaces have no meaning.

These two rooms have the same contents:
:::
:::kiritan{locale=ja}
## 文とブロック

ファイルは文の並びです。文には、情報、階、部屋の 3 種類があります。

- 文は、改行、`;`、その文を囲むブロックの `}`、ファイルの終わりのどれかで終わります。改行や `}` の前に `;` を書いてもかまいません。
- 前に文のない `;` はエラーです。`;;` や、`;` で始まる行がこれに当たります。ブロックの `}` のあとに同じ行で次の文を書くときは、間に `;` が要ります。
- 階と部屋にはブロックを付けられます。ブロックは、`{` と `}` で囲んだ文の並びです。`{` は、ブロックを付ける階や部屋と同じ行に書きます。ブロックは 1 行に書いても、複数の行に分けてもかまいません。
- 空のブロックは、ブロックがないのと同じ意味です。
- ブロックの入れ子は 64 段までです。階のブロックを 1 段目と数えます。
- ファイルでもブロックでも、情報は階や部屋より前に書きます。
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
:::
:::kiritan{locale=ja}
## コメント

`//` から行の終わりまではコメントです。文、`{`、`}` の後ろにも書けます。名前や文字列の中の `//` は、普通の文字として扱います。

同じ行でコメントの後ろにある `}` も、コメントの一部になります。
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
- In both, `{` is written as `\{`. A `{` without a `\` is reserved for placeholders and is an error.
- In a name, two dots in a row are written as `\.\.`. Two dots without a `\` are reserved for ranges and are an error.

`//`, `;`, and `}` need no `\` inside a name or a string.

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
- どちらの中でも、`{` は `\{` と書きます。`\` のない `{` は置き換えのために取ってあり、書くとエラーです。
- 名前の中で続く 2 つの点は `\.\.` と書きます。`\` のない `..` は連番のために取ってあり、書くとエラーです。

`//`、`;`、`}` は、名前や文字列の中でも `\` なしで書けます。

名前、文字列、単語では大文字と小文字を区別します。Unicode の正規化はせずに、文字ごとに比べます。
:::

:::kiritan{locale=en}
## Properties

A property is a key, a `:`, and a value. The key is a word. Numbers are written without quotation marks, and text is always a string.

| Key | Where | Value | Meaning |
| --- | --- | --- | --- |
| `format` | File | `0` | The format version. Required, and the first statement of the file. |
| `building` | File | String | The name of the building. |
| `alt` | Room | String | A description for people who cannot see the map. |
| `alias` | Room | One or more strings, separated by `,` | Other names to search for. |
| Starts with `x-` | File, floor, room | String or number | Information that the author defines. At least one character follows `x-`. |

- Any other key is an error, and so is a key in a place that the table does not list.
- The same key twice in one file header or one block is an error.
- A parser gives keys that start with `x-` to the program that uses it. This specification will never define such a key.
- A parser MUST report an error for a `format` that it does not support. It SHOULD NOT report other errors for that file, because the rules of the other version may differ.
:::
:::kiritan{locale=ja}
## 情報

情報は、キー、`:`、値の順に書きます。キーは単語です。数は引用符で囲まずに書き、文字は必ず文字列にします。

| キー | 場所 | 値 | 意味 |
| --- | --- | --- | --- |
| `format` | ファイル | `0` | 形式のバージョン。必須で、ファイルの最初の文にする。 |
| `building` | ファイル | 文字列 | 建物の名前。 |
| `alt` | 部屋 | 文字列 | 地図を見られない人に向けた説明。 |
| `alias` | 部屋 | 1 つ以上の文字列。`,` で区切る | 検索用の別名。 |
| `x-` で始まるキー | ファイル、階、部屋 | 文字列か数 | 書き手が独自に決めた情報。`x-` の後ろに 1 文字以上が要る。 |

- 表にないキーはエラーです。表にない場所に書いたキーもエラーです。
- ファイルの冒頭や 1 つのブロックに、同じキーを 2 回書くとエラーです。
- パーサーは、`x-` で始まるキーを、パーサーを利用するプログラムに渡します。この仕様で `x-` で始まるキーを定めることはありません。
- 対応していない `format` に対して、パーサーはエラーを出さなければなりません (MUST)。別のバージョンでは決まりが違うかもしれないので、そのファイルについてほかのエラーを出すべきではありません (SHOULD NOT)。
:::

:::kiritan{locale=en}
## Floors

```text
floor LABEL [NAME] { ... }
```

- The label is what the building uses to tell its floors apart, such as `1`, `B1`, `M2`, or `G`. It consists of ASCII letters, digits, and `-`.
- Two floors in one file cannot have the same label.
- The name is what the map shows. Without a name, the map shows the label. An empty name is an error.
- Floors are written in the file, not inside other floors or rooms. A file can have no floors.
:::
:::kiritan{locale=ja}
## 階

```text
floor 記号 [名前] { ... }
```

- 記号は、`1`、`B1`、`M2`、`G` のように、その建物で階を区別するためのものです。ASCII の英字、数字、`-` を使います。
- 1 つのファイルの中で、同じ記号の階は 1 つだけです。
- 名前は地図に表示するものです。名前がなければ、記号を表示します。空の名前はエラーです。
- 階はファイルに直接書きます。ほかの階や部屋の中には書けません。階のないファイルもエラーにはなりません。
:::

:::kiritan{locale=en}
## Rooms

```text
[NAME] #ID at X,Y WIDTHxHEIGHT .KIND { ... }
```

The parts are always in this order. Another order is an error, and the message SHOULD show the right one.

| Part | Required | Meaning |
| --- | --- | --- |
| `[NAME]` | Yes | The name of the room. `[]` is a room without a name. Several rooms can have the same name. |
| `#ID` | No | A word that identifies the room. |
| `at X,Y` | Yes | The position of the top left corner. X grows to the right, and Y grows downward. |
| `WIDTHxHEIGHT` | No | The size of the rectangle. Both numbers are greater than 0. Without a size, the room is a point, such as an entrance. |
| `.KIND` | No | A word for the kind of room. A room can have several different kinds, each with its own `.`. |

- There is no space around the `,` or the `x`, or after the `#` or the `.`.
- Rooms are written in the block of a floor or of another room. A point cannot contain rooms.
- X and Y count from the origin of the floor. In the block of a room, they count from the position of that room.
- The same ID cannot be used twice on one floor, including the rooms inside other rooms. The same ID on several floors stands for one thing that continues across them, such as a staircase.
- Any word can be a kind. An unknown kind is not an error.
:::
:::kiritan{locale=ja}
## 部屋

```text
[名前] #ID at X,Y 幅x高さ .種類 { ... }
```

要素は必ずこの順に書きます。違う順に書くとエラーです。エラーのメッセージでは、正しい順を示すべきです (SHOULD)。

| 要素 | 必須 | 意味 |
| --- | --- | --- |
| `[名前]` | はい | 部屋の名前。`[]` は名前のない部屋。同じ名前の部屋がいくつあってもよい。 |
| `#ID` | いいえ | 部屋を見分けるための単語。 |
| `at X,Y` | はい | 左上の角の位置。X は右へ、Y は下へ進むほど大きくなる。 |
| `幅x高さ` | いいえ | 長方形の大きさ。どちらも 0 より大きい数にする。大きさがなければ、入口のような点になる。 |
| `.種類` | いいえ | 部屋の種類を表す単語。違う種類をいくつも付けられ、それぞれの前に `.` を書く。 |

- `,` と `x` の前後、`#` と `.` の後ろに空白は書けません。
- 部屋は、階かほかの部屋のブロックに書きます。点の中に部屋は書けません。
- X と Y は階の原点から数えます。部屋のブロックの中では、その部屋の位置から数えます。
- 1 つの階で同じ ID を 2 回使うことはできません。ほかの部屋の中にある部屋も含めて数えます。違う階で同じ ID を使うと、階段のように、それらの階にまたがる 1 つのものを表します。
- 種類には、どんな単語でも使えます。知らない種類はエラーになりません。
:::

:::kiritan{locale=en}
## Errors

Anything that does not follow this specification is an error. A parser MUST report an error with the number of the line it is on, counted from 1, and MUST NOT present the file as valid. It MAY report more than one error.

| Mistake | Line to report |
| --- | --- |
| Missing `format` | The first statement, or line 1 if there is none |
| A block that is never closed | The line of its `{`. If there are several, the innermost one |
| A name or string that is not closed on its line | The line where it starts |
| A key, label, ID, or kind that is used twice | The line of the second one |
| Anything else | The line where the mistake is |

The wording of messages is not specified.
:::
:::kiritan{locale=ja}
## エラー

この仕様に従っていないものは、すべてエラーです。パーサーは、1 から数えた行番号を付けてエラーを知らせなければならず (MUST)、そのファイルを正しいものとして扱ってはなりません (MUST NOT)。複数のエラーをまとめて知らせてもかまいません (MAY)。

| 間違い | 知らせる行 |
| --- | --- |
| `format` がない | 最初の文の行。文がなければ 1 行目 |
| 閉じていないブロック | `{` のある行。いくつもあれば、いちばん内側のもの |
| 同じ行で閉じていない名前や文字列 | 名前や文字列が始まる行 |
| 2 回使ったキー、階の記号、ID、種類 | 2 つ目の行 |
| そのほか | 間違いのある行 |

メッセージの文面は定めません。
:::

:::kiritan{locale=en}
## Canonical style

A file can be written in any style that the rules above allow. A formatter SHOULD produce this one, so that files look the same everywhere:

- Each statement is on its own line, indented by two spaces for each block around it.
- A block that contains one statement is on one line: `{ alt: "Staff only" }`. If the block contains more statements or a comment, or if its only statement has a block of its own, it takes several lines. The length of the line makes no difference. An empty block is removed.
- The `;` at the end of a line is removed.
- Strings use `"`. A string that contains `"` but not `'` uses `'` instead, so that it needs no `\`.
- A `\` that is not needed is removed.
- Parts of a statement are separated by one space. There is one space after `:` and after the `,` between strings, and two spaces before a comment that follows something else on the line.
- Comments and single blank lines stay. Several blank lines in a row become one.
:::
:::kiritan{locale=ja}
## 標準の書き方

上の決まりに従っていれば、どんな見た目で書いてもかまいません。どのファイルも同じ見た目になるように、整形ツールは次の書き方で出力すべきです (SHOULD)。

- 1 つの文を 1 行に書き、外側のブロック 1 つにつき半角の空白 2 つで字下げします。
- 中身の文が 1 つのブロックは、`{ alt: "Staff only" }` のように 1 行に書きます。文が 2 つ以上あるとき、コメントがあるとき、1 つだけの文がさらにブロックを持つときは、複数の行に分けます。行の長さでは変わりません。空のブロックは取り除きます。
- 行の終わりの `;` は取り除きます。
- 文字列は `"` で囲みます。`"` を含み `'` を含まない文字列は、`\` が要らないように `'` で囲みます。
- 必要のない `\` は取り除きます。
- 文の要素は 1 つの空白で区切ります。`:` の後ろと、文字列を区切る `,` の後ろには空白を 1 つ、行の途中から始まるコメントの前には空白を 2 つ置きます。
- コメントと 1 行の空行は残します。続いた空行は 1 行にまとめます。
:::

:::kiritan{locale=en}
## Conformance tests

[`tests/`](../../tests) contains pairs of files with the same name. The `.layia` file is the input, and the `.json` file is the expected outcome. Each input that has an error has only one.

- `{ "error": { "line": 4 } }` means that the parser reports an error on that line.
- `{ "result": ... }` means that the file is valid and has these contents. The shape of this JSON is only for the tests. A parser can offer its results in any form.

In a result, a key that is missing means that the file does not say anything about it.

| Key | Where | Value |
| --- | --- | --- |
| `building` | File | The name of the building |
| `floors` | File | The floors, in the order of the file |
| `label`, `name` | Floor | The label, and the name if there is one |
| `rooms` | Floor, room | The rooms, in the order of the file |
| `name` | Room | The name. It is `""` for a room without a name |
| `id`, `kinds`, `alt`, `alias` | Room | A string, a list, a string, and a list |
| `at` | Room | The position, counted from the origin of the floor |
| `parts` | Room | The corners of the room, clockwise from the top left and counted from the origin of the floor. It is a list that contains one list of corners. A point has no `parts` |
| `custom` | File, floor, room | The keys that start with `x-`, and their values |

Numbers in a result are correct if they differ from the expected ones by less than 0.000001.
:::
:::kiritan{locale=ja}
## 適合テスト

[`tests/`](../../tests) には、同じ名前のファイルの組があります。`.layia` が入力で、`.json` が期待する結果です。エラーになる入力には、間違いが 1 つだけあります。

- `{ "error": { "line": 4 } }` は、パーサーがその行のエラーを知らせることを表します。
- `{ "result": ... }` は、ファイルが正しく、その内容を持つことを表します。この JSON の形はテストだけのもので、パーサーはどんな形で結果を返してもかまいません。

結果にないキーは、そのことがファイルに書かれていないという意味です。

| キー | 場所 | 値 |
| --- | --- | --- |
| `building` | ファイル | 建物の名前 |
| `floors` | ファイル | 階。ファイルに書かれた順 |
| `label`、`name` | 階 | 記号と、あれば名前 |
| `rooms` | 階、部屋 | 部屋。ファイルに書かれた順 |
| `name` | 部屋 | 名前。名前のない部屋では `""` |
| `id`、`kinds`、`alt`、`alias` | 部屋 | 順に、文字列、並び、文字列、並び |
| `at` | 部屋 | 位置。階の原点から数える |
| `parts` | 部屋 | 部屋の角を、左上から時計回りに、階の原点から数えて並べたもの。角の並びを 1 つ入れた並びになる。点には `parts` がない |
| `custom` | ファイル、階、部屋 | `x-` で始まるキーとその値 |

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

statement  = property / floor / room
property   = word ":" *WSP (number / string *(*WSP "," *WSP string))
floor      = %s"floor" 1*WSP label [1*WSP name] [*WSP block]
room       = name [1*WSP "#" word] 1*WSP %s"at" 1*WSP number "," number
             [1*WSP number %s"x" number] *(1*WSP "." word) [*WSP block]
block      = "{" statements "}"

name       = "[" *(name-char / escape) "]"
name-char  = WSP / %x21-5B / %x5E-7A / %x7C-7E / non-ascii
string     = DQUOTE *("'" / text-char / escape) DQUOTE
           / "'" *(DQUOTE / text-char / escape) "'"
text-char  = WSP / %x21 / %x23-26 / %x28-5B / %x5D-7A / %x7C-7E / non-ascii
escape     = "\" (%x21-2F / %x3A-40 / %x5B-60 / %x7B-7E)

word       = lower *(lower / DIGIT / "-")
lower      = %x61-7A
label      = 1*(ALPHA / DIGIT / "-")
number     = ["-"] ("0" / %x31-39 *8DIGIT) ["." 1*6DIGIT]
non-ascii  = %x80-D7FF / %xE000-10FFFF
```
