'use client'
import { useState, useEffect } from 'react'
import { Clock, FileText } from 'lucide-react'
import { Scale45 } from '@/pages45/Radio'
import { exercises as samples, groups } from '@/gallery48/cases'
import { samples as old } from './samples.json'
import '@/pages45/press.css'
import './paper.css'
type Sim = (typeof samples)[number]
function topic(s: Sim) {
  if (s.id.startsWith('case48-')) return groups[Number(s.id.slice(7))][0]
  const t = s.title + ' ' + s.nodes[0].body
  return /địa phương|dân vận/i.test(t)
    ? 'Dân vận'
    : /an toàn/i.test(t)
      ? 'An toàn'
      : /điều lệnh/i.test(t)
        ? 'Điều lệnh'
        : /kỷ luật|thông tin/i.test(t)
          ? 'Kỷ luật'
          : /sinh hoạt|tâm lý|ý kiến/i.test(t)
            ? 'Tư tưởng'
            : 'Sinh hoạt'
}
const num = (n: number) => String(n).padStart(2, '0')
type Record47 = { at: number; choices: string[]; title: string }
export default function Practice({ id }: { id: string }) {
  const [list, load] = useState(samples),
    [key, pick] = useState(id),
    [group, filter] = useState('Tất cả'),
    [choice, choose] = useState(-1),
    [history, set] = useState<Record<string, Record47>>({}),
    [warning, warn] = useState('')
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem('practice47') || '{}') || {})
    } catch {}
    fetch('/so283', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        const live: Sim[] = data.items.filter((x: Sim) => x.kind === 'sim' && x.nodes?.length)
        load([
          ...old.filter((o) => o.id === id),
          ...samples.filter(
            (x) =>
              x.id === id ||
              !live.some(
                (v) => v.demo && v.title === x.title && v.nodes[0].body === x.nodes[0].body,
              ),
          ),
          ...live,
        ])
      })
      .catch(() => warn('Chưa tải được tình huống đã xuất bản.'))
  }, [])
  const visible = list.filter((x) => group === 'Tất cả' || group === topic(x)),
    s = visible.find((x) => x.id === key) || visible[0],
    idx = list.indexOf(s),
    rec = history[s.id],
    at = rec?.title === s.title && s.nodes[rec.at] ? rec.at : 0,
    node = s.nodes[at],
    done = !node.options.length
  function select(x: Sim) {
    pick(x.id)
    choose(-1)
  }
  function next() {
    const entry = done
      ? { at: 0, title: s.title, choices: [] }
      : {
          at: node.options[choice].to,
          title: s.title,
          choices: [...(at ? rec.choices : []), node.options[choice].text],
        }
    const updated = { ...history, [s.id]: entry }
    set(updated)
    choose(-1)
    try {
      localStorage.setItem('practice47', JSON.stringify(updated))
    } catch {
      warn('Trình duyệt không lưu được kết quả.')
    }
  }
  return (
    <div className="press45 paper47 sim47">
      <Scale45 />
      <small>SỔ TAY SỐ 283　 /　 THỰC HÀNH TÌNH HUỐNG</small>
      <h1>
        Thao trường số <small>{samples.length} tình huống mẫu</small>
      </h1>
      <p>Rèn luyện cách xử lý tình huống tư tưởng, kỷ luật và công tác nội bộ sát thực tiễn.</p>
      <div className="chips47">
        {[
          'Tất cả',
          ...new Set([
            'Điều lệnh',
            'Kỷ luật',
            'Tư tưởng',
            'Dân vận',
            'An toàn',
            ...list.map(topic),
          ]),
        ].map((g) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => {
              filter(g)
              select(list.find((x) => g === 'Tất cả' || topic(x) === g)!)
            }}
          >
            {g} ({list.filter((x) => g === 'Tất cả' || topic(x) === g).length})
          </button>
        ))}
      </div>
      {warning}
      <div className="split47">
        <div className="cards47">
          {visible.map((x) => {
            const finished =
                history[x.id]?.title === x.title &&
                x.nodes[history[x.id]?.at]?.options.length === 0,
              active = x === s
            return (
              <button
                key={x.id}
                className="box47"
                data-done={finished}
                aria-pressed={active}
                onClick={() => {
                  select(x)
                  if (innerWidth < 850)
                    document.getElementById('play47')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <div>
                  <small>
                    {topic(x)}
                    {x.id.startsWith('case48-')
                      ? ' · ' + groups[Number(x.id.slice(7))][1]
                      : x.demo
                        ? ' · Mẫu'
                        : ''}
                  </small>
                  <i>
                    {finished
                      ? 'Đã hoàn thành ✓'
                      : active
                        ? 'Đang mở'
                        : history[x.id]
                          ? 'Tiếp tục'
                          : 'Mới'}
                  </i>
                </div>
                <strong>
                  Tình huống {num(list.indexOf(x) + 1)}: {x.title}
                </strong>
                <span>
                  <i>
                    <Clock /> ~
                    {Math.max(
                      1,
                      Math.round(
                        x.nodes.filter((n) => n.options.length).reduce((a, n) => a + n.seconds, 0) /
                          60,
                      ),
                    )}{' '}
                    phút
                  </i>{' '}
                  <i>
                    <FileText />{' '}
                    {x.id.startsWith('case48-') ? 'Gợi ý xử lý' : x.nodes.length + ' diễn biến'}
                  </i>
                </span>
                <b>{finished ? 'Xem kết quả' : active ? 'Thực hành ngay' : 'Thực hành'}　→</b>
              </button>
            )
          })}
        </div>
        <div className="box47" id="play47" key={s.id + '-' + at}>
          <div>
            <small>Tình huống {num(idx + 1)}</small>
            <i>{done ? 'Đã hoàn thành' : 'Đang thực hành'}</i>
          </div>
          <strong>{s.title}</strong>
          <section>
            <b>{done ? 'Kết quả' : at ? 'Diễn biến tiếp theo' : 'Bối cảnh'}</b>
            <p>
              {!at && s.context} {node.body}
            </p>
          </section>
          {done &&
            rec.choices.map((v, i) => (
              <p key={i}>
                {i + 1}. {v}
              </p>
            ))}
          {node.options.map((o, k) => (
            <label key={k}>
              <input
                type="radio"
                name="option47"
                checked={choice === k}
                onChange={() => choose(k)}
              />
              <span>
                <b>Phương án {String.fromCharCode(65 + k)}</b>
                {o.text}
              </span>
            </label>
          ))}
          {node.hint && (
            <details open={done}>
              <summary>Xem gợi ý</summary>
              {node.hint}
            </details>
          )}
          <button className="solid47" onClick={next} disabled={!done && choice < 0}>
            {done ? 'Thực hành lại' : 'Chốt phương án & xem phân tích'} →
          </button>
          <a
            href={
              '/thao-truong-so?classic=1' +
              (s.id.startsWith('case48-') ? '' : '&id=' + encodeURIComponent(s.id))
            }
          >
            Lưu trên trình duyệt này　·　Mở chế độ tính giờ ↗
          </a>
        </div>
      </div>
    </div>
  )
}
