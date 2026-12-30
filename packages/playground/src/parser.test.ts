import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createParser, SupersededError, TimeLimitError } from './parser'
import type { Request } from './worker'

/** Answers after a moment, and never to a text with `slow`, which keeps it busy as in a browser. */
const startWorker = () => {
  const worker = new EventTarget() as EventTarget & {
    postMessage(request: Request): void
    terminate(): void
  }
  let isBusy = false
  worker.postMessage = ({ id, source }) => {
    isBusy ||= source === 'slow'
    if (isBusy) return
    const data = { id, result: `read ${source}` }
    setTimeout(() => worker.dispatchEvent(new MessageEvent('message', { data })), 10)
  }
  worker.terminate = () => {}
  return worker as unknown as Worker
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it('reads a text that follows one that takes too long', async () => {
  const { read } = createParser(startWorker)
  const outcomes = Promise.allSettled([read('slow'), read('fine')])
  await vi.runAllTimersAsync()
  expect(await outcomes).toEqual([
    { status: 'rejected', reason: expect.any(TimeLimitError) },
    { status: 'fulfilled', value: 'read fine' },
  ])
})

it('skips a text that a newer one replaces before its turn', async () => {
  const { read, format } = createParser(startWorker)
  const outcomes = Promise.allSettled([read('a'), read('b'), format('c'), read('d')])
  await vi.runAllTimersAsync()
  expect(await outcomes).toEqual([
    { status: 'fulfilled', value: 'read a' },
    { status: 'rejected', reason: expect.any(SupersededError) },
    { status: 'fulfilled', value: 'read c' },
    { status: 'fulfilled', value: 'read d' },
  ])
})
