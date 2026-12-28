/** A mistake in a LAYIA file. `line` is counted from 1. */
export class LayiaError extends Error {
  override readonly name = 'LayiaError'
  readonly line: number

  constructor(message: string, line: number) {
    super(`line ${line}: ${message}`)
    this.line = line
  }
}

export const fail: (line: number, message: string) => never = (line, message) => {
  throw new LayiaError(message, line)
}
