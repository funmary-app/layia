import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, posix } from 'node:path'
import { slug } from 'github-slugger'
import { draw } from 'layia'
import { splitSections, toPage } from './to-page'

const github = 'https://github.com/funmary-app/layia'

const locales = ['en', 'ja'] as const

/** The pages made of sections of the README, with the English headings of these sections. */
const readmePages = [
  {
    path: 'start',
    headings: ['Install', 'Usage'],
    titles: { en: 'Get started', ja: '使ってみる' },
  },
  {
    path: 'command-line',
    headings: ['Command line', 'Git hooks'],
    titles: { en: 'Command line', ja: 'コマンドライン' },
  },
  { path: 'editors', headings: ['Editors'], titles: { en: 'Editors', ja: 'エディター' } },
  {
    path: 'coding-agents',
    headings: ['Coding agents'],
    titles: { en: 'Coding agents', ja: 'コーディングエージェント' },
  },
  { path: 'packages', headings: ['Other tools'], titles: { en: 'Packages', ja: 'パッケージ' } },
]

const home = {
  en: {
    description: 'A plain-text format for building guide maps',
    tagline: 'Write the map of a building as text. Layia draws it, and finds the mistakes in it.',
    start: 'Get started',
    playground: 'Try it in the browser',
    alt: 'A map with a hall in the middle, two rooms to the right, and stairs',
  },
  ja: {
    description: '建物の地図をテキストで書くための形式',
    tagline: '建物の地図をテキストで書くと、図になり、間違いも見つかります。',
    start: '使ってみる',
    playground: 'ブラウザーで試す',
    alt: '中央にホール、右に 2 つの部屋と階段がある地図',
  },
}

const homeMap = `floor 1 {
  outline at 0,0 16x9
  [Hall] at 0,0 10x9 .hall {
    door at 0,4 to 0,6
    door at 10,4
  }
  row at 10,0 each 3x3 {
    [101..102] { door at 1,3 }
  }
  [Stairs] at 12,6 4x3 { door at 0,1 }
}

style { .hall { fill: #fbe6cd } }
`

type Page = {
  path: string
  title: string
  body: string
  /** The path of the document in the repository that a change belongs in. */
  source: string
  /** A short name for the navigation. */
  label?: string
}

const toFile = ({ title, body, source, label }: Page) => {
  const frontmatter = {
    title,
    editUrl: `${github}/edit/main/docs/base/${source}`,
    ...(label && { sidebar: { label } }),
  }
  // JSON is valid YAML.
  return `---\n${JSON.stringify(frontmatter)}\n---\n\n${body}`
}

/**
 * Writes the pages of the website from the documents of the repository.
 *
 * `root` is the folder of the repository, `pages` the one for the pages, and `assets` the one for the images in them. The last two are emptied first. Throws an error if a document links to a file that does not exist.
 */
