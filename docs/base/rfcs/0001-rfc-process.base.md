:::kiritan{locale=en}
# Layia RFC 0001: The RFC process
:::
:::kiritan{locale=ja}
# Layia RFC 0001: RFC の進め方
:::

::kiritan{switcher}

:::kiritan{locale=en}
- Status: Accepted
- Created: 2026-12-28
- Discussion: none
- Supersedes: none
- Superseded by: none
:::
:::kiritan{locale=ja}
- 状態: Accepted
- 作成日: 2026-12-28
- 議論: なし
- 置き換える RFC: なし
- 置き換えられた RFC: なし
:::

:::kiritan{locale=en}
## Summary

Changes to the Layia format are proposed, decided, and recorded as RFCs in this repository. This document defines which changes need an RFC, how one moves from proposal to decision, and how RFCs relate to the specification and the conformance tests.
:::
:::kiritan{locale=ja}
## 概要

Layia の形式への変更は、このリポジトリの RFC で提案し、決定し、記録します。この文書では、どの変更に RFC が要るか、提案から決定までどう進めるか、RFC と仕様と適合テストがどう関係するかを定めます。
:::

:::kiritan{locale=en}
## Motivation

Layia is meant to stay one format. JSON split into variants such as JSONC and JSON5, and a file written for one of them may not open in a tool made for another. To avoid the same outcome, every parser author needs a single specification to follow, and everyone who wants a change needs one place to propose it.

The reasons behind a decision matter as much as the decision. Without a record, the same proposal comes back and the same discussion starts over.
:::
:::kiritan{locale=ja}
## 動機

Layia は、1 つの形式であり続けることを目指しています。JSON からは JSONC や JSON5 のような変種が生まれ、ある変種で書いたファイルが、別の変種向けのツールでは開けないことがあります。同じことを避けるには、パーサーの作者が従う仕様が 1 つであることと、変更を提案する場所が 1 つであることが必要です。

決定の理由は、決定そのものと同じくらい大切です。記録がなければ、同じ提案が繰り返され、同じ議論が一から始まります。
:::

:::kiritan{locale=en}
## Specification, RFCs, and tests

| Location | Role |
| --- | --- |
| `docs/spec/` | The current specification. Reading it is enough to write Layia or implement a parser. |
| `docs/rfcs/` | Proposed changes, the reasons for them, and the decisions made. |
| `tests/` | Conformance tests: inputs paired with their expected results. |

These directories are created when the first RFC needs them. If an accepted RFC and the specification disagree, the specification is correct.

These documents are not IETF RFCs. Refer to them as "Layia RFC 0002", not "RFC 0002", wherever the two could be confused.
:::
:::kiritan{locale=ja}
## 仕様、RFC、テスト

| 場所 | 役割 |
| --- | --- |
| `docs/spec/` | 現在の仕様。これだけを読めば、Layia を書くことも、パーサーを作ることもできる。 |
| `docs/rfcs/` | 変更の提案、その理由、決定の記録。 |
| `tests/` | 適合テスト。入力と期待する結果の組。 |

これらのディレクトリは、最初に必要とする RFC と一緒に作ります。採用した RFC と仕様の内容が食い違うときは、仕様が正しいものとします。

これらの文書は IETF の RFC ではありません。混同されるおそれがあるところでは、「RFC 0002」ではなく「Layia RFC 0002」と書きます。
:::

:::kiritan{locale=en}
## When an RFC is needed

An RFC is needed to:

- change the syntax, its meaning, or the conditions that cause errors and warnings
- add, change, or remove a standard key or a recommended kind
- deprecate or remove a part of the format, as [RFC 0008](0008-changes-and-extensions.md) describes
- change this process

An RFC is not needed to:

- fix a typo, reword a passage without changing its meaning, or add an example of existing behavior
- fix a parser that does not follow the specification
- change a tool, such as the command line, the formatter's implementation, or a library API, without changing the format

Use an ordinary issue or pull request for these. If it is unclear which case applies, open an issue and ask.
:::
:::kiritan{locale=ja}
## RFC が必要な場合

次の変更には RFC が必要です。

