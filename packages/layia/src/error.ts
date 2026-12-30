/** The parts of a {@link LayiaError}. */
export type Mistake = { file?: string; line: number; message: string }

/** A mistake in a Layia file. */
export class LayiaError extends Error {
  override readonly name = 'LayiaError'
  /** The path of the file of a floor, as {@link listFiles} returns it. `undefined` for the file of the building. */
  readonly file: string | undefined
  /** Counted from 1. */
  readonly line: number
  /** The message without the line and the file, for programs that show them in their own way. */
  readonly reason: string

  constructor({ file, line, message }: Mistake) {
    super(file === undefined ? `line ${line}: ${message}` : `line ${line} of ${file}: ${message}`)
    this.file = file
    this.line = line
    this.reason = message
  }
}