export const writePages = ({
  root,
  pages,
  assets,
}: {
  root: string
  pages: string
  assets: string
}) => {
  const read = (path: string) => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n')
  const packages = readdirSync(join(root, 'docs/base/packages')).filter(
    (name) => name !== 'website',
  )
  const rfcs = readdirSync(join(root, 'docs/rfcs/en'))
    .map((file) => file.replace('.md', ''))
    .filter((name) => !name.startsWith('0000'))

  rmSync(pages, { recursive: true, force: true })
  rmSync(assets, { recursive: true, force: true })
  mkdirSync(assets, { recursive: true })
  cpSync(join(root, 'docs/examples'), assets, { recursive: true })
  const [drawing] = draw(homeMap)
  if (!drawing) throw new Error('the map of the home page has no floor')
  writeFileSync(join(assets, 'home.svg'), drawing.svg)

  const englishHeadings = splitSections(read('README.md')).map(({ heading }) => heading)

  for (const locale of locales) {
    const base = locale === 'en' ? '/' : `/${locale}/`
    const suffix = locale === 'en' ? '' : `.${locale}`
    const readme = `README${suffix}.md`
    const sections = splitSections(read(readme))
    if (sections.length !== englishHeadings.length) {
      throw new Error(`${readme} does not have the same sections as README.md`)
    }
    const sectionOf = (heading: string) => {
      const section = sections[englishHeadings.indexOf(heading)]
      if (!section) throw new Error(`README.md has no section ${heading}`)
      return section
    }

    /** Where each document is on the website, with the path in the repository as the key. */
    const places = new Map([
      [readme, base],
      [`docs/spec/${locale}/layia.md`, `${base}specification/`],
      ...rfcs.map((name) => [`docs/rfcs/${locale}/${name}.md`, `${base}rfcs/${name}/`] as const),
      ...packages.map(
        (name) => [`packages/${name}/README${suffix}.md`, `${base}packages/${name}/`] as const,
      ),
    ])
    /** Where each section of the README is. */
    const anchors = new Map(
      readmePages.flatMap(({ path, headings }) =>
        headings.map((heading, index) => {
          const anchor = slug(sectionOf(heading).heading)
          // The only heading of a page is its title.
          return [
            anchor,
            `${base}${path}/${index === 0 && headings.length === 1 ? '' : `#${anchor}`}`,
          ]
        }),
      ),
    )

    const resolverFor = (document: string) => (target: string) => {
      if (/^[a-z]+:/.test(target)) return undefined
      const [file = '', hash = ''] = target.split('#')
      const path = file === '' ? document : posix.join(posix.dirname(document), file)
      if (!existsSync(join(root, path))) throw new Error(`${document} links to ${target}`)
      if (path === readme && hash !== '') {
        return anchors.get(decodeURIComponent(hash)) ?? `${github}#${hash}`
      }
      if (file === '') return undefined
      if (path.startsWith('docs/examples/') && path.endsWith('.svg')) {
        return `/${basename(assets)}/${posix.basename(path)}`
      }
      const place = places.get(path)
      const end = hash === '' ? '' : `#${hash}`
      return place ? place + end : `${github}/blob/main/${path}${end}`
    }

    const write = (page: Page) => {
      const file = join(pages, locale === 'en' ? '' : locale, `${page.path}.md`)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, toFile(page))
    }

    for (const { path, headings, titles } of readmePages) {
      const texts = headings.map((heading) => sectionOf(heading).text)
      const text =
        headings.length === 1 ? texts.join('') : `# ${titles[locale]}\n\n${texts.join('')}`
      write({
        ...toPage(text.replace(/^###(?=#* )/gm, '##'), { resolve: resolverFor(readme) }),
        path,
        title: titles[locale],
        source: 'README.base.md',
      })
    }
    for (const [document, path, source] of [
      [`docs/spec/${locale}/layia.md`, 'specification', 'spec/layia.base.md'],
      ...packages.map((name) => [
        `packages/${name}/README${suffix}.md`,
        `packages/${name}`,
        `packages/${name}/README.base.md`,
      ]),
      ...rfcs.map((name) => [
        `docs/rfcs/${locale}/${name}.md`,
        `rfcs/${name}`,
        `rfcs/${name}.base.md`,
      ]),
    ] as [string, string, string][]) {
      const page = toPage(read(document), { resolve: resolverFor(document) })
      const [, number] = page.title.match(/RFC (\d+: .+)/) ?? []
      const short = path === 'packages/vscode' ? 'Visual Studio Code' : number
      write({ ...page, path, source, ...(short && { label: short }) })
    }

    const { description, tagline, start, playground, alt } = home[locale]
    const { body } = toPage(sectionOf('Features').text, { resolve: resolverFor(readme) })
    const frontmatter = {
      title: 'Layia',
      description,
      template: 'splash',
      editUrl: false,
      hero: {
        title: 'Layia',
        tagline,
        actions: [
          { text: start, link: `${base}start/`, icon: 'right-arrow' },
          { text: playground, link: `${base}playground/`, variant: 'minimal' },
        ],
      },
    }
    const example = `<div class="example">\n\n\`\`\`layia\n${homeMap}\`\`\`\n\n<img src="/${basename(assets)}/home.svg" alt="${alt}" />\n\n</div>`
    const file = join(pages, locale === 'en' ? '' : locale, 'index.md')
    writeFileSync(file, `---\n${JSON.stringify(frontmatter)}\n---\n\n${example}\n\n${body}`)
  }
}
