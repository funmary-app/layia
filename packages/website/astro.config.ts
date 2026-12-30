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
      // The links to the previous and the next page follow this order.
      sidebar: [
        {
          label: 'Start here',
          translations: { ja: 'はじめに' },
          items: [
            'start',
            {
              label: 'Playground',
              translations: { ja: 'プレイグラウンド' },
              link: '/playground/',
            },
            'names-and-colors',
            'several-files',
          ],
        },
        {
          label: 'Editors and agents',
          translations: { ja: 'エディターとエージェント' },
          items: [
            { slug: 'editors', label: 'Overview', translations: { ja: '対応エディター' } },
            { slug: 'packages/vscode', label: 'Visual Studio Code' },
            {
              slug: 'packages/language-server',
              label: 'Language server',
              translations: { ja: '言語サーバー' },
            },
            { slug: 'packages/tree-sitter', label: 'Tree-sitter' },
            {
              slug: 'coding-agents',
              label: 'Coding agents',
              translations: { ja: 'コーディングエージェント' },
            },
          ],
        },
        {
          label: 'Check, format, and draw',
          translations: { ja: '確認、整形、描画' },
          items: [
            {
              slug: 'command-line',
              label: 'Command line',
              translations: { ja: 'コマンドライン' },
            },
            { slug: 'packages/eslint-plugin', label: 'ESLint, Oxlint' },
            { slug: 'packages/prettier-plugin', label: 'Prettier' },
          ],
        },
        {
          label: 'Programs and websites',
          translations: { ja: 'プログラムと Web サイト' },
          items: [
            { slug: 'programs', label: 'JavaScript, TypeScript' },
            {
              slug: 'packages/wasm',
              label: 'Go, Python, Rust, and others',
              translations: { ja: 'Go、Python、Rust など' },
            },
            { slug: 'packages/vite-plugin', label: 'Vite, Rollup, Rolldown' },
            { slug: 'packages/remark-plugin', label: 'remark (Docusaurus, Astro)' },
            { slug: 'packages/markdown-it-plugin', label: 'markdown-it (VitePress)' },
            { slug: 'packages/shiki', label: 'Shiki' },
          ],
        },
        {
          label: 'Reference',
          translations: { ja: 'リファレンス' },
          items: [
            'specification',
            { slug: 'packages', label: 'All packages', translations: { ja: 'パッケージの一覧' } },
            { label: 'RFCs', collapsed: true, items: [{ autogenerate: { directory: 'rfcs' } }] },
          ],
        },
      ],
    }),
    licensesOfLayia,
    playgroundScripts,
  ],
  vite: { build: { license: { fileName: 'licenses.md' } } },
})
