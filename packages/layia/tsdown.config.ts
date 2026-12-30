import { defineConfig } from 'tsdown'

// Node >= 22 supports ES2024
const shared = { target: 'node22', platform: 'node' } as const

export default defineConfig([
  // Both entries are built together, so that the package contains the parser only once.
  {
    ...shared,
    entry: ['npm/index.ts', 'npm/cli.ts'],
    format: 'esm',
    dts: { entry: 'npm/index.ts' },
    clean: true,
  },
  { ...shared, entry: ['npm/index.ts'], format: 'cjs', dts: true, clean: false },
  // The extension also runs in a browser, on vscode.dev, so it cannot use Node.js.
  {
    entry: { extension: 'extensions/vscode/src/extension.ts' },
    outDir: 'dist-vscode/dist',
    format: 'cjs',
    platform: 'neutral',
    target: 'es2022',
    deps: { neverBundle: ['vscode'] },
    outExtensions: () => ({ js: '.js' }),
    dts: false,
    minify: true,
    clean: false,
  },
  {
    entry: { preview: 'extensions/vscode/webview/preview.ts' },
    outDir: 'dist-vscode/dist',
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    dts: false,
    minify: true,
    clean: false,
  },
])
