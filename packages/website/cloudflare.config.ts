import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'layia-website',
    compatibilityDate: '2026-12-15',
    domains: ['layia.funmary.app'],
    assets: { notFoundHandling: '404-page' },
  },
})
