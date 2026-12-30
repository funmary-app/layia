import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { LayiaError } from './error'
import { listFiles } from './list-files'

const root = new URL('../../../tests/', import.meta.url)

const resultOf = (path: string) => new URL(path.replace(/layia$/, 'json'), root)

const layiaFiles = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.layia'))
  .map((path) => path.replaceAll('\\', '/'))

/** The paths of the tests, relative to the folder of all tests. */
export const tests = layiaFiles.filter((path) => existsSync(resultOf(path)))

/** The files of floors, which belong to a test and have no result of their own. */
export const floorFiles = layiaFiles.filter((path) => !tests.includes(path))

export const readTest = (path: string) => readFileSync(new URL(path, root))

export const readResult = (path: string) => readFileSync(resultOf(path), 'utf8')

const listFilesIfReadable = (source: string) => {
  try {
    return listFiles(source)
  } catch (error) {
    if (error instanceof LayiaError) return []
    throw error
  }
}

/** Reads the files that a test refers to. Some tests are about a file that does not exist. */
export const readFilesOf = (path: string) =>
  listFilesIfReadable(readTest(path).toString('utf8'))
    .map((file) => ({ file, url: new URL(file, new URL(path, root)) }))
    .filter(({ url }) => existsSync(url))
    .map(({ file, url }) => ({
      file,
      path: url.href.slice(root.href.length),
      text: readFileSync(url),
    }))
