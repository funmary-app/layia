:::kiritan{locale=en}
# LAYIA RFC 0002: Goals and scope
:::
:::kiritan{locale=ja}
# LAYIA RFC 0002: 目標と範囲
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Accepted
- Created: 2026-12-28
- Format version: none
- Discussion: https://github.com/funmary-app/layia/pull/1
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Accepted
- 作成日: 2026-12-28
- 対象の形式のバージョン: なし
- 議論: https://github.com/funmary-app/layia/pull/1
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

LAYIA (Layout Annotation for Yards, Interiors and Areas) is a plain-text format for building guide maps: the kind of map that shows visitors which floor a room is on and what is next to it. This document sets the goals that later RFCs are judged against, and draws the line between what the format covers and what it leaves to other tools. It does not define any syntax.
:::
:::kiritan{locale=ja}
## 概要

LAYIA (Layout Annotation for Yards, Interiors and Areas) は、建物の案内図を書くためのテキスト形式です。案内図とは、部屋が何階にあり、隣に何があるかを来訪者に示す地図のことです。この文書では、あとの RFC を評価する基準になる目標を定め、形式が扱うものと、ほかのツールに任せるものを分けます。文法は定めません。
:::

:::kiritan{locale=en}
## Motivation

LAYIA started from the campus map in [Funmary](https://github.com/funmary-app/funmary), an unofficial app for students of Future University Hakodate. That map is written as coordinates in TypeScript source code. Only a programmer working on the app can edit it, no other tool can read it, and a reviewer cannot tell from a line of numbers which room has moved.

Other buildings have the same problem. A guide map is usually kept as an image or a drawing file. When a room is renamed, someone has to find the original file and the program that opens it, and the change cannot be reviewed as text.

A guide map needs much less than an architectural drawing. It needs floors, rooms, names, rough shapes, and how rooms connect. A format limited to those can be small enough to write in a text editor.
:::
:::kiritan{locale=ja}
## 動機

LAYIA は、公立はこだて未来大学の学生向けの非公式アプリ [Funmary](https://github.com/funmary-app/funmary) の学内マップから始まりました。このマップは、TypeScript のソースコードに座標で書かれています。編集できるのはアプリを開発するプログラマーだけで、ほかのツールでは読めません。レビューする人が数字の行を見ても、どの部屋が動いたのかは分かりません。

ほかの建物にも同じ問題があります。案内図は、画像や作図ソフトのファイルで管理されることがほとんどです。部屋の名前が変わると、元のファイルとそれを開けるソフトを探すことになり、変更をテキストとしてレビューすることもできません。

案内図に必要な情報は、建築の図面よりずっと少なく、階、部屋、名前、おおまかな形、部屋どうしのつながりで足ります。それだけに絞った形式なら、テキストエディターで書けるほど小さくできます。
:::

:::kiritan{locale=en}
## Goals

1. **Small diffs.** A small change to a building is a small change to the file. Renaming a room changes one line.
2. **Little effort to write.** People and AI models can both write it without calculating the corners of every room or repeating the same information.
3. **Readable as text.** A reader can tell which rooms a floor has and how they are arranged without drawing the map. The text does not have to look like the map.
4. **Any building.** The format works for homes, hotels, museums, schools, and stadiums. It handles round rooms, slanted wings, courtyards, and floors that are not numbered 1, 2, 3. No type of building gets special treatment.
5. **Room to extend.** Authors can add comments, descriptions for people who cannot see the map, and information of their own.
6. **One format.** There are no dialects. Differences that do not change the meaning, such as the kind of quotation mark or where a line breaks, are allowed, and the formatter turns them into one style. The same shape can sometimes be built in more than one way, for example an L-shaped room as a polygon or as two rectangles. Mistakes are reported as errors instead of being guessed at, and every parser gives the same result for the same file.

These goals can conflict. For example, a shorthand that places rooms side by side saves the author from calculating positions, but widening one room may also move the rooms after it. An RFC that favors one goal over another says so and gives the reason.

The second goal is not a claim about how well AI models write LAYIA today. That has to be measured, by giving a model only the specification and a description of a building.
:::
:::kiritan{locale=ja}
## 目標

1. **差分が小さい。** 建物の小さな変更は、ファイルでも小さな変更になります。部屋の名前を変えると、1 行だけが変わります。
2. **書く手間が少ない。** 人も AI モデルも、すべての部屋の角の座標を計算したり、同じ情報を繰り返したりせずに書けます。
3. **テキストのまま読める。** 地図を描かなくても、その階にどんな部屋があり、どう並んでいるかが分かります。テキストが地図の形に見える必要はありません。
4. **どんな建物でも書ける。** 住宅、ホテル、美術館、学校、競技場に使えます。丸い部屋、斜めの棟、中庭、1、2、3 と番号の付いていない階も扱えます。特定の種類の建物を特別扱いしません。
5. **拡張できる。** コメント、地図を見られない人に向けた説明、書き手が独自に決めた情報を足せます。
6. **形式は 1 つ。** 方言は作りません。引用符の種類や改行の位置のように、意味の変わらない書き方の違いは認めますが、整形ツールが 1 つの書き方にそろえます。同じ形を違う組み立て方で書けることはあります。たとえば L 字の部屋は、多角形としても、2 つの長方形としても書けます。間違いは推測で補わずにエラーとして知らせ、同じファイルからはどのパーサーでも同じ結果が得られます。

これらの目標は、互いにぶつかることがあります。たとえば、部屋を順に並べる省略した書き方があると、位置を計算せずに書けます。その代わり、1 つの部屋の幅を広げると、後ろの部屋も動く場合があります。ある目標を別の目標より優先する RFC では、そのことと理由を書きます。

2 つ目の目標は、AI モデルが今の LAYIA をうまく書けるという意味ではありません。それは、仕様と建物の説明だけをモデルに渡して確かめる必要があります。
:::

:::kiritan{locale=en}
## Scope
:::
:::kiritan{locale=ja}
## 範囲
:::

:::kiritan{locale=en}
### What LAYIA describes

- One building, its floors, and the order of the floors from bottom to top
- Rooms and other areas: their names, kinds, shapes, and approximate positions
- Outdoor areas that belong to the building, such as courtyards and yards
- Points without an area, such as entrances
- Things that continue across floors, such as stairs, elevators, and open halls
- Doors and windows, which rooms connect to each other, and routes from one place to another
- Links to other buildings, such as a bridge between two of them
- Walls that follow free-form curves, and the height of ramps and sloped floors
- Names in more than one language
- Extra information about any of these, such as other names to search for

Positions and sizes may be approximate. A file can use a real unit such as meters, or only proportions.
:::
:::kiritan{locale=ja}
### LAYIA で書くもの

- 1 つの建物と、その階、下から上への階の順序
- 部屋などの区画の名前、種類、形、おおよその位置
- 中庭や庭のような、建物に付属する屋外の区画
- 入口のような、広さのない点
- 階段、エレベーター、吹き抜けのような、複数の階にまたがるもの
- 扉と窓、どの部屋どうしがつながっているか、ある場所から別の場所への経路
- 渡り廊下のような、別の建物とのつながり
- 自由曲線の壁と、スロープや傾いた床の高さ
- 複数の言語での名前
- 検索用の別名のような、上のそれぞれに付ける情報

位置と大きさは、おおよそのものでかまいません。メートルのような実際の単位を使うことも、比率だけで書くこともできます。
:::

:::kiritan{locale=en}
### What the first version includes

The first version of the format covers everything listed above. The core syntax, for floors, rooms, and shapes, is defined first so that work on the parser can start early. These parts follow, each in its own RFC:

- Doors, windows, and which rooms connect to each other
- Routes from one place to another
- Links between separate buildings
- Walls that follow free-form curves
- The height of ramps and sloped floors
- Names in more than one language
- A file of its own for each floor, so that large buildings do not need one long file
- CSS for programs that draw the map, in the file or in one of its own

The first version is not final until all of them are part of it. Until then, files use format version 0, which may change in incompatible ways. RFC 0003 will define how a file states its version.
:::
:::kiritan{locale=ja}
### 最初のバージョンに入れるもの

形式の最初のバージョンでは、上に挙げたものをすべて扱います。パーサーを早く作り始められるように、階、部屋、形を書く中核の文法を先に定めます。次のものは、そのあとに 1 つずつ RFC で定めます。

- 扉、窓、どの部屋どうしがつながっているか
- ある場所から別の場所への経路
- 別の建物とのつながり
- 自由曲線の壁
- スロープや傾いた床の高さ
- 複数の言語での名前
- 階ごとのファイル。大きい建物を 1 つの長いファイルに書かなくて済むようにする
- 地図を描くプログラムのための CSS。ファイルの中にも、別のファイルにも書けるようにする

これらがすべて入るまで、最初のバージョンは確定しません。それまでのファイルでは形式のバージョン 0 を使い、互換性のない変更をする場合があります。ファイルにバージョンを書く方法は RFC 0003 で定めます。
:::

:::kiritan{locale=en}
### What LAYIA does not do

- **Design or construction drawings.** Wall thickness, structure, materials, and the exact dimensions needed to build something are out of scope.
- **Geographic data.** LAYIA uses the building's own coordinates, not latitude and longitude.
- **Appearance.** The format says that a room is a classroom, not that it is blue. It has no keys for colors, fonts, or line widths. An author can add [CSS](0016-styles.md) for them, but the rest of the file does not depend on it, and a program can use its own. The placement of labels belongs to the program that draws the map.
- **Places without a building.** A park with no building is out of scope. Courtyards and yards that belong to a building are covered.
- **Programming.** There are no conditions, no functions, and no variables that authors name themselves, and later versions will not add them. The format may have shorthand for repetition, such as a run of numbered rooms or one plan shared by several floors. In a shared plan, `{floor}` stands for the label of each floor. It is the only placeholder, and a later RFC defines how it is written. Reading a file never means running a program.
:::
:::kiritan{locale=ja}
### LAYIA で扱わないもの

- **設計や施工の図面。** 壁の厚さ、構造、材料、建てるために必要な正確な寸法は対象外です。
- **地理データ。** LAYIA では、緯度と経度ではなく建物の中だけで使う座標を使います。
- **見た目。** 形式で表すのは、部屋が教室であることまでです。それを青く塗るかどうかは表しません。色、フォント、線の太さを書くキーもありません。書き手は、そのための [CSS](0016-styles.md) を足せます。ただし、ファイルのほかの部分は CSS に左右されず、プログラムは自分の CSS を使ってもかまいません。文字の位置は、地図を描くプログラムが決めます。
- **建物のない場所。** 建物のない公園などは対象外です。中庭や、建物に付属する庭は書けます。
- **プログラミング。** 条件、関数、書き手が自分で名前を付ける変数はありません。あとのバージョンでも足しません。番号の続く部屋や、複数の階に共通する間取りのような繰り返しは、短く書く方法を用意するかもしれません。共通の間取りの中では、`{floor}` がそれぞれの階の記号を表します。このように置き換わるものは `{floor}` だけで、書き方はあとの RFC で定めます。ファイルを読むためにプログラムを実行することはありません。
:::

:::kiritan{locale=en}
## Relationship to other formats

LAYIA does not replace any of these.

| Format | What it is for | How LAYIA differs |
| --- | --- | --- |
| [IMDF](https://docs.ogc.org/cs/20-094/) | Indoor maps for apps, with orientation and navigation. An OGC Community Standard based on GeoJSON. | IMDF data is geographic and is normally produced with mapping tools. LAYIA is written by hand and does not need to know where the building is on Earth. |
| [IndoorGML](https://docs.ogc.org/is/19-011r4/19-011r4.html) | An OGC standard for the spatial information that indoor navigation needs, based on XML. | IndoorGML models spaces and the network between them for navigation software. LAYIA is a map that people write by hand and read, and doors and routes are part of that map. |
| [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) | Tags for mapping the inside of buildings in OpenStreetMap. | The data is part of OpenStreetMap. A LAYIA file stands alone and can be kept next to the project that uses it. |
| [ArchLang](https://github.com/ChanMeng666/archlang) | A language that compiles text into floor-plan drawings. | See below. |

ArchLang is the closest of these. It is also plain text meant for version control and for AI models, and it also handles round rooms, curved walls, several floors, connections between rooms, and routes. The difference is the purpose. ArchLang produces dimensioned drawings, so it works in millimeters and covers furniture, paper sizes, and scripting. LAYIA stops at what a visitor needs. Both can say which rooms a door connects, but LAYIA leaves out the measurements needed to build the door, which keeps the format small enough for others to write their own parsers. Floors show this difference as well: ArchLang identifies its levels by integers, with an optional name, while a guide map has to identify them by what is on the signs, such as G, M2, or B1.

If you need a drawing with walls and dimensions, use ArchLang or a CAD tool.
:::
:::kiritan{locale=ja}
## ほかの形式との関係

LAYIA は、次の形式のどれも置き換えません。

| 形式 | 目的 | LAYIA との違い |
| --- | --- | --- |
| [IMDF](https://docs.ogc.org/cs/20-094/) | 現在地の把握やナビゲーションができるアプリ向けの屋内地図。GeoJSON に基づく OGC Community Standard。 | IMDF は地理データで、ふつうは地図用のツールで作る。LAYIA は手で書き、建物が地球上のどこにあるかを知らなくてよい。 |
| [IndoorGML](https://docs.ogc.org/is/19-011r4/19-011r4.html) | 屋内ナビゲーションに必要な空間情報のための、XML に基づく OGC の標準。 | IndoorGML は、空間とそのつながりのネットワークをナビゲーションのソフトウェア向けに表す。LAYIA は人が手で書いて読む地図で、扉や経路もその地図の一部として書く。 |
| [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) | OpenStreetMap で建物の中を描くためのタグ。 | データは OpenStreetMap の一部になる。LAYIA のファイルは単独で使え、利用するプロジェクトと同じ場所に置ける。 |
| [ArchLang](https://github.com/ChanMeng666/archlang) | テキストを間取り図に変換する言語。 | 下で説明する。 |

いちばん近いのは ArchLang です。ArchLang も、バージョン管理と AI モデルでの利用を考えたテキスト形式で、丸い部屋、曲がった壁、複数の階、部屋どうしのつながり、経路を扱えます。違うのは目的です。ArchLang は寸法の入った図面を作るので、ミリメートル単位で書き、家具、用紙の大きさ、スクリプトまで扱います。LAYIA は来訪者に必要な情報だけを扱います。扉がどの部屋をつなぐかはどちらでも書けますが、LAYIA では扉を作るための寸法を扱いません。そのため、ほかの人が自分でパーサーを書けるほど形式を小さく保てます。この違いは階の書き方にも表れます。ArchLang では階を整数で区別し、必要なら名前を添えます。案内図では、G、M2、B1 のように、案内板にある表記で階を区別する必要があります。

壁や寸法の入った図面が必要なら、ArchLang か CAD を使ってください。
:::

:::kiritan{locale=en}
## Drawbacks

- It is one more format. People who already have IMDF or CAD data gain little from writing LAYIA by hand.
- The first version covers a lot. It takes longer to finish, and a parser that supports all of it is more work to write than one for floors and rooms alone.
- Without geographic coordinates, a LAYIA map cannot be placed on a world map unless something else supplies the location.
:::
:::kiritan{locale=ja}
## 欠点

- 形式がまた 1 つ増えます。すでに IMDF や CAD のデータを持っている人には、LAYIA を手で書く利点はほとんどありません。
- 最初のバージョンで扱うものが多くなります。確定するまでに時間がかかり、すべてに対応するパーサーを書く手間も、階と部屋だけの場合より増えます。
- 地理座標がないので、位置の情報をほかから補わない限り、LAYIA の地図を世界地図の上に置けません。
:::

:::kiritan{locale=en}
## Alternatives

- **Write IMDF by hand.** This would avoid a new format. However, every corner of every room is a pair of geographic coordinates in JSON, which conflicts with the first three goals.
- **Use a subset of ArchLang.** This would reuse an existing language and its tools. However, files that leave the subset would still be valid ArchLang, so readers would have to support all of it or reject some files. That is the split into variants that LAYIA tries to avoid.
- **Define a JSON or YAML schema.** Parsers already exist for both. However, most of each file would be keys, brackets, and coordinates, and the names and arrangement of the rooms would be hard to see among them.
- **List one room per line as plain values: its kind, coordinates, and name.** Changing a room would change one line, and the parser would be simple. However, readers would have to remember what each number stands for, the arrangement of the rooms would not be visible, and authors would have to calculate the coordinates of the corners.
- **Draw the map as a grid of characters.** The text looks like the map, but moving one room changes every line it covers, and adding a column changes every line of the floor. Slanted and round shapes cannot be drawn.
- **Make a general layout format, not limited to buildings.** Such a format could also describe a campsite or a seating chart. An early draft tried this. Without floors and rooms, the format had no words for the things a building always has, so LAYIA is limited to buildings.
- **Leave doors, routes, links between buildings, free-form curves, and slopes for a later version.** The first version would be smaller and finished sooner. However, it could not answer "how do I get there?". Free-form curves are included so that buildings with unusual shapes can be described from the start. The maintainer chose to include slopes as well.
- **Do nothing.** Each app keeps its map in its own source code.
:::
:::kiritan{locale=ja}
## ほかの案

- **IMDF を手で書く。** 新しい形式は要りません。しかし、すべての部屋のすべての角を JSON の地理座標で書くことになり、最初の 3 つの目標に反します。
- **ArchLang の一部だけを使う。** すでにある言語とツールを使えます。しかし、決めた範囲を外れたファイルも ArchLang としては正しいので、読む側は、全体に対応するか、一部のファイルを拒否するかを選ぶことになります。これは、LAYIA が避けようとしている変種への分裂そのものです。
- **JSON や YAML のスキーマを定める。** どちらにもパーサーがあります。しかし、ファイルのほとんどがキー、括弧、座標になり、部屋の名前と並びが見えにくくなります。
- **1 部屋を 1 行にし、種類、座標、名前の値だけを並べる。** 部屋を変えても差分は 1 行で済み、パーサーも簡単になります。しかし、読む人はそれぞれの数字が何を指すかを覚える必要があり、部屋の並びも見えません。書く人は、角の座標を計算することになります。
- **文字の升目で地図を描く。** テキストは地図の形に見えますが、部屋を 1 つ動かすと、その部屋がかかる行がすべて変わり、列を足すと、その階の行がすべて変わります。斜めの形や丸い形は書けません。
- **建物に限らない、配置全般の形式にする。** キャンプ場や座席表も書けます。初期の案で試しましたが、階と部屋をなくすと、どの建物にもあるものを表す言葉が形式からなくなりました。そのため、対象を建物に絞りました。
- **扉、経路、別の建物とのつながり、自由曲線、スロープをあとのバージョンに回す。** 最初のバージョンは小さくなり、早く確定できます。しかし、「そこへどう行くか」に答えられません。自由曲線は、変わった形の建物も最初から書けるように入れました。スロープも、メンテナーの判断で範囲に含めました。
- **何もしない。** それぞれのアプリが、自分のソースコードの中に地図を持ち続けます。
:::

:::kiritan{locale=en}
## Unresolved questions

None.
:::
:::kiritan{locale=ja}
## 未解決の問題

ありません。
:::

:::kiritan{locale=en}
## Future possibilities

- Converting LAYIA to IMDF, given the location and orientation of the building.
- A list of recommended kinds that matches the IMDF categories where possible, so that conversion loses less.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 建物の位置と向きを与えて、LAYIA を IMDF に変換する。
- 推奨する種類の一覧を、できるだけ IMDF の分類に合わせる。変換で失われる情報を減らせる。
:::
