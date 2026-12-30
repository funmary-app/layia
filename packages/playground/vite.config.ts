import { appendFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self'",
  // The editor adds its styles while it runs.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

/** Keeps the page from contacting any server. The development server needs a connection, so only the build has it. */
const contentSecurityPolicy: Plugin = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
      injectTo: 'head-prepend',
    },
  ],
}

/** Vite lists the licenses of the page, but not those of the worker, which contains Layia. */
const licensesOfLayia: Plugin = {
  name: 'licenses-of-layia',
  apply: 'build',
  writeBundle: ({ dir }) => {
    const texts = ['LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt'].map((name) =>
      readFileSync(join(import.meta.dirname, '../..', name), 'utf8').trim(),
    )
    appendFileSync(join(dir ?? 'dist', 'licenses.md'), `\n## layia\n\n${texts.join('\n\n')}\n`)
  },
}

export default defineConfig({
  // The files work in any folder of a website.
  base: './',
  build: { target: 'es2023', license: { fileName: 'licenses.md' } },
  worker: { format: 'es' },
  plugins: [contentSecurityPolicy, licensesOfLayia],
})
