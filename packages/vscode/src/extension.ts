import type { ExtensionContext } from 'vscode'
import { registerCss } from './css'
import { registerDiagnostics } from './diagnostics'
import { registerLanguage } from './language'
import { registerPreview } from './preview'

export const activate = ({ subscriptions, extensionUri }: ExtensionContext) => {
  subscriptions.push(
    registerDiagnostics(),
    registerLanguage(),
    registerCss(),
    registerPreview(extensionUri),
  )
}
