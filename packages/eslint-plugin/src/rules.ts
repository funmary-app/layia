import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import type { Rule } from 'eslint'
import type { WarningCode } from 'layia'
import type { LayiaSourceCode } from './language'
import { findProblems } from './problems'

const homepage = 'https://github.com/funmary-app/layia/tree/main/packages/eslint-plugin#readme'

const ruleFor = (code: WarningCode, description: string): Rule.RuleModule => ({
  meta: {
    type: 'problem',
    docs: { description, recommended: true, url: homepage },
    schema: [],
    // ESLint then refuses the rule for JavaScript instead of running it without effect.
    languages: ['layia/layia'],
  } as Rule.RuleMetaData,
  create: (context) => {
    const sourceCode = context.sourceCode as unknown as LayiaSourceCode
    return {
      File() {
        for (const { line, message } of sourceCode.warnings.filter((one) => one.code === code)) {
          context.report({ loc: sourceCode.locOfLine(line), message })
        }
      },
    }
  },
})

const descriptions: Record<WarningCode, string> = {
  'rooms-overlap': 'Disallow rooms in the same block that share a place',
  'room-outside': 'Require rooms to be completely inside the room that contains them',
  'cut-misses': 'Disallow `cut` statements that remove nothing',
  'add-apart': 'Require `add` statements to touch the rest of their room or outline',
  'sides-cross': 'Disallow polygons whose sides cross each other',
  'shape-empty': 'Disallow rooms and outlines with nothing inside',
  'wall-missing': 'Require doors and windows to be on a wall',
  'door-unclear': 'Require doors to be clear about what they connect',
  'route-broken': 'Require a way from each stop of a route to the next',
}

export const warningRules = Object.fromEntries(
  Object.entries(descriptions).map(([code, description]) => [
    code,
    ruleFor(code as WarningCode, description),
  ]),
)

const mapImport = /^(\.\.?\/[^?#]+\.layia)(?:\?|$)/

/** Runs on JavaScript, so that Oxlint can use it as well. It cannot lint files of other languages. */
export const validImport: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow imports of maps with errors or warnings', url: homepage },
    schema: [],
  },
  create: (context) => {
    const check = (source: { type: string; value?: unknown } | null | undefined) => {
      if (source?.type !== 'Literal' || typeof source.value !== 'string') return
      const [, file] = mapImport.exec(source.value) ?? []
      if (file === undefined) return
      const folder = dirname(context.physicalFilename)
      const path = resolve(folder, file)
      const report = (message: string) => context.report({ node: source as Rule.Node, message })
      const read = () => {
        try {
          return readFileSync(path, 'utf8')
        } catch {
          return undefined
        }
      }
      const text = read()
      if (text === undefined) return report(`${file} cannot be read`)
      for (const problem of findProblems(path, text)) {
        const name = relative(folder, problem.file ?? path).replaceAll('\\', '/')
        report(`${name}:${problem.line}: ${problem.message}`)
      }
    }
    return {
      ImportDeclaration: ({ source }) => check(source),
      ImportExpression: ({ source }) => check(source),
      ExportNamedDeclaration: ({ source }) => check(source),
      ExportAllDeclaration: ({ source }) => check(source),
    }
  },
}