- 文法、その意味、エラーや警告になる条件を変える
- 標準のキーや推奨する種類を、追加、変更、削除する
- 形式の一部を非推奨にする、または削除する ([RFC 0008](0008-changes-and-extensions.md) の手順に従う)
- この進め方を変える

次の変更には RFC は要りません。

- 誤字を直す、意味を変えずに書き直す、今の動作の例を足す
- 仕様に従っていないパーサーを直す
- 形式を変えずに、コマンドライン、整形ツールの実装、ライブラリの API などのツールを変える

これらは、通常の Issue や PR で扱います。どちらに当たるか分からないときは、Issue で質問してください。
:::

:::kiritan{locale=en}
## Process

1. Optionally, open an issue to find out whether the idea fits Layia before writing a full proposal.
2. Copy [`docs/base/rfcs/0000-template.base.md`](../../base/rfcs/0000-template.base.md) to `docs/base/rfcs/NNNN-short-title.base.md`, using the next unused number. Numbers have four digits and are never reused. If two open pull requests take the same number, the one merged later changes its number.
3. Run `pnpm run docs:build` to create the documents in `docs/rfcs/en/` and `docs/rfcs/ja/`, and open a pull request with the RFC. Use a draft pull request while it is still being written. Discussion takes place on the pull request.
4. Before the RFC is accepted, answer everything under "Unresolved questions". If the RFC changes the format, add the changes to `docs/spec/` and `tests/` to the same pull request.
5. The maintainer decides, and states the reason on the pull request.

An accepted RFC is merged with the status Accepted. A rejected RFC is merged with the status Rejected and the reason for the decision, without its changes to `docs/spec/` and `tests/`, when the record is likely to help with later proposals. Otherwise, the pull request is closed. An author who withdraws a proposal closes the pull request.

