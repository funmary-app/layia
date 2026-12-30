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
type Locale = (typeof locales)[number]

/**
 * The pages made of sections of the README, with the English headings of these sections.
 *
 * The first heading becomes the title of the page. With `titles`, it only does so if it is the only one.
 */
const readmePages: { path: string; headings: string[]; titles?: Record<Locale, string> }[] = [
  {
    path: 'start',
    headings: ['Install', 'Write a map'],
    titles: { en: 'Get started', ja: '使ってみる' },
  },
  { path: 'names-and-colors', headings: ['Names and colors'] },
  { path: 'several-files', headings: ['Several files'] },
  { path: 'editors', headings: ['Editors'] },
  { path: 'coding-agents', headings: ['Coding agents'] },
  { path: 'command-line', headings: ['Command line', 'Git hooks'] },
  {
    path: 'programs',
    headings: ['Use maps in a program', 'Maps from other people', 'Other languages'],
  },
  { path: 'packages', headings: ['Other tools'], titles: { en: 'Packages', ja: 'パッケージ' } },
]

const home = {
  en: {
    title: 'A plain-text format for building guide maps',
    headline: 'Maps of buildings, written as text',
    tagline: 'Layia turns the text into a drawing and finds the mistakes in it.',
    start: 'Get started',
    playground: 'Try it in the browser',
    alt: 'A library with a lobby, a round garden with books around it, and a reading room with a round wall',
    features: 'Features',
    gallery: 'More maps',
    galleryText: 'Each of them opens in the playground, where you can change it.',
    names: { museum: 'Museum', station: 'Train station', office: 'Office', home: 'Small home' },
  },
  ja: {
    title: '建物の地図をテキストで書くための形式',
    headline: '建物の地図をテキストで書く',
    tagline: 'Layia は、テキストで書いた地図を図にして、間違いも見つけます。',
    start: '使ってみる',
    playground: 'ブラウザーで試す',
    alt: '左にロビー、中央に本棚で囲まれた丸い庭、右に壁が丸い閲覧室がある図書館の図',
    features: '特徴',
    gallery: 'ほかの地図',
    galleryText: '選ぶとプレイグラウンドで開き、その場で書き換えられます。',
    names: { museum: '博物館', station: '駅', office: 'オフィス', home: '小さい家' },
  },
}

const gallery = ['museum', 'station', 'office', 'home'] as const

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
  const mapOf = (name: string) => read(`packages/website/examples/${name}.layia`)
  for (const name of ['library', ...gallery]) {
    const [drawing] = draw(mapOf(name))
    if (!drawing) throw new Error(`the map ${name} has no floor`)
    writeFileSync(join(assets, `${name}.svg`), drawing.svg)
  }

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
      readmePages.flatMap(({ path, headings, titles }) =>
        headings.map((heading, index) => {
          const anchor = slug(sectionOf(heading).heading)
          const isTitle = index === 0 && (!titles || headings.length === 1)
          return [anchor, `${base}${path}/${isTitle ? '' : `#${anchor}`}`]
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
      const isSplit = titles && headings.length > 1
      const text = `${isSplit ? `# ${titles[locale]}\n\n` : ''}${texts.join('')}`
      write({
        ...toPage(text.replace(/^###(?=#* )/gm, '##'), { resolve: resolverFor(readme) }),
        ...(titles && { title: titles[locale] }),
        path,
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
      // The extension is called Layia too, which says nothing here.
      const title = path === 'packages/vscode' ? 'Visual Studio Code' : page.title
      write({ ...page, title, path, source, ...(number && { label: number }) })
    }

    const text = home[locale]
    const { body } = toPage(sectionOf('Features').text, { resolve: resolverFor(readme) })
    const logo = `${locale === 'en' ? '' : '../'}../../../../../docs/assets/logo/svg/logo`
    const frontmatter = {
      title: text.title,
      description: text.title,
      template: 'splash',
      editUrl: false,
      hero: {
        title: text.headline,
        tagline: text.tagline,
        image: {
          light: `${logo}-light-transparent.svg`,
          dark: `${logo}-dark-transparent.svg`,
          alt: 'Layia',
        },
        actions: [
          { text: text.start, link: `${base}start/`, icon: 'right-arrow' },
          { text: text.playground, link: `${base}playground/`, variant: 'minimal' },
        ],
      },
    }
    const example = `<div class="example">\n\n\`\`\`layia\n${mapOf('library')}\`\`\`\n\n<img src="/${basename(assets)}/library.svg" alt="${text.alt}" />\n\n</div>`
    const cards = gallery.map(
      (name) =>
        `<li><a href="${base}playground/?example=${name}"><img src="/${basename(assets)}/${name}.svg" alt="" loading="lazy" />${text.names[name]}</a></li>`,
    )
    const maps = `## ${text.gallery}\n\n${text.galleryText}\n\n<ul class="gallery">\n${cards.join('\n')}\n</ul>`
    const file = join(pages, locale === 'en' ? '' : locale, 'index.md')
    writeFileSync(
      file,
      `---\n${JSON.stringify(frontmatter)}\n---\n\n${example}\n\n${maps}\n\n## ${text.features}\n\n${body}`,
    )
  }
}
