# Layia RFC 0001: The RFC process

**English** | [日本語](../ja/0001-rfc-process.md)

- Status: Accepted
- Created: 2026-12-28
- Discussion: none
- Supersedes: none
- Superseded by: none

## Summary

Changes to the Layia format are proposed, decided, and recorded as RFCs in this repository. This document defines which changes need an RFC, how one moves from proposal to decision, and how RFCs relate to the specification and the conformance tests.

## Motivation

Layia is meant to stay one format. JSON split into variants such as JSONC and JSON5, and a file written for one of them may not open in a tool made for another. To avoid the same outcome, every parser author needs a single specification to follow, and everyone who wants a change needs one place to propose it.

The reasons behind a decision matter as much as the decision. Without a record, the same proposal comes back and the same discussion starts over.

## Specification, RFCs, and tests

| Location | Role |
| --- | --- |
| `docs/spec/` | The current specification. Reading it is enough to write Layia or implement a parser. |
| `docs/rfcs/` | Proposed changes, the reasons for them, and the decisions made. |
| `tests/` | Conformance tests: inputs paired with their expected results. |

These directories are created when the first RFC needs them. If an accepted RFC and the specification disagree, the specification is correct.

These documents are not IETF RFCs. Refer to them as "Layia RFC 0002", not "RFC 0002", wherever the two could be confused.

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

## Process

1. Optionally, open an issue to find out whether the idea fits Layia before writing a full proposal.
2. Copy [`docs/base/rfcs/0000-template.base.md`](../../base/rfcs/0000-template.base.md) to `docs/base/rfcs/NNNN-short-title.base.md`, using the next unused number. Numbers have four digits and are never reused. If two open pull requests take the same number, the one merged later changes its number.
3. Run `pnpm run docs:build` to create the documents in `docs/rfcs/en/` and `docs/rfcs/ja/`, and open a pull request with the RFC. Use a draft pull request while it is still being written. Discussion takes place on the pull request.
4. Before the RFC is accepted, answer everything under "Unresolved questions". If the RFC changes the format, add the changes to `docs/spec/` and `tests/` to the same pull request.
5. The maintainer decides, and states the reason on the pull request.

An accepted RFC is merged with the status Accepted. A rejected RFC is merged with the status Rejected and the reason for the decision, without its changes to `docs/spec/` and `tests/`, when the record is likely to help with later proposals. Otherwise, the pull request is closed. An author who withdraws a proposal closes the pull request.

The maintainer is [otoneko.](https://github.com/otnc) There is no fixed discussion period.

RFCs are published in English and Japanese. If the two disagree, the English version is correct. An author may write only one of them, and the maintainer adds the other before merging.

## Status

| Status | Meaning |
| --- | --- |
| Draft | Proposed and not yet decided. |
| Accepted | Adopted. The specification and the conformance tests include it. |
| Implemented | The official parser on the `main` branch passes its conformance tests. |
| Rejected | Not adopted. The document explains why. |
| Superseded | Replaced by a later RFC, which is linked from the header. |

An RFC that does not change the format, such as this one, stays Accepted.

## Changing an accepted RFC

Implementing a proposal often reveals mistakes in it. While an RFC is Accepted and not yet Implemented, a pull request may correct it, provided that the same pull request updates `docs/spec/` and `tests/` and explains what was wrong. A change that replaces the central idea of the RFC needs a new RFC.

Once an RFC is Implemented, Rejected, or Superseded, only its header, typos, and broken links change. Anything else needs a new RFC. An RFC that stays Accepted because it does not change the format follows the same rule from the time it is accepted.

Until this repository is public, there is one exception: the maintainer may edit an accepted RFC directly. The pull request explains the reason.

## Drawbacks

- Writing an RFC, the specification, and tests takes longer than changing the parser. This slows down small changes to the format.
- One person makes every decision, so progress depends on that person's time.

## Alternatives

- **Issues and pull requests only.** This is less work, but the reasons end up spread across threads, and someone reading a clone of the repository cannot see them.
- **The specification only, with a changelog.** A changelog records what changed. It has no room for the designs that were turned down.
- **Never changing an RFC after it is accepted.** This keeps the record simple. However, the first RFCs are written before the official parser exists, and each mistake found while building it would need another RFC.
- **Using the pull request number as the RFC number.** This avoids conflicts, but the numbers would have gaps, and the RFC could not be named until the pull request is open.

## Future possibilities

- If more people contribute regularly, a later RFC can share the decision among several maintainers and set a minimum discussion period.
