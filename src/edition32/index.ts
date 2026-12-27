import fs from 'node:fs'
import samples from './examples.json'
type Item = {
  kind: string
  id: string
  title: string
  demo?: boolean
  body?: string
  type?: string
  place?: string
  nodes?: { body: string }[]
}
export function resources() {
  const file = '.ct27-local/state.json'
  const data: { items: { id: string; live?: Item }[] } = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { items: [] }
  return [
    ...data.items.flatMap((r) => (r.live ? [{ ...r.live, id: r.id }] : [])),
    ...samples,
  ] as Item[]
}
