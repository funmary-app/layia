/** A short link can stand for a very long text, so there is a limit. */
const MAX_LENGTH = 1_000_000

const through = (bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) =>
  new Blob([bytes]).stream().pipeThrough(stream)

/** Packs a text into characters that the fragment of a URL can contain. */
export const pack = async (text: string) => {
  const stream = through(new TextEncoder().encode(text), new CompressionStream('deflate-raw'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  const characters = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  return btoa(characters).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

/** Returns the text of a link, or `undefined` if the link is damaged or its text is too long. */
export const unpack = async (packed: string) => {
  try {
    const characters = atob(packed.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(characters, (character) => character.charCodeAt(0))
    const decoder = new TextDecoder('utf-8', { fatal: true })
    // Not every browser can iterate over a stream.
    const reader = through(bytes, new DecompressionStream('deflate-raw')).getReader()
    let text = ''
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      text += decoder.decode(part.value, { stream: true })
      if (text.length > MAX_LENGTH) return undefined
    }
    return text + decoder.decode()
  } catch {
    return undefined
  }
}
