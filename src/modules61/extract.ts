import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import { stat, realpath } from 'node:fs/promises'
import { portalLabel } from '@/ctct/portalLabel'
import type { Media } from '@/payload-types'
const run = promisify(execFile)
const cache = new Map<string, Promise<string>>()
let queue = Promise.resolve()
export async function read(file: Media) {
  const name = file.filename
  if (!name || name !== path.basename(name) || !/[.](pdf|docx)$/i.test(name)) return ''
  const dir = await realpath(path.resolve('public/media'))
  const location = await realpath(path.join(dir, name))
  if (path.dirname(location) !== dir) return ''
  const info = await stat(location)
  if (!info.isFile() || info.size > 32 * 1024 * 1024) return ''
  const key = JSON.stringify([location, info.mtimeMs, info.size, file.updatedAt])
  const hit = cache.get(key)
  if (hit) return hit
  const job = queue
    .then(async () => {
      const { stdout } = await run(
        process.execPath,
        ['--max-old-space-size=200', path.resolve('ct61/read.mjs'), location],
        {
          env: { LANG: 'C.UTF-8' } as unknown as NodeJS.ProcessEnv,
          timeout: 18000,
          maxBuffer: 2400000,
          encoding: 'utf8',
        },
      )
      return stdout
    })
    .catch(() => '')
  queue = job.then(() => {})
  if (cache.size >= 150) cache.delete(cache.keys().next().value!)
  cache.set(key, job)
  return job
}
export async function searchFiles<T extends { terms: string; files: Media[] }>(
  list: T[],
  q: string,
) {
  const query = q.split(' ').filter(Boolean).slice(0, 20)
  return Promise.all(
    list.map(async (d) => {
      const needed = query.filter((t) => !d.terms.includes(t))
      if (!needed.length) return { ...d, snippet: '', failed: false, match: true }
      let failed = false
      for (const file of d.files) {
        const text = await read(file).catch(() => '')
        if (!text) {
          failed = true
          continue
        }
        const clean = portalLabel(text)
        if (needed.every((t) => clean.includes(t))) {
          const at = Math.max(0, clean.indexOf(needed[0]) - 55)
          return { ...d, snippet: text.slice(at, at + 200), failed, match: true }
        }
      }
      return { ...d, snippet: '', failed, match: false }
    }),
  )
}
