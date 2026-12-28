import { fail } from './error'

/** Turns the written text of a name or a string into what it stands for. */
export const resolveText = (written: string, line: number) =>
  written.replace(/\\(.)|\{/g, (_, escaped?: string) =>
    escaped === undefined ? fail(line, 'write { as \\{ in a name or a string') : escaped,
  )

export const resolveName = (written: string, line: number) => {
  if (/\.\./.test(written.replace(/\\./g, ' '))) fail(line, 'write .. as \\.\\. in a name')
  return resolveText(written.replace(/^[ \t]+|[ \t]+$/g, ''), line)
}
