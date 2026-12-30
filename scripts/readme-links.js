const repository = 'funmary-app/layia'
const github = `https://github.com/${repository}`
const raw = `https://raw.githubusercontent.com/${repository}`

const codeBlock = /(^(`{3,})[^\n]*\n[\s\S]*?^\2`*$)/m
const link = /(\]\(|\s(?:src|href)=")([^)"\s]+)(?=[)"])/g
const image = /\.(?:svg|png|jpe?g|gif|webp)$/

const mainBranch = new RegExp(`^(${github}/(?:blob|tree)/|${raw}/)main/`)

const isRelative = (target) => !/^(?:[a-z]+:|#)/.test(target)

/** Changes every link in a Markdown text, but nothing in its code blocks. */
const replaceLinks = (text, replace) => {
  // With two groups, each code block appears as the block, its fence, and the text after it.
  const parts = text.split(codeBlock)
  return parts
    .map((part, index) => {
      if (index % 3 === 2) return ''
      if (index % 3 === 1) return part
      return part.replace(link, (_, start, target) => `${start}${replace(target)}`)
    })
    .join('')
}

/**
 * Makes the relative links and images in a README absolute, and takes those to the main branch from `ref`.
 *
 * npm shows a README without the files around it, and keeps it after the files have moved. `folder` is the one of the README in the repository, and `ref` the tag or branch that has the files.
 */
export const absoluteLinks = (text, { folder, ref }) =>
  replaceLinks(text, (target) => {
    if (!isRelative(target)) return target.replace(mainBranch, `$1${ref}/`)
    const { pathname, hash } = new URL(target, `https://localhost/${folder}/`)
    return image.test(pathname)
      ? `${raw}/${ref}${pathname}`
      : `${github}/blob/${ref}${pathname}${hash}`
  })

/** Returns the names that GitHub gives to the headings of a Markdown text. */
const anchorsIn = (text) => {
  const counts = new Map()
  const headings = text.replace(new RegExp(codeBlock, 'gm'), '').matchAll(/^#+ (.+)$/gm)
  return Array.from(headings, ([, heading]) => {
    const anchor = heading
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '')
      .replaceAll(' ', '-')
    const count = counts.get(anchor) ?? 0
    counts.set(anchor, count + 1)
    return count === 0 ? anchor : `${anchor}-${count}`
  })
}

/**
 * Returns the links and images in a README that lead nowhere on npm.
 *
 * `read` returns the text of a file in the repository, or nothing if there is none.
 */
export const brokenLinks = (text, { ref, read }) => {
  const targets = []
  replaceLinks(text, (target) => {
    targets.push(target)
    return target
  })
  const places = [`${github}/blob/${ref}/`, `${github}/tree/${ref}/`, `${raw}/${ref}/`]
  return targets.filter((target) => {
    if (isRelative(target)) return true
    const place = target.startsWith('#') ? '' : places.find((start) => target.startsWith(start))
    if (place === undefined) return false
    const [path, hash] = target.slice(place.length).split('#')
    const content = path === '' ? text : read(path)
    if (content === undefined) return true
    if (hash === undefined || hash === 'readme') return false
    return !anchorsIn(content).includes(decodeURIComponent(hash))
  })
}
