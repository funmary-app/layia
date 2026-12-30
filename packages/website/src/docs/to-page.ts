const codeBlock = /^(`{3,})([^\n]*)\n[\s\S]*?^\1`*$/gm
const link = /(\]\(|\s(?:src|href)=")([^)"\s]+)(?=[)"])/g
const languageLinks =
  /^(?:\*\*English\*\* \| \[日本語\]|\[English\]\([^)]*\) \| \*\*日本語\*\*).*\n+/m
/** The badges below the title, which are for GitHub and the registries. */
const badges = /^(?:\[!\[[^\n]+\]\(https:\/\/img\.shields\.io\/[^\n]+\n)+\n*/m
const alert = /^> \[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\n((?:>.*\n?)+)/gm

const asides: Record<string, string> = {
  NOTE: 'note',
  TIP: 'tip',
  IMPORTANT: 'note',
  WARNING: 'caution',
  CAUTION: 'danger',
}

/** A statement of Layia at the start of a line. Messages of programs, which are plain text too, never look like this. */
const statement =
  /^\s*(?:(?:building|unit|language)(?:-[\w-]+)?: |(?:floor|style|route) |\[.*\](?: |$)|(?:outline|row|column|ring|door|window|name) at |(?:add|cut) at |elevation )/m

/** Applies `change` to everything outside of code blocks, and `changeCode` to the code blocks. */
const mapText = (
  text: string,
  change: (part: string) => string,
  changeCode: (block: string) => string = (block) => block,
) => {
  let result = ''
  let end = 0
  for (const block of text.matchAll(codeBlock)) {
    result += change(text.slice(end, block.index)) + changeCode(block[0])
    end = block.index + block[0].length
  }
  return result + change(text.slice(end))
}

const nameMapLanguage = (block: string) =>
  block.startsWith('```text\n') && statement.test(block)
    ? block.replace('```text', '```layia')
    : block

const toAside = (_: string, kind: string, quote: string) =>
  `:::${asides[kind]}\n${quote.replace(/^> *(.*)$/gm, '$1').trimEnd()}\n:::\n`

/** Changes a document of the repository into the title and the text of a page. */
export const toPage = (
  text: string,
  { resolve }: { resolve: (target: string) => string | undefined },
) => {
  const [, title] = text.match(/^#+ (.+)$/m) ?? []
  if (title === undefined) throw new Error('a document has no heading')
  const body = mapText(
    text
      .replace(/^[\s\S]*?^#+ .+\n+/m, '')
      .replace(languageLinks, '')
      .replace(badges, ''),
    (part) =>
      part
        .replace(link, (_, start: string, target: string) => start + (resolve(target) ?? target))
        .replace(alert, toAside),
    nameMapLanguage,
  )
  return { title, body }
}

/** Splits a text at its headings. */
export const splitSections = (text: string) => {
  const sections: { heading: string; text: string }[] = []
  mapText(
    text,
    (part) => {
      for (const piece of part.split(/^(?=#+ )/m)) {
        const [, heading] = piece.match(/^#+ (.+)\n/) ?? []
        const last = sections.at(-1)
        if (heading !== undefined) sections.push({ heading, text: piece })
        else if (last) last.text += piece
      }
      return part
    },
    (block) => {
      const last = sections.at(-1)
      if (last) last.text += block
      return block
    },
  )
  return sections
}
