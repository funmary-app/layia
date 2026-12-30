import type { Problem } from '../../language-server/src/problems'
import { findProblemsToShow } from './problems'

type Position = { line: number; column: number }
type Location = { start: Position; end: Position }

/** The whole file. The parser gives lines and no columns, so a problem covers its line. */
export type File = { type: 'File'; range: [start: number, end: number]; loc: Location }

type LintedFile = { path: string; body: string | Uint8Array }

type Result =
  | { ok: true; ast: File; warnings: Problem[] }
  | { ok: false; errors: (Position & { message: string })[] }

const toText = ({ body }: LintedFile) =>
  typeof body === 'string' ? body : new TextDecoder().decode(body)

/** What a rule gets as `context.sourceCode`. */
export class LayiaSourceCode {
  readonly text: string
  readonly ast: File
  readonly lines: string[]
  readonly warnings: Problem[]
  readonly visitorKeys = { File: [] }

  constructor(text: string, ast: File, warnings: Problem[]) {
    this.text = text
    this.ast = ast
    this.lines = text.split(/\r?\n/)
    this.warnings = warnings
  }

  getLoc({ loc }: File) {
    return loc
  }

  getRange({ range }: File) {
    return range
  }

  getText() {
    return this.text
  }

  getParent() {
    return undefined
  }

  getAncestors() {
    return []
  }

  /** Returns the place of a line without its indentation. */
  locOfLine(line: number): Location {
    const text = this.lines[line - 1] ?? ''
    const column = text.length - text.trimStart().length
    return { start: { line, column }, end: { line, column: text.trimEnd().length } }
  }

  *traverse() {
    for (const phase of [1, 2] as const) {
      yield { kind: 1 as const, target: this.ast, phase, args: [this.ast] }
    }
  }
}

export const language = {
  fileType: 'text' as const,
  lineStart: 1 as const,
  columnStart: 0 as const,
  nodeTypeKey: 'type',
  visitorKeys: { File: [] },
  validateLanguageOptions() {},

  parse(file: LintedFile): Result {
    const text = toText(file)
    const problems = findProblemsToShow(file.path, text)
    const errors = problems.filter(({ code }) => code === undefined)
    if (errors.length > 0) {
      return {
        ok: false,
        errors: errors.map(({ line, message }) => ({ line, column: 0, message })),
      }
    }
    const lines = text.split(/\r?\n/)
    const end = { line: lines.length, column: lines.at(-1)?.length ?? 0 }
    const ast: File = {
      type: 'File',
      range: [0, text.length],
      loc: { start: { line: 1, column: 0 }, end },
    }
    return { ok: true, ast, warnings: problems }
  },

  createSourceCode(file: LintedFile, { ast, warnings }: Extract<Result, { ok: true }>) {
    return new LayiaSourceCode(toText(file), ast, warnings)
  },
}
