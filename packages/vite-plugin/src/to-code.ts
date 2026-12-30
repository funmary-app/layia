/** `"__proto__": value` in an object literal would set the prototype. */
const toKey = (key: string) => (key === '__proto__' ? '["__proto__"]' : JSON.stringify(key))

const isPlainObject = (value: object) =>
  [Object.prototype, null].includes(Object.getPrototypeOf(value))

/** Writes a value as a JavaScript expression. Unlike JSON, it keeps each `Map`. */
export const toCode = (value: unknown): string => {
  if (value === null || typeof value === 'boolean' || value === undefined) return String(value)
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'number') return Object.is(value, -0) ? '-0' : String(value)
  if (Array.isArray(value)) return `[${value.map(toCode).join(',')}]`
  if (value instanceof Map) return `new Map(${toCode([...value])})`
  if (typeof value === 'object' && isPlainObject(value)) {
    const members = Object.entries(value).map(([key, member]) => `${toKey(key)}:${toCode(member)}`)
    return `{${members.join(',')}}`
  }
  throw new TypeError(
    `transform returned a ${typeof value === 'object' ? value.constructor.name : typeof value}, which cannot be written to a module`,
  )
}
