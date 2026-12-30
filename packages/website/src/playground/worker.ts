import { formatMap, readMap } from './read-map'

export type Request = { id: number; task: 'read' | 'format'; source: string }

self.addEventListener('message', ({ data }: MessageEvent<Request>) => {
  const { id, task, source } = data
  self.postMessage({ id, result: task === 'read' ? readMap(source) : formatMap(source) })
})
