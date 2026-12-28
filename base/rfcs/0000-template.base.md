:::kiritan{locale=en}
# LAYIA RFC 0000: Title
:::
:::kiritan{locale=ja}
# LAYIA RFC 0000: 題名
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Draft
- Created: YYYY-MM-DD
- Format version: 0
- Discussion: link to the pull request
- Supersedes: none
- Superseded by: none

<!-- An RFC that does not change the format sets "Format version" to "none" and drops the sections that do not apply to it. -->
:::
:::kiritan{locale=ja}
- 状態: Draft
- 作成日: YYYY-MM-DD
- 対象の形式のバージョン: 0
- 議論: プルリクエストへのリンク
- 置き換える RFC: なし
- 置き換えられた RFC: なし

<!-- 形式を変えない RFC では、「対象の形式のバージョン」を「なし」にし、当てはまらない章を消す。 -->
:::

:::kiritan{locale=en}
## Summary

One paragraph that describes the proposal.
:::
:::kiritan{locale=ja}
## 概要

提案の内容を 1 段落で書く。
:::

:::kiritan{locale=en}
## Motivation

Who runs into the problem, in what kind of building, and what goes wrong. Show how it has to be written today.
:::
:::kiritan{locale=ja}
## 動機

誰が、どんな建物で、何に困っているのかを書く。今はどう書くしかないのかを例で示す。
:::

:::kiritan{locale=en}
## Guide

Explain the proposal with examples, as you would teach it to someone writing LAYIA for the first time.
:::
:::kiritan{locale=ja}
## 使い方

初めて LAYIA を書く人に教えるつもりで、例を使って説明する。
:::

:::kiritan{locale=en}
## Specification

Define the syntax, its meaning, and the conditions that cause errors and warnings.

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "NOT RECOMMENDED", "MAY", and "OPTIONAL" are to be interpreted as described in BCP 14 (RFC 2119 and RFC 8174) when, and only when, they appear in all capitals.
:::
:::kiritan{locale=ja}
## 仕様

文法、その意味、エラーと警告になる条件を定める。

英語版で大文字で書かれた "MUST"、"MUST NOT"、"REQUIRED"、"SHALL"、"SHALL NOT"、"SHOULD"、"SHOULD NOT"、"RECOMMENDED"、"NOT RECOMMENDED"、"MAY"、"OPTIONAL" は、BCP 14 (RFC 2119 と RFC 8174) の定義に従って解釈する。日本語版でも、これらの語は英語のまま書く。
:::

:::kiritan{locale=en}
### Test cases

Pairs of an input and its expected result, error, or warning. They become conformance tests when the RFC is accepted.
:::
:::kiritan{locale=ja}
### テストケース

入力と、期待する結果、エラー、警告の組を書く。RFC が採用されると適合テストになる。
:::

:::kiritan{locale=en}
## Design goals

- What does a typical edit look like in a Git diff?
- How much more do people and AI models have to learn?
- Can the text be understood without drawing the map?
- Why is the existing syntax not enough?
:::
:::kiritan{locale=ja}
## 目標との関係

- よくある編集は、Git の差分でどう見えるか
- 人と AI モデルが覚えることは、どれだけ増えるか
- 地図を描かなくても、テキストのまま理解できるか
- 今の文法では、なぜ足りないか
:::

:::kiritan{locale=en}
## Compatibility

What happens to existing `.layia` files, and what an older parser does with a file that uses the proposal.
:::
:::kiritan{locale=ja}
## 互換性

すでにある `.layia` ファイルがどうなるかと、この提案を使ったファイルを古いパーサーが読むとどうなるかを書く。
:::

:::kiritan{locale=en}
## Drawbacks
:::
:::kiritan{locale=ja}
## 欠点
:::

:::kiritan{locale=en}
## Alternatives

Other designs and why they were not chosen, including doing nothing.
:::
:::kiritan{locale=ja}
## ほかの案

採らなかった案と、その理由を書く。何もしない場合も含める。
:::

:::kiritan{locale=en}
## Prior art

How other formats or projects handle this, and what the proposal takes from each or does differently.
:::
:::kiritan{locale=ja}
## 前例

ほかの形式やプロジェクトがどう扱っているかと、この提案が何を取り入れ、何を変えたかを書く。
:::

:::kiritan{locale=en}
## Unresolved questions

Questions that must be answered before the RFC is accepted.
:::
:::kiritan{locale=ja}
## 未解決の問題

RFC を採用する前に答えを出す問題を書く。
:::

:::kiritan{locale=en}
## Future possibilities
:::
:::kiritan{locale=ja}
## 今後の可能性
:::