The maintainer is [otoneko.](https://github.com/otnc) There is no fixed discussion period.

RFCs are published in English and Japanese. If the two disagree, the English version is correct. An author may write only one of them, and the maintainer adds the other before merging.
:::
:::kiritan{locale=ja}
## 進め方

1. 提案を書き上げる前に、Layia に合う考えかどうかを Issue で確かめてもかまいません。
2. [`docs/base/rfcs/0000-template.base.md`](../../base/rfcs/0000-template.base.md) を `docs/base/rfcs/NNNN-short-title.base.md` にコピーします。番号は 4 桁で、まだ使われていない次の番号を使います。一度使った番号は再利用しません。開いている 2 つの PR の番号が重なったら、あとにマージするほうが番号を変えます。
3. `pnpm run docs:build` で `docs/rfcs/en/` と `docs/rfcs/ja/` の文書を作り、RFC の PR を開きます。書いている途中は下書きの PR にします。議論は PR で行います。
4. RFC を採用する前に、「未解決の問題」のすべてに答えを出します。形式を変える RFC なら、`docs/spec/` と `tests/` の変更も同じ PR に入れます。
5. メンテナーが採否を決め、理由を PR に書きます。

採用した RFC は、状態を Accepted にしてマージします。採用しなかった RFC は、あとの提案の参考になりそうなら、状態を Rejected にし、決定の理由を書いて、`docs/spec/` と `tests/` の変更を除いてマージします。そうでなければ PR を閉じます。作者が提案を取り下げるときも、PR を閉じます。

メンテナーは [otoneko.](https://github.com/otnc) です。議論の期間は決めていません。

RFC は英語と日本語で公開します。2 つの内容が食い違うときは、英語版が正しいものとします。提案する人は片方の言語だけで書いてもよく、もう片方はマージの前にメンテナーが書きます。
:::

:::kiritan{locale=en}
## Status

| Status | Meaning |
| --- | --- |
| Draft | Proposed and not yet decided. |
| Accepted | Adopted. The specification and the conformance tests include it. |
| Implemented | The official parser on the `main` branch passes its conformance tests. |
| Rejected | Not adopted. The document explains why. |
| Superseded | Replaced by a later RFC, which is linked from the header. |

An RFC that does not change the format, such as this one, stays Accepted.
:::
:::kiritan{locale=ja}
## 状態

| 状態 | 意味 |
| --- | --- |
| Draft | 提案中で、まだ決まっていない。 |
| Accepted | 採用した。仕様と適合テストに入っている。 |
| Implemented | `main` ブランチの公式パーサーが、この RFC の適合テストに通っている。 |
| Rejected | 採用しなかった。理由を文書に書いてある。 |
| Superseded | あとの RFC に置き換えられた。新しい RFC へのリンクが冒頭にある。 |

この RFC のように形式を変えないものは、Accepted のままになります。
:::

:::kiritan{locale=en}
## Changing an accepted RFC

Implementing a proposal often reveals mistakes in it. While an RFC is Accepted and not yet Implemented, a pull request may correct it, provided that the same pull request updates `docs/spec/` and `tests/` and explains what was wrong. A change that replaces the central idea of the RFC needs a new RFC.

Once an RFC is Implemented, Rejected, or Superseded, only its header, typos, and broken links change. Anything else needs a new RFC. An RFC that stays Accepted because it does not change the format follows the same rule from the time it is accepted.

Until this repository is public, there is one exception: the maintainer may edit an accepted RFC directly. The pull request explains the reason.
:::
:::kiritan{locale=ja}
## 採用した RFC の変更

提案を実装すると、間違いが見つかることがよくあります。Accepted の RFC は、Implemented になるまでは PR で訂正できます。その PR では `docs/spec/` と `tests/` も直し、何が間違っていたのかを説明します。RFC の中心となる考えを変えるときは、新しい RFC を出します。

Implemented、Rejected、Superseded になった RFC では、冒頭の情報、誤字、切れたリンクだけを直します。それ以外の変更には新しい RFC が必要です。形式を変えないために Accepted のままになる RFC には、採用した時点から同じ決まりを当てはめます。

このリポジトリを公開するまでは、例外として、メンテナーが採用済みの RFC を直接直せます。理由は PR に書きます。
:::

:::kiritan{locale=en}
## Drawbacks

- Writing an RFC, the specification, and tests takes longer than changing the parser. This slows down small changes to the format.
- One person makes every decision, so progress depends on that person's time.
:::
:::kiritan{locale=ja}
## 欠点

- RFC、仕様、テストを書くと、パーサーだけを変えるより時間がかかります。形式への小さな変更も遅くなります。
- 1 人がすべてを決めるので、進み具合はその人の時間に左右されます。
:::

:::kiritan{locale=en}
## Alternatives

- **Issues and pull requests only.** This is less work, but the reasons end up spread across threads, and someone reading a clone of the repository cannot see them.
- **The specification only, with a changelog.** A changelog records what changed. It has no room for the designs that were turned down.
- **Never changing an RFC after it is accepted.** This keeps the record simple. However, the first RFCs are written before the official parser exists, and each mistake found while building it would need another RFC.
- **Using the pull request number as the RFC number.** This avoids conflicts, but the numbers would have gaps, and the RFC could not be named until the pull request is open.
:::
:::kiritan{locale=ja}
## ほかの案

- **Issue と PR だけで進める。** 手間は減りますが、決定の理由があちこちのスレッドに分かれます。リポジトリを clone して読む人からは、その理由が見えません。
- **仕様と変更履歴だけを置く。** 変更履歴に残るのは、何を変えたかです。採らなかった案を書く場所がありません。
- **採用した RFC を一切変えない。** 記録は単純になります。しかし、最初の RFC は公式パーサーができる前に書くので、作る途中で間違いが見つかるたびに新しい RFC が必要になります。
- **PR の番号を RFC の番号に使う。** 番号は重なりませんが、欠番ができます。また、PR を開くまで RFC の名前を決められません。
:::

:::kiritan{locale=en}
## Future possibilities

- If more people contribute regularly, a later RFC can share the decision among several maintainers and set a minimum discussion period.
:::
:::kiritan{locale=ja}
## 今後の可能性

- 継続して貢献する人が増えたら、複数のメンテナーで決定を分担し、議論の最短の期間を定める RFC を出せます。
:::
