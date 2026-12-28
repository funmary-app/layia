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
])
