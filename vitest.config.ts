import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // The other packages are tested with the code of the parser, not with its last build.
    alias: { layia: fileURLToPath(new URL('packages/layia/src/index.ts', import.meta.url)) },
  },
  test: {
    include: ['packages/*/src/**/*.test.{js,ts}'],
  },
})
