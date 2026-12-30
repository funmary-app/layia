/** One floor of the preview. `file` is the path of the file that its lines belong to, if that is not the building. */
export type PreviewFloor = { label: string; name?: string; file?: string; svg: string }

/** Where the cursor of the editor is. */
export type Selection = { file?: string; line: number }

export type ToPreview =
  | { type: 'map'; building: string; floors: PreviewFloor[]; selection?: Selection }
  | { type: 'problem'; message: string }
  | { type: 'select'; selection: Selection }

export type FromPreview = { type: 'ready' } | ({ type: 'reveal' } & Selection)
