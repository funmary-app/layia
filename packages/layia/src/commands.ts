import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { check } from './check'
import { type Drawing, draw } from './draw'
import { format } from './format'
import { attempt, createMapReader, FileError, type Problem } from './map-reader'
import { parse } from './parse'
import { UsageError } from './usage-error'

const toText = ({ file, line, severity, code, message }: Problem) =>
  `${file}:${line === undefined ? '' : `${line}:`} ${severity}: ${message}${code ? ` (${code})` : ''}\n`

const toJson = (list: unknown[]) => `${JSON.stringify(list, null, 2)}\n`

export type Outcome = { output: string; errors: string; hasProblem: boolean }

export const success = { output: '', errors: '', hasProblem: false }

export const createCommands = (readStandardInput: () => Uint8Array, standardInputPath?: string) => {
  const { pathOf, placeOf, read, readMap, toProblem } = createMapReader(
    readStandardInput,
    standardInputPath,
  )

  const refuseWrongFiles = (files: string[]) => {
    if (files.length === 0) throw new UsageError('name at least one file')
    if (files.indexOf('-') !== files.lastIndexOf('-')) {
      throw new UsageError('the standard input can only be read once')
    }
  }

  /** Runs `work` for each file. A mistake in one of them does not keep it from the others. */
  const forEachFile = (files: string[], work: (path: string) => Outcome) => {
    refuseWrongFiles(files)
    const outcomes = files.map((path): Outcome => {
      try {
        return work(path)
      } catch (error) {
        return { ...success, errors: toText(toProblem(path, error)), hasProblem: true }
      }
    })
    return {
      output: outcomes.map(({ output }) => output).join(''),
      errors: outcomes.map(({ errors }) => errors).join(''),
      hasProblem: outcomes.some(({ hasProblem }) => hasProblem),
    }
  }

  return {
    check: (
      paths: string[],
      { deniesWarnings, asJson }: { deniesWarnings: boolean; asJson: boolean },
    ): Outcome => {
      refuseWrongFiles(paths)
      const problems = paths.flatMap((path): Problem[] => {
        try {
          const { source, files } = readMap(path)
          return check(source, files).map(({ file, line, code, message }) => ({
            file: placeOf(pathOf(path), file),
            line,
            severity: 'warning',
            code,
            message,
          }))
        } catch (error) {
          return [toProblem(path, error)]
        }
      })
      return {
        ...success,
        output: asJson ? toJson(problems) : problems.map(toText).join(''),
        hasProblem: problems.some(({ severity }) => deniesWarnings || severity === 'error'),
      }
    },

    format: (paths: string[], { onlyChecks }: { onlyChecks: boolean }) =>
      // An editor can replace its text with the output, so errors must not be part of it.
      forEachFile(paths, (path) => {
        const source = read(path)
        const formatted = format(source)
        if (path === '-' && !onlyChecks) return { ...success, output: formatted }
        if (formatted === source) return success
        if (onlyChecks) return { ...success, output: `${path}: not formatted\n`, hasProblem: true }
        attempt(path, () => writeFileSync(path, formatted))
        return { ...success, output: `${path}: formatted\n` }
      }),

    /** Nothing is deprecated yet. The first deprecation adds how to replace it here. */
    migrate: (paths: string[]) =>
      forEachFile(paths, (path) => {
        // The standard input can only be read once, so its text has to come from here.
        const { text, source, files } = readMap(path)
        parse(source, files)
        return { ...success, output: path === '-' ? text : `${path}: nothing to migrate\n` }
      }),

    draw: (paths: string[], { folder, asJson }: { folder: string; asJson: boolean }) => {
      if (asJson) {
        const drawn: ({ file: string } & Partial<Drawing>)[] = []
        const outcome = forEachFile(paths, (path) => {
          const { source, files, isFloor } = readMap(path)
          for (const drawing of draw(source, files)) {
            // Only the file of the building knows the label and the name of this floor.
            drawn.push({ file: pathOf(path), ...(isFloor ? { svg: drawing.svg } : drawing) })
          }
          return success
        })
        return { ...outcome, output: toJson(drawn) }
      }
      // Windows and macOS see names that only differ in their case as the same file.
      const written = new Set<string>()
      return forEachFile(paths, (path) => {
        const { source, files, isFloor } = readMap(path)
        const name = pathOf(path) === '-' ? 'map' : basename(pathOf(path), '.layia')
        const drawings = draw(source, files).map(({ label, svg }) => {
          const target = join(folder, isFloor ? `${name}.svg` : `${name}-${label}.svg`)
          if (written.has(target.toLowerCase())) {
            throw new FileError(
              { file: pathOf(path) },
              `two drawings would be written to ${target}`,
            )
          }
          written.add(target.toLowerCase())
          return { target, svg }
        })
        attempt(pathOf(path), () => {
          mkdirSync(folder, { recursive: true })
          for (const { target, svg } of drawings) writeFileSync(target, svg)
        })
        return { ...success, output: drawings.map(({ target }) => `${target}: drawn\n`).join('') }
      })
    },
  }
}
