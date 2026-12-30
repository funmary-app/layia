import { defineConfig } from 'tsdown'

// For the packages with one entry. Each of them builds in its own folder, not in the folder of this file.
export default defineConfig({
  cwd: process.cwd(),
  entry: ['src/index.ts'],
  format: 'esm',
  target: 'node22',
  platform: 'node',
  dts: true,
})
