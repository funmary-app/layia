const en = {
  title: 'Playground',
  description: 'Write a map of a building as text, and see the drawing at once.',
  noScript: 'The playground needs JavaScript.',
  example: 'Example',
  ownMap: 'Your own map',
  format: 'Format',
  share: 'Copy link',
  map: 'Map as text',
  drawing: 'Drawing',
  floor: 'Floor',
  download: 'Download SVG',
  outdated: 'The text has an error. This is the last drawing without one.',
  privacy: 'Your map stays in this browser. A link contains the whole text of its map.',
  licenses: 'Licenses',
  copied: 'The link to this map is copied.',
  notCopied: 'The browser did not allow copying. The link is in the address bar.',
  notFormatted: 'Fix the error first. This text cannot be formatted.',
  badLink: 'This link is damaged, so an example is shown. Ask for a new link.',
  tooSlow: 'This map takes too long to draw. Make it smaller or undo the last change.',
  failed: 'The map could not be read. Reload the page to try again.',
  noProblems: 'No errors or warnings',
  error: 'Error',
  warning: 'Warning',
}

export type TextName = keyof typeof en

const ja: Record<TextName, string> = {
  title: 'プレイグラウンド',
  description: '建物の地図をテキストで書くと、すぐに図で確かめられます。',
  noScript: 'プレイグラウンドを使うには JavaScript が必要です。',
  example: '見本',
  ownMap: '自分の地図',
  format: '整形',
  share: 'リンクをコピー',
  map: '地図のテキスト',
  drawing: '図',
  floor: '階',
  download: 'SVG をダウンロード',
  outdated: 'テキストにエラーがあります。エラーになる前の図を表示しています。',
  privacy: '地図はこのブラウザーの外に送られません。リンクには、地図のテキスト全体が入ります。',
  licenses: 'ライセンス',
  copied: 'この地図へのリンクをコピーしました。',
  notCopied: 'コピーできませんでした。リンクはアドレスバーにあります。',
  notFormatted: '整形できません。先にエラーを直してください。',
  badLink: 'リンクが壊れているので、見本を表示しています。リンクをもう一度もらってください。',
  tooSlow: '図を描くのに時間がかかりすぎます。地図を小さくするか、直前の変更を取り消してください。',
  failed: '地図を読めませんでした。ページを再読み込みしてください。',
  noProblems: 'エラーと警告はありません',
  error: 'エラー',
  warning: '警告',
}

export const texts = { en, ja }

export type Language = keyof typeof texts

/** The value of the example chooser when the text is not an example. */
export const OWN_MAP = 'own'

export const lineText = {
  en: (line: number) => `Line ${line}`,
  ja: (line: number) => `${line} 行目`,
}

export const pictureText = {
  en: (floor: string) => `Drawing of floor ${floor}`,
  ja: (floor: string) => `${floor} の図`,
}

const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? '' : 's'}`

export const summaryText = {
  en: (errors: number, warnings: number) =>
    [errors && count(errors, 'error'), warnings && count(warnings, 'warning')]
      .filter(Boolean)
      .join(', ') || en.noProblems,
  ja: (errors: number, warnings: number) =>
    [errors && `エラー ${errors} 件`, warnings && `警告 ${warnings} 件`]
      .filter(Boolean)
      .join('、') || ja.noProblems,
}
