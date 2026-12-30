import { LayiaError, type Mistake } from './error'

type ParserFunction<Result> = (
  source: string,
  paths: string[],
  texts: string[],
) => Result | { error: Mistake }

/** Calls a function of the compiled parser, and throws the mistake that it returns as a {@link LayiaError}. */
export const callParser = <Result extends object>(
  parserFunction: ParserFunction<Result>,
  source: string,
  files: ReadonlyMap<string, string> = new Map(),
) => {
  // The compiled parser would report something else that is missing in the first line.
  if (typeof source !== 'string') throw new TypeError('the source must be a string')
  const outcome = parserFunction(source, [...files.keys()], [...files.values()])
  if ('error' in outcome) throw new LayiaError(outcome.error)
  return outcome
}
