'use client'
import { useState, useEffect } from 'react'
import './import.css'
type Row = Record<string, any>
const kinds: Record<string, string> = {
  auto: 'Tự nhận bài hoặc tệp',
  post: 'Bài viết / tin tức',
  event: 'Hành trình · bài theo ngày',
  file: 'Tệp → tài liệu, ảnh, phim, bản thu',
  media: 'Chỉ lưu vào Media',
  questions: 'Ngân hàng câu hỏi · JSON',
  quiz: 'Câu hỏi và đề đóng · JSON',
  sim: 'Thao trường · JSON hoặc bài viết',
  map: 'Dân vận · bài viết',
  lesson: 'Chuyên đề · bài viết',
  link: 'Chỉ lưu liên kết · không tải nguồn',
}
const docTypes = [
  'Khác',
  'Chỉ thị',
  'Nghị quyết',
  'Văn bản quy phạm pháp luật',
  'Tài liệu giáo dục chính trị',
  'Bài viết tuyên truyền',
  'Kịch bản tọa đàm, diễn đàn',
  'Tin, bài truyền thanh',
  'Kế hoạch',
  'Hướng dẫn',
]
async function call(data: Row) {
  const headers: Record<string, string> = { 'X-Import283': '1' }
  let body: FormData | string = JSON.stringify(data)
  if (data.local) {
    const f = new FormData()
    f.set('data', body)
    f.set('local', data.local)
    body = f
  } else headers['Content-Type'] = 'application/json'
  const response = await fetch('/nhap-url-283', { method: 'POST', headers, body })
  const out = await response.json()
  if (!response.ok) throw Error(out.error || 'Yêu cầu không thành công')
  return out
}
export default function Import29() {
  const [urls, setUrls] = useState(''),
    [kind, setKind] = useState('auto'),
    [permit, allow] = useState(false),
    [full, setFull] = useState(false),
    [category, setCategory] = useState(''),
    [data, setData] = useState<Row>({ categories: [], docs: [] }),
    [rows, setRows] = useState<Row[]>([]),
    [busy, mark] = useState(''),
    [err, warn] = useState('')
  useEffect(() => {
    call({ op: 'list' })
      .then(setData)
      .catch((e) => warn(e.message))
  }, [])
  const [local, attach] = useState<File | null>(null)
  const cats = data.categories.map((c: Row) => (
    <option key={c.id} value={c.id}>
      {c.title}
    </option>
  ))
  function change(i: number, delta: Row) {
    setRows((list) => list.map((r, j) => (i === j ? { ...r, ...delta } : r)))
  }
  async function preview() {
    const lines = Array.from(
      new Set(
        urls
          .split(/\n/)
          .map((t) => t.trim())
          .filter(Boolean),
      ),
    )
    if (local && lines.length !== 1) return warn('Khi chọn tệp có sẵn, nhập đúng một URL gốc.')
    if (!lines.length || lines.length > 20) return warn('Nhập từ 1 đến 20 URL, mỗi dòng một URL.')
    if (rows.some((r) => r.selected && !r.target) && !confirm('Thay các bản xem trước chưa lưu?'))
      return
    warn('')
    setRows([])
    for (const [i, url] of lines.entries()) {
      const mode =
        kind === 'auto'
          ? /\.(pdf|docx|mp3|m4a|mp4|webm|jpe?g|webp|png)(\?|#|$)/i.test(local?.name || url)
            ? 'file'
            : 'post'
          : kind
      mark('Đang đọc ' + (i + 1) + ' / ' + lines.length)
      const row: Row = { url, kind: mode, category, full, permit, demo: true, local }
      try {
        const res = await call({ ...row, op: 'preview' })
        const guess = ['mp3', 'm4a'].includes(res.ext)
          ? 'Truyền thanh nội bộ'
          : ['jpg', 'webp', 'png'].includes(res.ext)
            ? 'Hình ảnh hoạt động'
            : ''
        if (!row.category && guess)
          row.category = data.categories.find((c: Row) => c.title === guess)?.id || ''
        setRows((list) => [...list, { ...row, ...res, selected: !res.target }])
      } catch (e: any) {
        setRows((list) => [...list, { ...row, failed: true, error: e.message }])
      }
    }
    mark('')
  }
  async function save() {
    if (!permit) return warn('Xác nhận quyền sử dụng trước khi lưu.')
    warn('')
    for (const [i, row] of rows.entries()) {
      if (row.target || !row.selected || row.failed) continue
      mark('Đang lưu dòng ' + (i + 1))
      try {
        const out = await call({ ...row, op: 'save', permit })
        change(i, { ...out, error: '', selected: false })
      } catch (e: any) {
        change(i, { error: e.message })
      }
    }
    mark('')
  }
  const count = rows.filter((r) => r.selected && !r.target).length
  return (
    <div className="import29">
      <div className="top29">
        <div>
          <small>SỔ TAY SỐ 283　 /　 BIÊN TẬP</small>
          <h1>Nhập từ URL</h1>
        </div>
        <a href="/admin/kiem-duyet">Mở kiểm duyệt →</a>
      </div>
      <p>
        Dán tối đa 20 đường dẫn HTTPS công khai. Mỗi dòng tạo một mục. Chọn loại trước khi xem
        trước.
      </p>
      <fieldset disabled={!!busy}>
        <div className="grid29">
          <label>
            Loại nội dung
            <select id="kind29" value={kind} onChange={(e) => setKind(e.target.value)}>
              {Object.entries(kinds).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Chuyên mục cho bài viết
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Tự chọn cho ảnh và bản thu</option>
              {cats}
            </select>
          </label>
        </div>
        <textarea
          id="urls29"
          aria-label="Danh sách URL"
          placeholder={'https://…/bai-viet\nhttps://…/tai-lieu.pdf'}
          rows={4}
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
        />
        <details>
          <summary>LAN không có Internet · chọn bản đã tải sẵn</summary>
          <label>
            Một URL gốc kèm một tệp HTML, JSON hoặc Media
            <input type="file" onChange={(e) => attach(e.target.files?.[0] || null)} />
          </label>
        </details>
        {local && (
          <p>Đang đọc tệp {local.name} trên máy thay cho URL. Bỏ chọn tệp để tải trực tuyến.</p>
        )}
        <label>
          <input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} /> Lấy
          cả phần chữ trong bài nếu nhận diện được và được phép sao chép
        </label>
        <label>
          <input type="checkbox" checked={permit} onChange={(e) => allow(e.target.checked)} /> Tôi
          có quyền sử dụng và chia sẻ các tệp, nội dung đã chọn. Không nhập nhạc có bản quyền.
        </label>
        <p>
          Media có thể truy cập trực tiếp ngay khi lưu. Bài, văn bản, chuyên đề, tình huống và dân
          vận vào nháp. Câu hỏi vào ngân hàng, đề mới luôn đóng.
        </p>
        <div className="top29">
          <button onClick={preview}>Xem trước</button>
          <button disabled={!count || !permit} onClick={save}>
            Lưu {count} mục đã chọn
          </button>
        </div>
      </fieldset>
      <p role="status">
        {busy ||
          err ||
          (rows.length
            ? 'Đã lưu hoặc đã có ' + rows.filter((r) => r.target).length + ' / ' + rows.length
            : '')}
      </p>
      {rows.map((r, i) => {
        const file = r.kind === 'file',
          doc = file && ['pdf', 'docx'].includes(r.ext),
          quiz = ['quiz', 'questions'].includes(r.kind)
        const field = (k: string, n: string, t = 'text', options?: string[]) => (
          <label>
            {n}
            {options ? (
              <select value={r[k] || ''} onChange={(e) => change(i, { [k]: e.target.value })}>
                <option value="">Chọn…</option>
                {options.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : t === 'area' ? (
              <textarea
                rows={quiz || r.kind === 'sim' ? 10 : 4}
                value={r[k] || ''}
                onChange={(e) => change(i, { [k]: e.target.value })}
              />
            ) : (
              <input
                type={t}
                value={r[k] ?? ''}
                onChange={(e) => change(i, { [k]: e.target.value })}
              />
            )}
          </label>
        )
        return (
          <fieldset key={i} className="item29" disabled={!!busy}>
            <small>
              {i + 1}　{r.ext?.toUpperCase() || kinds[r.kind]}{' '}
              {r.bytes ? ' · ' + (r.bytes / 1048576).toFixed(2) + ' MB' : ''}{' '}
              {r.date ? ' · Ngày nguồn đăng ' + r.date : ''}
            </small>
            <p>{r.url}</p>
            {r.error && <p className="bad29">{r.error}</p>}
            {r.target ? (
              <a href={r.target} target="_blank" rel="noreferrer">
                {r.duplicate ? 'Đã có' : 'Đã lưu'} · {r.title} ↗
              </a>
            ) : r.failed ? (
              <button
                onClick={() => {
                  setUrls(r.url)
                  setKind('link')
                  warn('Đã đưa URL vào ô trên. Bấm Xem trước sau khi lưu các dòng còn lại.')
                }}
              >
                Đưa lên ô nhập dưới dạng liên kết
              </button>
            ) : (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.selected}
                    onChange={(e) => change(i, { selected: e.target.checked })}
                  />{' '}
                  Chọn lưu
                </label>
                {field('title', 'Tiêu đề')}
                {doc ? (
                  <div className="grid29">
                    {field('docKind', 'Loại văn bản', '', docTypes)}
                    {field('agency', 'Cơ quan ban hành')}
                    {field('when', 'Ngày ban hành', 'date')}
                    {field('code', 'Số hiệu (nếu có)')}
                    {field('subject', 'Chủ đề')}
                    {field('summary', 'Trích yếu')}
                  </div>
                ) : r.kind === 'media' ? null : (
                  <>
                    {quiz || r.kind === 'lesson' ? field('subject', 'Chủ đề') : null}
                    {r.kind === 'quiz' && field('pass', 'Tỷ lệ đạt (%)', 'number')}
                    {r.kind === 'lesson' && (
                      <label>
                        Văn bản đã xuất bản
                        <select
                          value={r.doc || ''}
                          onChange={(e) => change(i, { doc: e.target.value })}
                        >
                          <option value="">Chọn văn bản…</option>
                          {data.docs.map((d: Row) => (
                            <option key={d.id} value={d.id}>
                              {d.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {['map', 'sim'].includes(r.kind) && (
                      <label>
                        <input
                          type="checkbox"
                          checked={r.demo}
                          onChange={(e) => change(i, { demo: e.target.checked })}
                        />{' '}
                        Đánh dấu giả lập. Phải ẩn danh trước khi lưu.
                      </label>
                    )}
                    {r.kind === 'map' && (
                      <div className="grid29">
                        {field('place', 'Địa phương', '', [
                          'Thanh Hóa',
                          'Nghệ An',
                          'Hà Tĩnh',
                          'Quảng Trị',
                          'Huế',
                        ])}
                        {field('activity', 'Hoạt động', '', [
                          'Sân chơi',
                          'Đường nông thôn',
                          'Gia đình chính sách',
                          'Môi trường',
                          'Văn hóa',
                          'Trường học',
                          'Khắc phục thiên tai',
                        ])}
                        {field('when', 'Ngày hoàn thành', 'date')}
                        {field('result', 'Kết quả')}
                        {field('lesson', 'Kinh nghiệm')}
                      </div>
                    )}
                    {['post', 'link', 'event', 'file'].includes(r.kind) && (
                      <>
                        <div className="grid29">
                          <label>
                            Chuyên mục
                            <select
                              value={r.category || ''}
                              onChange={(e) => change(i, { category: e.target.value })}
                            >
                              <option value="">Chưa chọn</option>
                              {cats}
                            </select>
                          </label>
                          {field(
                            'when',
                            r.kind === 'event' ? 'Ngày sự kiện' : 'Ngày sự kiện nếu có',
                            'date',
                          )}
                        </div>
                        {field('summary', 'Mô tả SEO')}
                        {['event', 'post'].includes(r.kind) && !r.local && (
                          <label>
                            Ảnh đại diện · chọn URL ảnh được phép lưu hoặc dán đường dẫn JPG, PNG,
                            WebP
                            <input
                              list={'pictures' + i}
                              value={r.cover || ''}
                              onChange={(e) => change(i, { cover: e.target.value })}
                            />
                            <datalist id={'pictures' + i}>
                              {(r.links || []).map((u: string) => (
                                <option value={u} key={u} />
                              ))}
                            </datalist>
                          </label>
                        )}
                        {r.kind === 'event' && !r.cover && (
                          <p>
                            Để hiện trên Hành trình, thêm ảnh hoặc video vào bản nháp trước khi gửi
                            duyệt.
                          </p>
                        )}
                      </>
                    )}
                    {field(
                      'body',
                      quiz
                        ? 'Danh sách câu hỏi JSON'
                        : r.kind === 'sim'
                          ? 'Sơ đồ JSON · số đích bắt đầu từ 0'
                          : file
                            ? 'Lời dẫn hoặc kịch bản'
                            : 'Nội dung',
                      'area',
                    )}
                  </>
                )}
                {r.links?.length > 0 && (
                  <details>
                    <summary>Tệp phát hiện trên trang · sao chép URL để nhập riêng</summary>
                    {r.links.map((v: string) => (
                      <p key={v}>{v}</p>
                    ))}
                  </details>
                )}
              </>
            )}
          </fieldset>
        )
      })}
      {rows.length > 1 && (
        <button disabled={!!busy || !count || !permit} onClick={save}>
          Lưu {count} mục đã chọn
        </button>
      )}
    </div>
  )
}
