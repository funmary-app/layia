#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { run, UsageError } from './run'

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
