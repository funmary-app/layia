import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { type Building, check, draw, LayiaError, listFiles, parse } from 'layia'
import type { Plugin } from 'vite'
import { toCode } from './to-code'

export type Options = {
  /** Stops the build for a warning too, not only for an error. */
  denyWarnings?: boolean
  /**
   * Turns a building into what the import returns, for example only the parts that a website needs.
   *
   * The result can contain plain objects, arrays, maps, strings, numbers, booleans, `null`, and `undefined`.
   */
  transform?: (building: Building, context: { path: string }) => unknown
}

/** Matches a building, and its drawings with `?svg`. Other queries, such as `?raw`, belong to Vite. */
const layiaModule = /^[^?\0]+\.layia(?:\?svg)?$/

const drawingsImport = /\.layia\?svg$/
const drawingsQuery = /\?svg$/

// The specification makes other encodings an error.
const decoder = new TextDecoder('utf-8', { fatal: true })

const readText = async (path: string) => {
  const bytes = await readFile(path)
  try {
    return decoder.decode(bytes)
  } catch (cause) {
    throw new Error(`${path} is not valid UTF-8`, { cause })
  }
}

const withoutLine = (message: string) => message.replace(/^line .*?: /, '')

/**
 * Imports `.layia` files as JavaScript. The parser only runs during the build.
 *
 * `import building from './museum.layia'` returns the result of `parse`, and `import drawings from './museum.layia?svg'` that of `draw`.
 *
 * @example
 * // vite.config.js
 * import layia from '@layia/vite-plugin'
 *
 * export default { plugins: [layia({ denyWarnings: true })] }
 */
export default function layia({ denyWarnings = false, transform }: Options = {}): Plugin {
  return {
    name: 'layia',
    // Rollup looks for a file whose name contains the query. Vite does not, and it knows aliases.
    resolveId: {
      filter: { id: drawingsImport },
      async handler(source, importer, options) {
        if (!drawingsImport.test(source)) return
        const found = await this.resolve(source.replace(drawingsQuery, ''), importer, options)
        return found && !found.external ? `${found.id}?svg` : found
      },
    },
    load: {
      filter: { id: layiaModule },
      async handler(id) {
        if (!layiaModule.test(id)) return
        const [path = '', query] = id.split('?')
        const pathOf = (file: string | undefined) =>
          file === undefined ? path : resolve(dirname(path), file)
        const toLog = ({
          file,
          line,
          message,
        }: {
          file?: string | undefined
          line: number
          message: string
        }) => ({
          message: withoutLine(message),
          id: pathOf(file),
          loc: { file: pathOf(file), line, column: 0 },
        })
        const read = async (file: string) => {
          const absolute = pathOf(file)
          this.addWatchFile(absolute)
          return [file, await readText(absolute)] as const
        }

        const source = await readText(path)
        try {
          const files = new Map(await Promise.all(listFiles(source).map(read)))
          for (const warning of check(source, files)) {
            const log = toLog(warning)
            if (denyWarnings) this.error(log)
            this.warn(log)
          }
          if (query === 'svg') return `export default ${toCode(draw(source, files))}`
          const building = parse(source, files)
          return `export default ${toCode(transform ? transform(building, { path }) : building)}`
        } catch (error) {
          if (!(error instanceof LayiaError)) throw error
          this.error(toLog(error))
        }
      },
    },
  }
}
