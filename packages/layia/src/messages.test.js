import { describe, expect, it } from 'vitest'
import { LayiaError } from './error'
import { parse } from './parse'

const errorOf = (source, files) => {
  try {
    parse(source, files)
  } catch (error) {
    if (error instanceof LayiaError) return error
    throw error
  }
  throw new Error('the file is valid')
}

const onFloor = (statement) => `floor 1 {\n  ${statement}\n}`

describe('error messages', () => {
  it.each([
    ['ring at 0,0 9x9 each 51.428572deg { [1..7] }', 'this reaches 360.000004deg'],
    ['row at 0,0 each 0.1x1 { [1..3]; skip to 0.1 }', 'the rooms already reach 0.3'],
  ])('shows numbers without rounding errors for %s', (statement, message) => {
    expect(errorOf(onFloor(statement)).message).toMatch(new RegExp(`${message}$`))
  })

  it.each([undefined, null, 5, new Uint8Array()])('says that %s is not a text', (source) => {
    expect(() => parse(source)).toThrow(new TypeError('the source must be a string'))
  })

  const room = '[NAME] #ID at X,Y turn ANGLE SHAPE .KIND'

  it.each([
    ['[A] 8x6 at 0,0', room],
    ['[A] .hall at 0,0 8x6', room],
    ['[A] turn 30deg at 0,0 8x6', room],
    ['[A] at 0,0 .hall 8x6', room],
    ['[A] at 0,0 8x6 #a', room],
    ['row each 3x5 at 0,0 { [A] }', 'row at X,Y each SIZE .KIND'],
    ['column .office at 0,0 each 3x5 { [A] }', 'column at X,Y each SIZE .KIND'],
    ['row at 0,0 { [A] .office 3x5 }', '[NAME] #ID SIZE .KIND'],
    [
      'ring 9x9 at 0,0 { [A] 30deg }',
      'ring at X,Y WIDTHxHEIGHT inner WIDTHxHEIGHT each ANGLE .KIND',
    ],
    [
      'ring at 0,0 inner 4x4 9x9 { [A] 30deg }',
      'ring at X,Y WIDTHxHEIGHT inner WIDTHxHEIGHT each ANGLE .KIND',
    ],
    ['ring at 0,0 9x9 { [A] .shop 30deg }', '[NAME] #ID ANGLE .KIND'],
    ['outline 8x6 at 0,0', 'outline at X,Y turn ANGLE SHAPE'],
    ['[A] at 0,0 8x6 { add 1x1 at 0,0 }', 'add at X,Y turn ANGLE SHAPE'],
    ['[A] at 0,0 8x6 { cut turn 5deg at 0,0 1x1 }', 'cut at X,Y turn ANGLE SHAPE'],
  ])('show the right order for %s', (statement, order) => {
    const { line, message } = errorOf(onFloor(statement))
    expect(line).toBe(2)
    expect(message.split('the order is ')[1]).toBe(order)
  })

  it('show the right order for a floor', () => {
    expect(errorOf('floor [Ground] 1').message).toContain('the order is floor LABEL [NAME]')
  })

  it.each([
    ['[A]', 'write the position, such as at 0,0'],
    ['row at 0,0 { [A] .office }', 'needs a size'],
  ])('name what is missing in %s', (statement, message) => {
    expect(errorOf(onFloor(statement)).message).toContain(message)
  })

  it.each([
    ['route', 'route [Tour] 1#a 1#b'],
    ['floor', 'floor 2 { [B] at 0,0 }'],
  ])('say where a %s belongs', (keyword, statement) => {
    const message = `write ${keyword} in the file of the building`
    expect(errorOf(onFloor(statement)).message).toContain(message)
    const files = new Map([['1.layia', statement]])
    expect(errorOf('floor 1 from "1.layia"', files).message).toContain(message)
  })

  it('say what to do with a CSS file that only one floor uses', () => {
    const files = new Map([['1.layia', 'style from "a.css"']])
    expect(errorOf('floor 1 from "1.layia"', files).message).toContain(
      'write style from in the file of the building',
    )
  })

  it('have a reason without the line and the file', () => {
    const { line, message, reason } = errorOf('floor 1 {')
    expect(message).toBe(`line ${line}: ${reason}`)

    const files = new Map([['1.layia', '[A]at 0,0']])
    const inFloor = errorOf('floor 1 from "1.layia"', files)
    expect(inFloor.message).toBe(`line 1 of 1.layia: ${inFloor.reason}`)
  })

  it('show how to write a floor without a level', () => {
    const { message } = errorOf('floor 1F')
    expect(message).toContain('floor 1F { level: ')
    expect(message).toContain('floor 1 [1F]')
  })
})

describe('text that is not valid Unicode', () => {
  it.each([
    ['a name', onFloor('[\uD83D] at 0,0')],
    ['a name with two first halves', onFloor('[\uD83D\uD83D] at 0,0')],
    ['a name with a first half before a character', onFloor('[\uD83D\uD83D\uDE00] at 0,0')],
    ['a string', onFloor('[A] at 0,0 { alt: "\uDE00" }')],
    ['a word', onFloor('[A] at 0,0 .\uD83D')],
    ['a comment', onFloor('// \uDE00\uD83D')],
    ['the end of the file', '\n\uD83D'],
  ])('is an error with a line in %s', (_, source) => {
    expect(errorOf(source).line).toBe(2)
  })

  it('does not include characters outside the Basic Multilingual Plane', () => {
    expect(parse(onFloor('[😀] at 0,0')).floors[0]?.rooms[0]?.name).toBe('😀')
  })
})
