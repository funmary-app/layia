import { format, LayiaError } from 'layia'
import type { Parser, Printer, SupportLanguage } from 'prettier'

/** Prettier shows the lines around `loc`. */
class PrettierError extends SyntaxError {
  readonly loc: { start: { line: number; column: number } }

  constructor(cause: LayiaError) {
    super(cause.message.replace(/^line .*?: /, ''), { cause })
    this.loc = { start: { line: cause.line, column: 1 } }
  }
}

/** The whole file, already formatted. `layia` keeps no tree that Prettier could print. */
type File = { formatted: string; end: number }

export const languages: SupportLanguage[] = [
  { name: 'Layia', parsers: ['layia'], extensions: ['.layia'], vscodeLanguageIds: ['layia'] },
]

export const parsers: Record<'layia', Parser<File>> = {
  layia: {
    astFormat: 'layia',
    parse: (text) => {
      try {
        return { formatted: format(text), end: text.length }
      } catch (error) {
        throw error instanceof LayiaError ? new PrettierError(error) : error
      }
    },
    locStart: () => 0,
    locEnd: ({ end }) => end,
  },
}

export const printers: Record<'layia', Printer<File>> = {
  layia: { print: ({ node }) => node.formatted },
}
