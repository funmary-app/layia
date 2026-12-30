import * as editor from '../../../_build/js/release/build/editor/js/js.js'
import type { Range } from './scan'

/** Finds the paths of other files, without their quotation marks. */
export const findLinks: (text: string) => (Range & { path: string })[] = editor.findLinks

/** Returns the line of the first floor with a file, or the first line. A problem in another file is shown there. */
export const lineOfFiles: (text: string) => number = editor.lineOfFiles
