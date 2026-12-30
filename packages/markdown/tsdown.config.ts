import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/remark.ts', 'src/markdown-it.ts'],
  format: 'esm',
  target: 'node22',
  platform: 'node',
  dts: true,
})
