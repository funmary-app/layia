import { defineConfig } from 'tsdown'

// Node >= 22 supports ES2024
const shared = { cwd: import.meta.dirname, target: 'node22', platform: 'node' } as const

export default defineConfig([
  // Both entries are built together, so that the package contains the parser only once.
  {
    ...shared,
    entry: ['src/index.ts', 'src/cli.ts'],
    format: 'esm',
    dts: { entry: 'src/index.ts' },
    clean: true,
  },
  { ...shared, entry: ['src/index.ts'], format: 'cjs', dts: true, clean: false },
])
