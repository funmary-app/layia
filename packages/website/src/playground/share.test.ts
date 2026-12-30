import { describe, expect, it } from 'vitest'
import { pack, unpack } from './share'

describe('a shared link', () => {
  it.each(['', 'floor 1 { [Hall] at 0,0 4x3 }\n', '[図書館] 🐧', 'a'.repeat(100_000)])(
    'keeps the text',
    async (text) => {
      const packed = await pack(text)
      expect(packed).toMatch(/^[\w-]*$/)
      expect(await unpack(packed)).toBe(text)
    },
  )

  it.each(['%', 'abc', 'not a map'])('has no text if it is damaged: %s', async (packed) => {
    expect(await unpack(packed)).toBeUndefined()
  })

  it('has no text if the text would be too long', async () => {
    expect(await unpack(await pack('a'.repeat(1_000_001)))).toBeUndefined()
  })
})
