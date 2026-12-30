import { createHash } from 'node:crypto'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import starlight from '@astrojs/starlight'
import layia from '@layia/shiki'
import type { AstroIntegration } from 'astro'
import { defineConfig } from 'astro/config'
import { writePages } from './src/docs/pages'

const here = import.meta.dirname
const root = join(here, '../..')

const documents: AstroIntegration = {
  name: 'documents',
  hooks: {
    'astro:config:setup': () =>
      writePages({
        root,
        pages: join(here, 'src/content/docs'),
        assets: join(here, 'public/maps'),
      }),
  },
}

/** Vite lists the licenses of the scripts, but not those of the worker, which contains Layia. */
const licensesOfLayia: AstroIntegration = {
  name: 'licenses-of-layia',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const texts = ['LICENSE-BSD-3-CLAUSE', 'THIRD-PARTY-LICENSES.txt'].map((name) =>
        readFileSync(join(root, name), 'utf8').trim(),
      )
      appendFileSync(
        join(fileURLToPath(dir), 'licenses.md'),
        `\n## layia\n\n${texts.join('\n\n')}\n`,
      )
    },
  },
}

/** Allows the scripts in the HTML of the playground, and no others, in the headers of the website. */
const playgroundScripts: AstroIntegration = {
  name: 'playground-scripts',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const dist = fileURLToPath(dir)
      const hashes = ['playground', 'ja/playground'].flatMap((page) => {
        const html = readFileSync(join(dist, page, 'index.html'), 'utf8')
        return [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
          ([, script = '']) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`,
        )
      })
      const file = join(dist, '_headers')
      const headers = readFileSync(file, 'utf8')
      if (!headers.includes('{hashes}')) throw new Error('_headers has no {hashes}')
      writeFileSync(file, headers.replaceAll('{hashes}', [...new Set(hashes)].join(' ')))
    },
  },
}

const site = 'https://layia.funmary.app'

export default defineConfig({
  site,
  integrations: [
    documents,
    starlight({
      title: 'Layia',
      logo: { src: '../../docs/assets/icon/svg/icon-rounded.svg', alt: '' },
      favicon: '/favicon.svg',
      locales: { root: { label: 'English', lang: 'en' }, ja: { label: '日本語', lang: 'ja' } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/funmary-app/layia' }],
      head: [{ tag: 'meta', attrs: { property: 'og:image', content: `${site}/social.png` } }],
      customCss: ['./src/styles/docs.css'],
      expressiveCode: { shiki: { langs: [layia] } },
      sidebar: [
        'start',
        {
          label: 'Playground',
          translations: { ja: 'プレイグラウンド' },
          link: '/playground/',
        },
        'command-line',
        'editors',
        'coding-agents',
        {
          label: 'Packages',
          translations: { ja: 'パッケージ' },
          items: [
            { label: 'Overview', translations: { ja: '一覧' }, slug: 'packages' },
            { autogenerate: { directory: 'packages' } },
          ],
        },
        'specification',
        { label: 'RFCs', collapsed: true, items: [{ autogenerate: { directory: 'rfcs' } }] },
      ],
    }),
    licensesOfLayia,
    playgroundScripts,
  ],
  vite: { build: { license: { fileName: 'licenses.md' } } },
})
