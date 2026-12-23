import { getPayload } from 'payload'
import config from '@payload-config'
import type { CauHoi, DeThi } from '@/payload-types'
export const letters = ['A', 'B', 'C', 'D'] as const
export function questions(d: DeThi) {
  return (d.questions || []).filter((q): q is CauHoi => !!q && typeof q === 'object')
}
export function version(d: DeThi) {
  return [d.updatedAt, ...questions(d).map((q) => q.updatedAt)].join('|')
}
export async function grade(f: FormData, visitor: string) {
  const db = await getPayload({ config })
  const d = await db.findByID({
    collection: 'de-thi',
    id: Number(f.get('exam')),
    depth: 1,
    disableErrors: true,
  })
  if (!d?.active || version(d) !== f.get('revision')) return
  const qs = questions(d)
  if (!qs.length || qs.some((q) => !letters.some((x) => x === f.get('q' + q.id)))) return
  const correct = qs.filter((q) => f.get('q' + q.id) === q.answer).length,
    total = qs.length
  return db.create({
    collection: 'luot-thi',
    data: {
      exam: d.id,
      title: d.title,
      visitor,
      correct,
      total,
      percent: Math.round((1000 * correct) / total) / 10,
      passed: correct * 100 >= total * d.pass,
    },
  })
}
export async function demo() {
  const db = await getPayload({ config })
  const { createLocalReq, initTransaction, commitTransaction, killTransaction } =
    await import('payload')
  const req = await createLocalReq({}, db)
  await initTransaction(req)
  try {
    if ((await db.count({ collection: 'de-thi', req })).totalDocs) {
      await killTransaction(req)
      return
    }
    const questions: number[] = []
    for (const [title, optA, optB, optC, optD, answer] of [
      ['Tệp nào có thể xem trực tiếp trong kho?', 'PDF', 'MP3', 'WAV', 'ZIP', 'A'],
      [
        'Nên làm gì trước khi đăng một tài liệu nội bộ?',
        'Đăng ngay',
        'Kiểm tra phạm vi được phép chia sẻ',
        'Chia sẻ liên kết ngoài',
        'Đổi tên tệp',
        'B',
      ],
    ] as const)
      questions.push(
        (
          await db.create({
            req,
            collection: 'cau-hoi',
            data: { title, optA, optB, optC, optD, answer, topic: 'Sử dụng cổng thông tin' },
          })
        ).id,
      )
    await db.create({
      req,
      collection: 'de-thi',
      data: {
        title: 'Sử dụng kho tài liệu và chia sẻ thông tin',
        questions,
        pass: 70,
        active: true,
      },
    })
    await commitTransaction(req)
  } catch (e) {
    await killTransaction(req)
    throw e
  }
}
