#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { run } from './run'
import { UsageError } from './usage-error'

// A program such as head closes the pipe as soon as it has enough lines.
process.stdout.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code !== 'EPIPE') throw error
})

try {
  const { output, errors, hasProblem } = run(process.argv.slice(2), () => readFileSync(0))
  process.stdout.write(output)
  process.stderr.write(errors)
  if (hasProblem) process.exitCode = 1
} catch (error) {
  if (!(error instanceof UsageError)) throw error
  process.stderr.write(`layia: ${error.message}\nSee layia --help.\n`)
  process.exitCode = 2
}
