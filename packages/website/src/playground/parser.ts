import type { Reading } from './read-map'
import type { Request } from './worker'

const TIME_LIMIT = 10_000

export class TimeLimitError extends Error {}

/** A newer text came before it was the turn of this one. */
export class SupersededError extends Error {}

type Job = Request & {
  resolve: (result: never) => void
  reject: (error: Error) => void
}

// Vite only finds the file of the worker if both constructors are in one expression.
const startLayia = () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })

/**
 * Reads maps in a worker, one after another.
 *
 * A map can be made to take very long, so the worker is replaced when it does not answer in time.
 */
export const createParser = (startWorker = startLayia) => {
  let queue: Job[] = []
  let running: Job | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let count = 0

  const runNext = () => {
    clearTimeout(timer)
    running = queue.shift()
    if (!running) return
    const { id, task, source } = running
    timer = setTimeout(() => fail(new TimeLimitError()), TIME_LIMIT)
    worker.postMessage({ id, task, source } satisfies Request)
  }

  const start = () => {
    const next = startWorker()
    next.addEventListener('message', ({ data }) => {
      if (data.id !== running?.id) return
      running?.resolve(data.result as never)
      runNext()
    })
    next.addEventListener('error', ({ message }) => fail(new Error(message)))
    return next
  }

  /** Gives up on the running job and goes on with a new worker. */
  const fail = (error: Error) => {
    worker.terminate()
    worker = start()
    running?.reject(error)
    runNext()
  }

  let worker = start()

  const ask = <Result>(task: Request['task'], source: string) =>
    new Promise<Result>((resolve, reject) => {
      queue.push({ id: count++, task, source, resolve, reject })
      if (!running) runNext()
    })

  return {
    /** Only the newest text matters, so it replaces those that still wait. */
    read: (source: string) => {
      for (const { task, reject } of queue) if (task === 'read') reject(new SupersededError())
      queue = queue.filter(({ task }) => task !== 'read')
      return ask<Reading>('read', source)
    },
    format: (source: string) => ask<string | undefined>('format', source),
  }
}
