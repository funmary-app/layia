import { type ParseArgsOptionsConfig, parseArgs } from 'node:util'
import { version } from '../package.json'
import { createCommands, type Outcome, success } from './commands'
import { UsageError } from './usage-error'

const help = `Usage: layia check [--deny-warnings] [--json] [--stdin-path PATH] FILE...
       layia format [--check] FILE...
       layia migrate FILE...
       layia draw [--output FOLDER | --json] [--stdin-path PATH] FILE...

Commands:
  check    Report errors and warnings in the files of buildings. The files of
           their floors are read too, and CSS files have to exist.
  format   Write files again in the canonical style. This works for the files of
           buildings and of floors.
  migrate  Replace deprecated syntax in the files of buildings and of floors.
           Nothing is deprecated yet, so no file changes.
  draw     Draw each floor of buildings as an SVG file. Floor 1 of museum.layia
           becomes museum-1.svg.

A command also takes the file of a single floor. It then only looks at this floor.

Options:
  --deny-warnings  Exit with 1 if there is a warning, not only for errors
  --json           Print the result as JSON for other programs: the errors and
                   warnings of check, or the drawings of draw, which then
                   writes no files
  --check          Only list the files that are not formatted, and exit with 1
                   if there are any
  --output FOLDER  Where to write the SVG files, instead of the current folder
  --stdin-path PATH
                   Where the text of the standard input belongs. It is read as
                   if it were in this file, which does not have to exist
  -h, --help       Show this text
  -v, --version    Show the version

FILE can be - for the standard input. format and migrate then write to the
standard output, and draw starts the names of its files with map if there is no
--stdin-path.

Exit status: 0 without problems, 1 with problems in a file, 2 if the command is
written wrong.
`

const parseOptions = <T extends ParseArgsOptionsConfig>(args: string[], options: T) => {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: { ...options, help: { type: 'boolean', short: 'h' } },
    })
  } catch (cause) {
    if (!(cause instanceof TypeError)) throw cause
    throw new UsageError(cause.message, { cause })
  }
}

/** Returns the value of `--stdin-path`, or throws a {@link UsageError} if it cannot be used. */
const checkStandardInputPath = (path: string | undefined, paths: string[]) => {
  if (path === '') throw new UsageError('name a file after --stdin-path')
  if (path !== undefined && !paths.includes('-')) {
    throw new UsageError('--stdin-path needs the standard input, which is written as -')
  }
  return path
}

/**
 * Runs the command line with the arguments after `layia`.
 *
 * Throws a {@link UsageError} if they are wrong.
 */
export const run = ([command, ...args]: string[], readStandardInput: () => Uint8Array): Outcome => {
  const commandsWith = (standardInputPath?: string) =>
    createCommands(readStandardInput, standardInputPath)
  const showHelp = { ...success, output: help }
  switch (command) {
    case 'check': {
      const { values, positionals } = parseOptions(args, {
        'deny-warnings': { type: 'boolean' },
        json: { type: 'boolean' },
        'stdin-path': { type: 'string' },
      })
      if (values.help) return showHelp
      const standardInputPath = checkStandardInputPath(values['stdin-path'], positionals)
      return commandsWith(standardInputPath).check(positionals, {
        deniesWarnings: values['deny-warnings'] === true,
        asJson: values.json === true,
      })
    }
    case 'format': {
      const { values, positionals } = parseOptions(args, { check: { type: 'boolean' } })
      if (values.help) return showHelp
      return commandsWith().format(positionals, { onlyChecks: values.check === true })
    }
    case 'migrate': {
      const { values, positionals } = parseOptions(args, {})
      if (values.help) return showHelp
      return commandsWith().migrate(positionals)
    }
    case 'draw': {
      const { values, positionals } = parseOptions(args, {
        output: { type: 'string' },
        json: { type: 'boolean' },
        'stdin-path': { type: 'string' },
      })
      if (values.help) return showHelp
      if (values.output === '') throw new UsageError('name a folder after --output')
      if (values.json && values.output !== undefined) {
        throw new UsageError('--json writes no files, so it does not go with --output')
      }
      const standardInputPath = checkStandardInputPath(values['stdin-path'], positionals)
      return commandsWith(standardInputPath).draw(positionals, {
        folder: values.output ?? '.',
        asJson: values.json === true,
      })
    }
    case '-h':
    case '--help':
      return showHelp
    case '-v':
    case '--version':
      return { ...success, output: `${version}\n` }
    case undefined:
      throw new UsageError('name a command: check, format, migrate, or draw')
    default:
      throw new UsageError(`there is no command ${command}`)
  }
}
