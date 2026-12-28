import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['npm/**/*.test.ts', 'extensions/**/*.test.ts'],
  },
})
