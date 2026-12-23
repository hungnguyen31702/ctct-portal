'use client'
import { useState } from 'react'
import './class72.css'
type Slide = { heading: string; body: string; reference?: string | null }
type Props = { title: string; slides: Slide[]; back?: string; source?: string }
export default function Class72({ title, slides, back, source }: Props) {
  const [step, set] = useState(0),
    [size, N] = useState(''),
    [cut, T] = useState('80')
  const [rows, R] = useState(() =>
    slides.map((s) => ({
      ...s,
      q: 'Hãy giải thích bằng lời của mình và nêu một ví dụ về “' + s.heading + '”.',
      rule: 'Nêu đúng ý chính và đưa ra ví dụ phù hợp.',
      before: '',
      after: '',
    })),
  )
  const [index, I] = useState(0)
  const n = Number(size),
    goal = Number(cut)
  const valid = (v: string, max: number) => /^\d+$/.test(v) && Number(v) <= max
  const ok =
    valid(size, 999) &&
    n > 0 &&
    valid(cut, 100) &&
    goal > 0 &&
    rows.every((r) => r.q.trim() && r.rule.trim())
  const pct = (x: string) => (100 * Number(x)) / n
  const fmt = (x: string) => Number(pct(x).toFixed(1)) + '%'
  const sorted = rows
    .map((_, i) => i)
    .sort((a, b) => Number(rows[a].before) - Number(rows[b].before))
  const order = step === 1 ? rows.map((_, i) => i) : sorted
  const id = order[index],
    r = rows[id]
  function change(i: number, patch: Partial<typeof r>) {
    R((old) => old.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  }
  function jump(k: number, i = 0) {
    set(k)
    I(i)
    window.scrollTo(0, 0)
  }
  const key = step === 1 ? 'before' : 'after'
  const last = index === rows.length - 1
  const weak = sorted
    .filter((i) => pct(rows[i].after) < goal)
    .sort((a, b) => Number(rows[a].after) - Number(rows[b].after))
  return (
    <div className="cls72">
      <div className="bar72">
        <b>283　/　LỚP HỌC</b>
        <span>{back ? 'Sinh hoạt tập trung' : 'Dữ liệu minh họa · Thử trên máy tính'}</span>
        {back && <a href={back}>← Chuyên đề</a>}
        <button onClick={() => window.print()}>In phiếu</button>
      </div>
      <h1>{title}</h1>
      <nav>
        {['Chuẩn bị', 'Hỏi lần đầu', 'Thảo luận', 'Hỏi lại', 'Kết quả'].map((v, i) => (
          <span className={step === i ? 'now72' : ''} key={v}>
            0{i + 1}　{v}
          </span>
        ))}
      </nav>
      {!step ? (
        <>
          <section>
            <h2>Mỗi nhóm giơ một thẻ</h2>
            <p>
              Chia lớp thành nhóm cố định. Mỗi nhóm viết một câu trả lời rồi cùng giơ thẻ. Cán bộ
              đếm số nhóm trả lời đạt theo tiêu chí đã thống nhất. Giữ nguyên nhóm và tiêu chí ở cả
              hai lượt.
            </p>
            <div className="line72">
              <label>
                Số nhóm{' '}
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={size}
                  onChange={(e) => N(e.target.value)}
                />
              </label>
              <label>
                Ngưỡng ôn lại (%){' '}
                <input
                  type="number"
                  value={cut}
                  min="1"
                  max="100"
                  onChange={(e) => T(e.target.value)}
                />
              </label>
              <button disabled={!ok} onClick={() => jump(1)}>
                Bắt đầu hỏi →
              </button>
            </div>
          </section>
          {rows.map((s, i) => (
            <section key={i}>
              <small>PHẦN {i + 1}</small>
              <h2>{s.heading}</h2>
              <p>{s.body}</p>
              <label>
                Câu hỏi cho các nhóm
                <textarea value={s.q} onChange={(e) => change(i, { q: e.target.value })} />
              </label>
              <label>
                Tiêu chí đạt
                <textarea value={s.rule} onChange={(e) => change(i, { rule: e.target.value })} />
              </label>
            </section>
          ))}
        </>
      ) : step === 4 ? (
        <section>
          <small>
            {n} NHÓM　/　NGƯỠNG {goal}%
          </small>
          <h2>
            {weak.length
              ? 'Cần ôn trước · ' + rows[weak[0]].heading
              : 'Tất cả các phần đã đạt ngưỡng lớp đặt ra'}
          </h2>
          <p>
            Vàng là lượt đầu, xanh là lượt sau thảo luận. Xếp theo kết quả lượt đầu từ thấp lên cao.
          </p>
          {sorted.map((i) => {
            const x = rows[i],
              delta = pct(x.after) - pct(x.before)
            return (
              <article key={i}>
                <b>{x.heading}</b>
                {[x.before, x.after].map((v, j) => (
                  <div className="meter72" key={j}>
                    <span>
                      {j ? 'Sau' : 'Trước'} · {v}/{n}
                    </span>
                    <div>
                      <div style={{ width: fmt(v), background: j ? '#167568' : '#bd8632' }} />
                    </div>
                    <strong>{fmt(v)}</strong>
                  </div>
                ))}
                <p>
                  {delta > 0 ? '+' : ''}
                  {Number(delta.toFixed(1))} điểm phần trăm ·{' '}
                  {pct(x.after) < goal ? 'Cần ôn lại' : 'Đạt ngưỡng'}
                </p>
                {pct(x.after) < goal && (
                  <details open>
                    <summary>
                      Ôn phần {i + 1} · {x.reference || 'Nội dung đã duyệt'}
                    </summary>
                    <p>{x.body}</p>
                  </details>
                )}
              </article>
            )
          })}
          <div className="line72">
            <button onClick={() => jump(3, rows.length - 1)}>Sửa lượt sau</button>
            <button onClick={() => window.print()}>In kết quả / Lưu PDF</button>
            <button
              onClick={() => {
                if (confirm('Xóa số đếm cả hai lượt và giữ lại câu hỏi?')) {
                  R(rows.map((x) => ({ ...x, before: '', after: '' })))
                  jump(0)
                }
              }}
            >
              Buổi mới
            </button>
          </div>
        </section>
      ) : (
        <section>
          <small>
            {index + 1} / {rows.length}　·　PHẦN {id + 1}　·　{r.heading}
          </small>
          <h2 className="ask72">{r.q}</h2>
          {step === 2 ? (
            <>
              <b>
                {r.before}/{n} nhóm đạt lượt đầu ·{' '}
                {pct(r.before) < goal ? 'Ưu tiên giải thích lại' : 'Mời nhóm chia sẻ cách làm'}
              </b>
              <p className="read72">{r.body}</p>
              <p>{r.reference}</p>
              {source && (
                <a href={source} target="_blank" rel="noreferrer">
                  Đối chiếu văn bản gốc ↗
                </a>
              )}
            </>
          ) : (
            <>
              <p>Tiêu chí đạt · {r.rule}</p>
              <label>
                Nhóm trả lời đạt　
                <input
                  type="number"
                  min={0}
                  max={n}
                  value={r[key]}
                  onChange={(e) => change(id, { [key]: e.target.value })}
                />{' '}
                / {n}
              </label>
            </>
          )}
          <div className="line72">
            <button
              onClick={() =>
                index ? jump(step, index - 1) : jump(step - 1, step === 1 ? 0 : rows.length - 1)
              }
            >
              ← Quay lại
            </button>
            <button
              disabled={step !== 2 && !valid(r[key], n)}
              onClick={() => (last ? jump(step + 1) : jump(step, index + 1))}
            >
              {last ? ['', 'Thảo luận từ phần yếu nhất', 'Hỏi lại', 'Xem kết quả'][step] : 'Tiếp'} →
            </button>
          </div>
        </section>
      )}
      <p>
        Chỉ lưu trong phiên đang mở. Tải lại hoặc rời trang sẽ mất số đếm. Kết quả phản ánh câu trả
        lời theo nhóm tại lớp.
      </p>
    </div>
  )
}
