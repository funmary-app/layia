import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['npm/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  copy: { from: '_build/wasm/release/build/wasm/wasm.wasm', to: 'dist', rename: 'layia.wasm' },
  // Node >= 22 supports ES2024
  target: 'node22',
  platform: 'node',
})
