import { defineConfig } from 'tsdown'

const shared = {
  cwd: import.meta.dirname,
  outDir: 'build/dist',
  target: 'es2022',
  dts: false,
  minify: true,
} as const

export default defineConfig([
  // The extension also runs in a browser, on vscode.dev, so it cannot use Node.js.
  {
    ...shared,
    entry: { extension: 'src/extension.ts' },
    format: 'cjs',
    platform: 'neutral',
    deps: { neverBundle: ['vscode'] },
    outExtensions: () => ({ js: '.js' }),
    clean: true,
  },
  {
    ...shared,
    entry: { preview: 'webview/preview.ts' },
    format: 'iife',
    platform: 'browser',
    clean: false,
  },
])
