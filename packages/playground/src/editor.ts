import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import {
  bracketMatching,
  defaultHighlightStyle,
  HighlightStyle,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language'
import { lintGutter, lintKeymap, setDiagnostics } from '@codemirror/lint'
import { EditorState } from '@codemirror/state'
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { layia } from './language'
import type { Problem } from './read-map'

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword], color: 'var(--code-keyword)' },
  { tag: tags.propertyName, color: 'var(--code-property)' },
  { tag: tags.string, color: 'var(--code-string)' },
  { tag: tags.number, color: 'var(--code-number)' },
  { tag: tags.heading, color: 'var(--text)', fontWeight: '600' },
  { tag: tags.labelName, color: 'var(--code-id)' },
  { tag: tags.typeName, color: 'var(--code-kind)' },
  { tag: tags.comment, color: 'var(--quiet)' },
])

const theme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'var(--paper)', color: 'var(--text)' },
  '.cm-scroller': { fontFamily: 'var(--code-font)', lineHeight: '1.6' },
  '.cm-content': { caretColor: 'var(--text)' },
  '.cm-cursor': { borderLeftColor: 'var(--text)' },
  '.cm-gutters': {
    backgroundColor: 'var(--paper)',
    color: 'var(--quiet)',
    borderRight: '1px solid var(--line)',
  },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--active)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'var(--selection) !important',
  },
  '.cm-tooltip': { backgroundColor: 'var(--paper)', borderColor: 'var(--line)' },
})

export const createEditor = (parent: HTMLElement, onChange: () => void) => {
  const stateOf = (doc: string, label: string) =>
    EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        history(),
        lintGutter(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        bracketMatching(),
        indentUnit.of('  '),
        layia,
        syntaxHighlighting(colors),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        theme,
        // Tab stays free, so that the keyboard can leave the editor.
        keymap.of([...defaultKeymap, ...historyKeymap, ...lintKeymap]),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': label }),
        EditorView.updateListener.of(({ docChanged }) => {
          if (docChanged) onChange()
        }),
      ],
    })
  const view = new EditorView({ parent })
  const lineAt = (line: number) =>
    view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines))

  return {
    text: () => view.state.doc.toString(),
    /** Starts again with another text, without the history of the last one. */
    open: (text: string, label: string) => view.setState(stateOf(text, label)),
    /** Changes the text in a way that can be undone. */
    replace: (text: string) => {
      const { doc, selection } = view.state
      if (doc.toString() === text) return
      view.dispatch({
        changes: { from: 0, to: doc.length, insert: text },
        selection: { anchor: Math.min(selection.main.head, text.length) },
      })
    },
    show: (problems: Problem[]) => {
      const diagnostics = problems.map(({ severity, line, message }) => {
        const { from, to, text } = lineAt(line)
        return { severity, message, from: from + text.search(/\S|$/), to }
      })
      view.dispatch(setDiagnostics(view.state, diagnostics))
    },
    goTo: (line: number) => {
      const { from } = lineAt(line)
      view.dispatch({
        selection: { anchor: from },
        effects: EditorView.scrollIntoView(from, { y: 'center' }),
      })
      view.focus()
    },
  }
}
