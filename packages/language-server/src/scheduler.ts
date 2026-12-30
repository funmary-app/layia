/** Runs work after a pause. Newer work with the same key replaces what still waits. */
export const createScheduler = (delay: number) => {
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  const cancel = (key: string) => {
    clearTimeout(timers.get(key))
    timers.delete(key)
  }

  return {
    cancel,
    schedule: (key: string, work: () => void) => {
      cancel(key)
      const start = () => {
        timers.delete(key)
        work()
      }
      timers.set(key, setTimeout(start, delay))
    },
    cancelAll: () => {
      for (const key of timers.keys()) cancel(key)
    },
  }
}
