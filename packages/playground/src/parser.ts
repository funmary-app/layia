import type { Reading } from './read-map'
import type { Request } from './worker'

const TIME_LIMIT = 10_000

export class TimeLimitError extends Error {}

type Waiting = {
  resolve: (result: never) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}

/** Reads maps in a worker. A map can be made to take very long, so the worker is replaced when it does not answer in time. */
export const createParser = () => {
  const waiting = new Map<number, Waiting>()
  let count = 0

  const start = () => {
    const next = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    next.addEventListener('message', ({ data }) => {
      const request = waiting.get(data.id)
      if (!request) return
      clearTimeout(request.timer)
      waiting.delete(data.id)
      request.resolve(data.result as never)
    })
    next.addEventListener('error', ({ message }) => restart(new Error(message)))
    return next
  }

  const restart = (error: Error) => {
    worker.terminate()
    worker = start()
    for (const { reject, timer } of waiting.values()) {
      clearTimeout(timer)
      reject(error)
    }
    waiting.clear()
  }

  let worker = start()

  const ask = <Result>(task: Request['task'], source: string) =>
    new Promise<Result>((resolve, reject) => {
      const id = count++
      const timer = setTimeout(() => restart(new TimeLimitError()), TIME_LIMIT)
      waiting.set(id, { resolve, reject, timer })
      worker.postMessage({ id, task, source } satisfies Request)
    })

  return {
    read: (source: string) => ask<Reading>('read', source),
    format: (source: string) => ask<string | undefined>('format', source),
  }
}
